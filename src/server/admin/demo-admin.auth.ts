import "server-only";

import { scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { cache } from "react";

const derivePasswordHash = promisify(scrypt);
export const DEMO_ADMIN_COOKIE = "gia_do_demo_admin";
const sessionDurationInSeconds = 2 * 60 * 60;
const sessionIssuer = "gia-do-dien-thoai";
const sessionAudience = "demo-admin";
const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
} as const;

function getDemoAdminConfig() {
  const email = process.env.ADMIN_DEMO_EMAIL?.trim().toLowerCase();
  const passwordHash = process.env.ADMIN_DEMO_PASSWORD_HASH;
  const secret = process.env.ADMIN_DEMO_SESSION_SECRET;

  if (!email || !passwordHash || !secret) return null;

  const passwordParts = /^([a-f0-9]{32}):([a-f0-9]{128})$/i.exec(passwordHash);
  const sessionKey = Buffer.from(secret, "base64url");

  if (!passwordParts || sessionKey.length !== 32) return null;

  return {
    email,
    salt: Buffer.from(passwordParts[1], "hex"),
    hash: Buffer.from(passwordParts[2], "hex"),
    sessionKey,
  };
}

export function isDemoAdminConfigured() {
  return getDemoAdminConfig() !== null;
}

export async function verifyDemoAdminSession(token: string | undefined) {
  if (!token) return false;

  const config = getDemoAdminConfig();
  if (!config) return false;

  try {
    await jwtVerify(token, config.sessionKey, {
      algorithms: ["HS256"],
      issuer: sessionIssuer,
      audience: sessionAudience,
      subject: config.email,
      requiredClaims: ["exp"],
    });
    return true;
  } catch {
    return false;
  }
}

export const hasDemoAdminSession = cache(async () => {
  const token = (await cookies()).get(DEMO_ADMIN_COOKIE)?.value;
  return verifyDemoAdminSession(token);
});

export async function startDemoAdminSession(
  email: FormDataEntryValue | null,
  password: FormDataEntryValue | null,
) {
  const config = getDemoAdminConfig();
  if (!config) return "unconfigured";

  if (
    typeof email !== "string" ||
    email.length > 254 ||
    typeof password !== "string" ||
    !password ||
    password.length > 128
  ) {
    return "invalid";
  }

  const hash = (await derivePasswordHash(password, config.salt, 64)) as Buffer;
  const isValidPassword = timingSafeEqual(hash, config.hash);

  if (!isValidPassword || email.trim().toLowerCase() !== config.email)
    return "invalid";

  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(sessionIssuer)
    .setAudience(sessionAudience)
    .setSubject(config.email)
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + sessionDurationInSeconds)
    .sign(config.sessionKey);

  (await cookies()).set(DEMO_ADMIN_COOKIE, token, {
    ...cookieOptions,
    maxAge: sessionDurationInSeconds,
  });
  return "authenticated";
}

export async function clearDemoAdminSession() {
  (await cookies()).set(DEMO_ADMIN_COOKIE, "", { ...cookieOptions, maxAge: 0 });
}

export function isSameOriginAdminRequest(request: Request) {
  const host = request.headers.get("host");
  if (!host) return false;

  return request.headers.get("origin") === `${new URL(request.url).protocol}//${host}`;
}
