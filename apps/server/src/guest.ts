import { createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { linkSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { guestTokenSchema } from "@ft/contracts";
import { LobbyError } from "./lobby/errors.js";

// Publish a complete key atomically. Multiple starts can safely share the same directory.
export function loadSigningKey(path: string): Buffer {
  try { return readKey(path); }
  catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const temp = path + "." + randomUUID();
  writeFileSync(temp, randomBytes(32), { flag: "wx", mode: 0o600 });
  try { linkSync(temp, path); }
  catch (error) { if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error; }
  finally { unlinkSync(temp); }
  return readKey(path);
}

function readKey(path: string) {
  const key = readFileSync(path);
  if (key.length !== 32) throw new Error("Invalid guest signing key file");
  return key;
}

export class GuestAuth {
  constructor(private readonly key: Buffer) {}
  private sign(id: string) {
    return createHmac("sha256", this.key).update("skyjo:guest:v1:" + id).digest();
  }

  issue(): string {
    const id = randomBytes(16).toString("hex");
    return `v1.${id}.${this.sign(id).toString("hex")}`;
  }

  resolve(token: unknown): string {
    const invalid = () => new LobbyError("UNAUTHORIZED", "A valid guest credential is required", 401);
    const parsed = guestTokenSchema.safeParse(token);
    if (!parsed.success) throw invalid();
    const [, id, signature] = parsed.data.split(".");
    if (!timingSafeEqual(this.sign(id!), Buffer.from(signature!, "hex"))) throw invalid();
    return "guest:" + id;
  }
}
