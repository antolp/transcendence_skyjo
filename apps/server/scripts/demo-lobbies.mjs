import { io } from "socket.io-client";
import { EVENTS, ROOM_CAPACITY } from "@ft/contracts";

// Use the server origin passed on the command line or the local HTTPS dev server.
const origin = process.argv[2] ?? "https://127.0.0.1:5173";
const sockets = [];
const hosts = [];

// Send a POST to the Skyjo API. The guest token identifies the player, and
// the membership ID identifies their seat for actions such as starting or leaving.
async function post(path, { token, playerId, body } = {}) {
  const headers = {};
  if (token)
	headers.Authorization = `Bearer ${token}`;
  if (playerId)
	headers["X-Membership-Id"] = playerId;
  if (body)
	headers["Content-Type"] = "application/json";
  const response = await fetch(new URL(`/api/${path}`, origin), {
    method: "POST", headers, body: JSON.stringify(body), signal: AbortSignal.timeout(10000),
  });
  if (!response.ok)
	throw new Error(`${path}: ${response.status} ${await response.text()}`);
  if (response.status !== 204)
	return response.json();
}

// Attach the guest's existing lobby membership to a live Socket.IO connection.
async function connectGuest(token, { code, roomId, playerId }) {
  const socket = io(origin, { auth: { token }, autoConnect: false, reconnection: false });
  sockets.push(socket);
  // Register the listeners before connecting so either outcome settles the promise.
  await new Promise((resolve, reject) => {
    socket.once("connect", resolve);
    socket.once("connect_error", reject);
    socket.connect();
  });
  // The server marks the seat as connected when it accepts the lobby join event.
  const ack = await socket.timeout(5000).emitWithAck(EVENTS.LOBBY_JOIN, { code, roomId, playerId });
  if (!ack.ok)
	throw new Error(ack.error.message);
}

// Create a demo lobby with the requested number of guests, including the host.
async function createLobby(name, guests = 1, { privateLobby = false, start = false } = {}) {
  const { token } = await post("guests");
  const visibility = privateLobby ? { visibility: "private", password: "search-demo" } : { visibility: "public" };
  const room = await post("lobbies", { token, body: { name, username: "Host", ...visibility } });
  // Record the host immediately so cleanup can disband the room if setup fails.
  hosts.push({ code: room.code, playerId: room.playerId, token });
  await connectGuest(token, room);

  // Each additional guest must have their own token, seat, and socket
  for (let i = 2; i <= guests; i++) {
    const guest = await post("guests");
    const seat = await post(`lobbies/${room.code}/join`, { token: guest.token, body: { username: `Guest ${i}` } });
    await connectGuest(guest.token, seat);
  }

  // Start the match only after all of its players are connected.
  if (start)
	await post(`lobbies/${room.code}/start`, { token, playerId: room.playerId });
  // Print the private invitation so it can be tested through Join by code.
  if (privateLobby)
	console.log(`Private invitation: ${room.code} (password: search-demo)`);
}

// Ctrl+C sends SIGINT. Either shutdown signal releases the wait below.
const stopped = new Promise(resolve => {
  process.once("SIGINT", resolve);
  process.once("SIGTERM", resolve);
});

try {
  // Similar names and different lobby states make the combined filters easy to demo.
  await createLobby("Garden table", 2);
  await createLobby("Garden match", 2, { start: true });
  await createLobby("Garden party", ROOM_CAPACITY);
  // Four more public lobbies give the directory a second page of results.
  await createLobby("Riverside");
  await createLobby("Café des cartes", 3);
  await createLobby("Moonlight");
  await createLobby("Afternoon cards");
  await createLobby("Private garden", 1, { privateLobby: true });
  console.log(`Seven public lobbies are ready at ${origin}. Press Ctrl+C to disband the demo lobbies.`);
  // Keep the demo guests connected while someone tries the search in a browser.
  await stopped;
} finally {
  try {
    // The server disbands each demo lobby when its host leaves. 
	// Promise.all allows post() function call to run concurrently (as opposed to a simpler loop)
    await Promise.all(hosts.map(host => post(`lobbies/${host.code}/leave`, host)));
  } finally {
    // Close all local connections even if a leave request fails.
    for (const socket of sockets)socket.disconnect();
  }
}
