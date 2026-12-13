import "server-only";

import type { AccountProfileValues } from "@/features/admin-account/account.types";
import {
  getCurrentAdminAccount,
  hasAdminSession,
} from "@/server/admin/admin.auth";
import {
  findAccountPasswordById,
  updateAccountPassword,
  updateAccountProfile,
} from "@/server/admin/accounts.repository";
import { hashPassword, verifyPassword } from "@/server/admin/password";

export async function getAdminAccountProfile() {
  if (!(await hasAdminSession())) return null;
  return getCurrentAdminAccount();
}

export async function updateAdminAccountProfile(profile: AccountProfileValues) {
  if (!(await hasAdminSession())) return undefined;
  const account = await getCurrentAdminAccount();
  if (!account) return undefined;
  return updateAccountProfile(account.id, profile);
}

export async function changeAdminAccountPassword(input: {
  currentPassword: string;
  newPassword: string;
}) {
  if (!(await hasAdminSession())) return undefined;
  const account = await getCurrentAdminAccount();
  if (!account) return undefined;

  const credentials = await findAccountPasswordById(account.id);
  if (!credentials) return { ok: false as const, reason: "account-not-found" };

  const isCurrentPasswordValid = await verifyPassword(
    input.currentPassword,
    credentials.password,
  );
  if (!isCurrentPasswordValid) {
    return { ok: false as const, reason: "invalid-current-password" };
  }
  if (input.currentPassword === input.newPassword) {
    return { ok: false as const, reason: "same-password" };
  }

  const passwordHash = await hashPassword(input.newPassword);
  const updated = await updateAccountPassword(account.id, passwordHash);
  return updated
    ? { ok: true as const }
    : { ok: false as const, reason: "account-not-found" };
}
