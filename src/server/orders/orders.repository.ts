import "server-only";

import { getPrivilegedSupabaseClient } from "@/server/db/client";
import type { Database } from "@/server/db/database.types";

type PlaceOrderArgs = Database["public"]["Functions"]["place_order"]["Args"];

export function saveOrder(args: PlaceOrderArgs) {
  return getPrivilegedSupabaseClient().rpc("place_order", args).single();
}
