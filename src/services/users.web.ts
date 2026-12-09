import { api } from "../web/api";
import { UserProfile } from "../types";
import type { UserFilters } from "./users";
export const getProfile = (_id: string) => api<UserProfile>("profile");
export const upsertProfile = (profile: Partial<UserProfile>) => api("profile", "PUT", profile);
export const listUsers = (filters: UserFilters = {}) =>
  api<UserProfile[]>(
    "users?" +
      new URLSearchParams(Object.entries(filters).filter(([, value]) => !!value)).toString(),
  );
export const listDonors = (filters: Omit<UserFilters, "role"> = {}) =>
  listUsers({ ...filters, role: "donor" });
export const listSeekers = (filters: Omit<UserFilters, "role"> = {}) =>
  listUsers({ ...filters, role: "seeker" });
