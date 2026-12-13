import "server-only";

import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

export const passwordHashPattern = /^([a-f0-9]{32}):([a-f0-9]{128})$/i;
export const passwordHashSaltLengthInBytes = 16;
export const passwordHashLengthInBytes = 64;

const derivePasswordHash = promisify(scrypt);
// A fixed, well-formed hash used to equalise timing when the account is missing.
const emptyHash = `${"00".repeat(passwordHashSaltLengthInBytes)}:${"00".repeat(passwordHashLengthInBytes)}`;

export async function hashPassword(password: string) {
  const salt = randomBytes(passwordHashSaltLengthInBytes);
  const derived = (await derivePasswordHash(
    password,
    salt,
    passwordHashLengthInBytes,
  )) as Buffer;

  return `${salt.toString("hex")}:${derived.toString("hex")}`;
}

export async function verifyPassword(password: string, passwordHash: string) {
  const hash = passwordHashPattern.test(passwordHash)
    ? passwordHash
    : emptyHash;
  const parts = passwordHashPattern.exec(hash) as RegExpExecArray;
  const salt = Buffer.from(parts[1], "hex");
  const expected = Buffer.from(parts[2], "hex");
  const derived = (await derivePasswordHash(
    password,
    salt,
    passwordHashLengthInBytes,
  )) as Buffer;

  return timingSafeEqual(derived, expected);
}
