import { supabase } from "@/supabase/client";
import { UserProfile, UserRole } from "@/types";

export async function getProfile(id: string): Promise<UserProfile | null> {
  const { data, error } = await supabase.from("users").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data as UserProfile | null;
}

export async function upsertProfile(profile: Partial<UserProfile> & { id: string }) {
  const { error } = await supabase.from("users").upsert(profile);
  if (error) throw error;
}

export type UserFilters = {
  role?: UserRole;
  blood_group?: string;
  city?: string;
};

export async function listUsers(filters: UserFilters = {}): Promise<UserProfile[]> {
  let q = supabase.from("users").select("*").order("created_at", { ascending: false });
  if (filters.role) q = q.eq("role", filters.role);
  if (filters.blood_group) q = q.eq("blood_group", filters.blood_group);
  if (filters.city) q = q.ilike("city", `%${filters.city}%`);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as UserProfile[];
}

export const listDonors  = (f: Omit<UserFilters,"role"> = {}) => listUsers({ ...f, role: "donor" });
export const listSeekers = (f: Omit<UserFilters,"role"> = {}) => listUsers({ ...f, role: "seeker" });
