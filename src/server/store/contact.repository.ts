import "server-only";
import type { Contacts } from "@/features/store/contact-profile";
import { getPrivilegedSupabaseClient } from "@/server/db/client";

const columns =
  "id,created_at,email,phone,address,facebook,zalo,twitter,youtube,instagram";
function profiles() {
  return getPrivilegedSupabaseClient().from("profiles");
}
export async function readProfile() {
  const { data, error } = await profiles().select(columns).maybeSingle();
  if (error) throw error;
  return data;
}
export async function saveProfile(values: Contacts, id?: number) {
  const query =
    id === undefined
      ? profiles().insert(values)
      : profiles().update(values).eq("id", id);
  const { data, error } = await query.select(columns).maybeSingle();
  if (error?.code === "23505") return null;
  if (error) throw error;
  return data;
}
export async function deleteProfile(id: number) {
  const { data, error } = await profiles()
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  return data;
}
