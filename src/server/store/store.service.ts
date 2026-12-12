import "server-only";
import { findStoreProfile } from "./store.repository";

export function getStoreProfile() {
  return findStoreProfile("main");
}
