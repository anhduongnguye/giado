import "server-only";

import { createHash } from "node:crypto";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { cache } from "react";
import type { AdminAccountProfile } from "@/features/admin-account/account.types";
import {
  findActiveAccountByUsername,
  findActiveAccountProfileByUsername,
} from "./accounts.repository";
import { passwordHashPattern, verifyPassword } from "./password";

export const ADMIN_SESSION_COOKIE = "gia_do_demo_admin";
const rememberedLoginCookie = "giado_admin_login";
const rememberedLoginDurationInSeconds = 30 * 24 * 60 * 60;
const sessionDurationInSeconds = 2 * 60 * 60;
const sessionIssuer = "gia-do-dien-thoai";
const sessionAudience = "admin";
const usernamePattern = /^[a-z0-9][a-z0-9._-]{0,63}$/;
const cookieOptions = {
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
  path: "/",
} as const;

// The token records a digest of the stored password hash, so changing the
// password invalidates existing tokens even before the account is re-checked.
function getCredentialVersion(passwordHash: string) {
  return createHash("sha256").update(passwordHash).digest("hex");
}

let warnedAboutSessionSecret = false;

function getSessionKey() {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  const key = secret ? Buffer.from(secret, "base64url") : null;

  if (key?.length !== 32) {
    if (!warnedAboutSessionSecret) {
      warnedAboutSessionSecret = true;
      console.error(
        "Cấu hình ADMIN_SESSION_SECRET thiếu hoặc không đúng: cần chuỗi 32 byte mã hóa base64url.",
      );
    }
    return null;
  }

  return new Uint8Array(key);
}

export function isAdminConfigured() {
  return getSessionKey() !== null;
}

export async function getRememberedAdminLogin() {
  const login = (await cookies()).get(rememberedLoginCookie)?.value;
  return login && login.length <= 254 ? login : "";
}

async function verifyToken(token: string) {
  const key = getSessionKey();
  if (!key) return null;

  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"],
      issuer: sessionIssuer,
      audience: sessionAudience,
      requiredClaims: ["exp"],
    });

    if (
      typeof payload.sub !== "string" ||
      !usernamePattern.test(payload.sub) ||
      typeof payload.ver !== "string"
    ) {
      return null;
    }

    return { username: payload.sub, version: payload.ver };
  } catch {
    return null;
  }
}

export async function verifyAdminSession(token: string | undefined) {
  if (!token) return false;

  const claims = await verifyToken(token);
  if (!claims) return false;

  // The account must still exist, be active, and keep the same password.
  const account = await findActiveAccountByUsername(claims.username).catch(
    (error) => {
      console.error("Admin session revalidation failed", error);
      return null;
    },
  );

  return Boolean(
    account &&
      passwordHashPattern.test(account.password) &&
      getCredentialVersion(account.password) === claims.version,
  );
}

export const hasAdminSession = cache(async () => {
  const token = (await cookies()).get(ADMIN_SESSION_COOKIE)?.value;
  return verifyAdminSession(token);
});

export const getCurrentAdminAccount = cache(
  async (): Promise<AdminAccountProfile | null> => {
    const token = (await cookies()).get(ADMIN_SESSION_COOKIE)?.value;
    if (!(await verifyAdminSession(token))) return null;

    const claims = token ? await verifyToken(token) : null;
    if (!claims) return null;

    try {
      const account = await findActiveAccountProfileByUsername(claims.username);
      if (!account) return null;
      return {
        id: account.id,
        username: account.username,
        displayName: account.display_name,
        phone: account.phone,
        email: account.email,
        address: account.address,
        createdAt: account.created_at,
      };
    } catch (error) {
      console.error("Admin account profile lookup failed", error);
      return null;
    }
  },
);

export async function startAdminSession(
  login: FormDataEntryValue | null,
  password: FormDataEntryValue | null,
  rememberLogin: boolean,
) {
  const key = getSessionKey();
  if (!key) return "unconfigured";

  if (
    typeof login !== "string" ||
    !login.trim() ||
    login.length > 254 ||
    typeof password !== "string" ||
    !password ||
    password.length > 128
  ) {
    return "invalid";
  }

  const identifier = login.trim().toLowerCase();
  if (!usernamePattern.test(identifier)) return "invalid";

  let account = null;
  try {
    account = await findActiveAccountByUsername(identifier);
  } catch (error) {
    console.error("Admin account lookup failed", error);
    return "unavailable";
  }

  // Always run scrypt so unknown usernames take as long as known ones.
  const isPasswordValid = await verifyPassword(
    password,
    account?.password ?? "",
  );

  if (
    !account ||
    !passwordHashPattern.test(account.password) ||
    !isPasswordValid
  ) {
    return "invalid";
  }

  const token = await new SignJWT({
    ver: getCredentialVersion(account.password),
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(sessionIssuer)
    .setAudience(sessionAudience)
    .setSubject(account.username)
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + sessionDurationInSeconds)
    .sign(key);

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, token, {
    ...cookieOptions,
    maxAge: sessionDurationInSeconds,
  });
  cookieStore.set(rememberedLoginCookie, rememberLogin ? identifier : "", {
    ...cookieOptions,
    path: "/admin/dang-nhap",
    maxAge: rememberLogin ? rememberedLoginDurationInSeconds : 0,
  });
  return "authenticated";
}

export async function clearAdminSession() {
  (await cookies()).set(ADMIN_SESSION_COOKIE, "", {
    ...cookieOptions,
    maxAge: 0,
  });
}

function getAllowedOrigins(request: Request) {
  const requestUrl = new URL(request.url);
  const origins = new Set([`${requestUrl.protocol}//${requestUrl.host}`]);
  const configured = process.env.SITE_URL?.trim();

  if (configured) {
    for (const origin of configured.split(",")) {
      const trimmed = origin.trim().replace(/\/$/, "");
      if (trimmed) origins.add(trimmed);
    }
  } else {
    const host = request.headers.get("host");
    if (host) origins.add(`${requestUrl.protocol}//${host}`);
  }

  return origins;
}

export function isSameOriginAdminRequest(request: Request) {
  const origin = request.headers.get("origin");
  return Boolean(origin && getAllowedOrigins(request).has(origin));
}
