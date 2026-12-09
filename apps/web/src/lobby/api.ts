import { API_ERROR_MODE_HEADER } from "@ft/contracts";
import type {
  ApiError, AvatarId, CreateLobbyInput, SessionInfo, JoinRoomInput, LeaderboardEntry, LobbyAdmission, LobbyMetadata,
  LobbyMembership, LobbySnapshot, LoginInput, RegistrationInput, StartMatchResult, UpdateLobbyOptions,
} from "@ft/contracts";

export class LobbyApiError extends Error {
  constructor(public readonly code: string, message: string) { super(message); }
}
export const messageFor = (error: unknown) => error instanceof Error ? error.message : "Something went wrong";
export const membershipLost = (code: string) => ["UNAUTHORIZED", "IDENTITY_CHANGED", "NOT_A_MEMBER", "LOBBY_NOT_FOUND"].includes(code);

async function request<T>(path: string, options: {
  method?: "POST"; body?: unknown; token?: string | undefined; playerId?: string; signal?: AbortSignal;
} = {}): Promise<T> {
  const headers = new Headers({ [API_ERROR_MODE_HEADER]: "body" });
  const init: RequestInit = { method: options.method ?? "GET", headers, credentials: "same-origin", cache: "no-store" };
  if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
    init.body = JSON.stringify(options.body);
  }
  if (options.token) headers.set("Authorization", `Bearer ${options.token}`);
  if (options.playerId) headers.set("X-Membership-Id", options.playerId);
  if (options.signal) init.signal = options.signal;
  const response = await fetch("/api/" + path, init);
  if (response.status === 204) return undefined as T;
  const payload = await response.json();
  const error = (payload as Partial<ApiError> | null)?.error;
  if (error || !response.ok) {
    throw new LobbyApiError(error?.code ?? "HTTP_ERROR", error?.message ?? `HTTP ${response.status}`);
  }
  return payload as T;
}

export const issueGuest = () => request<{ token: string }>("guests", { method: "POST" });
export const fetchSession = (guestToken?: string) =>
  request<SessionInfo | undefined>("session?bootstrap=1", { token: guestToken });
export type AuthMode = "login" | "register";
export const signIn = (mode: AuthMode, body: LoginInput | RegistrationInput, guestToken: string) =>
  request<SessionInfo>(`accounts/${mode}`, { method: "POST", body, token: guestToken });
export const logout = () => request<void>("accounts/logout", { method: "POST" });
export const saveAvatar = (avatarId: AvatarId) =>
  request<void>("profile/avatar", { method: "POST", body: { avatarId } });

export const listLobbies = (signal: AbortSignal) => request<LobbyMetadata[]>("lobbies", { signal });
export const fetchLobby = (code: string, signal: AbortSignal) => request<LobbyMetadata>(`lobbies/${code}`, { signal });
export const createLobby = (body: CreateLobbyInput, token: string | undefined) =>
  request<LobbyAdmission>("lobbies", { method: "POST", body, token });
export const joinRoom = (code: string, body: JoinRoomInput, token: string | undefined) =>
  request<LobbyAdmission>(`lobbies/${code}/join`, { method: "POST", body, token });
export const fetchLobbyState = (ref: LobbyMembership, token: string | undefined, signal: AbortSignal) =>
  request<LobbySnapshot>(`lobbies/${ref.code}/state`, { token, playerId: ref.playerId, signal });
export const saveLobbyOptions = (ref: LobbyMembership, token: string | undefined, body: UpdateLobbyOptions) =>
  request<void>(`lobbies/${ref.code}/options`, { method: "POST", token, playerId: ref.playerId, body });
export const startMatch = (ref: LobbyMembership, token: string | undefined) =>
  request<StartMatchResult>(`lobbies/${ref.code}/start`, { method: "POST", token, playerId: ref.playerId });
export const addBot = (ref: LobbyMembership, token: string | undefined) =>
  request<void>(`lobbies/${ref.code}/bots`, { method: "POST", token, playerId: ref.playerId });
export const kickPlayer = (ref: LobbyMembership, token: string | undefined, playerId: string) =>
  request<void>(`lobbies/${ref.code}/kick`, { method: "POST", token, playerId: ref.playerId, body: { playerId } });
export const leaveLobby = (ref: LobbyMembership, token: string | undefined) =>
  request<void>(`lobbies/${ref.code}/leave`, { method: "POST", token, playerId: ref.playerId });

export const fetchLeaderboard = (signal?: AbortSignal) =>
  request<LeaderboardEntry[]>(
    "leaderboard",
    signal ? { signal } : {}
  );
