import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { parseContacts } from "@/features/store/contact-profile";
import { readProfile } from "./contact.repository";
import { findStoreProfile } from "./store.repository";

export const getStoreContacts = cache(async () => {
  await connection();
  const profile = await readProfile();
  if (!profile) return null;
  const { values, errors } = parseContacts(profile);
  for (const key of Object.keys(errors))
    values[key as keyof typeof values] = null;
  return values;
});

export async function getStoreProfile() {
  const [store, contacts] = await Promise.all([
    findStoreProfile("main"),
    getStoreContacts(),
  ]);
  return store || contacts ? { ...store, ...contacts } : null;
}
