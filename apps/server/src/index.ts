import { fileURLToPath } from "node:url";
import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";
import { z } from "zod";
import { loadSigningKey } from "./guest.js";
import { DEFAULT_LOBBY_SETTINGS } from "./lobby/lobby.js";
import { createSkyjoServer } from "./server.js";

dotenv.config({ path: fileURLToPath(new URL("../../../.env", import.meta.url)) });
const env = z.object({
  DATABASE_URL: z.string().url(),
  SERVER_HOST: z.string().min(1).default("127.0.0.1"),
  SERVER_PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  LOBBY_DISCONNECT_GRACE_MS: z.coerce.number().int().positive().safe().default(DEFAULT_LOBBY_SETTINGS.disconnectGraceMs),
  GUEST_SIGNING_KEY: z.string().regex(/^(?:[a-fA-F0-9]{64})?$/).optional(),
}).parse(process.env);

const signingKey = env.GUEST_SIGNING_KEY ? Buffer.from(env.GUEST_SIGNING_KEY, "hex")
  : loadSigningKey(fileURLToPath(new URL("../../../.skyjo/guest.key", import.meta.url)));
const db = new PrismaClient();
await db.$connect();
const { httpServer, io } = createSkyjoServer({ db, signingKey, disconnectGraceMs: env.LOBBY_DISCONNECT_GRACE_MS });
httpServer.listen(env.SERVER_PORT, env.SERVER_HOST, () => {
  console.info(`Skyjo listening on http://${env.SERVER_HOST}:${env.SERVER_PORT}`);
});
let closing = false;
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    if (!closing) { closing = true; void io.close().then(() => db.$disconnect()); }
  });
}
