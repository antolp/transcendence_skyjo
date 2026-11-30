import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const parameters = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const scheme = "scrypt-32768-8-3";

function derive(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 32, parameters, (error, key) => error ? reject(error) : resolve(key));
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(password, salt);
  return [scheme, salt.toString("hex"), key.toString("hex")].join(":");
}

export async function verifyPassword(password: string, encoded: string): Promise<boolean> {
  const [algorithm, salt, key] = encoded.split(":");
  if (algorithm !== scheme || !salt || !key || !/^[0-9a-f]{32}$/.test(salt) || !/^[0-9a-f]{64}$/.test(key)) return false;
  return timingSafeEqual(await derive(password, Buffer.from(salt, "hex")), Buffer.from(key, "hex"));
}
