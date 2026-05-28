import { supabase } from "@/supabase/client";
import { BloodCamp } from "@/types";

export async function listCamps(city?: string): Promise<BloodCamp[]> {
  let q = supabase.from("blood_camps").select("*").order("starts_at", { ascending: true });
  if (city) q = q.ilike("city", `%${city}%`);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as BloodCamp[];
}

export async function createCamp(
  payload: Omit<BloodCamp, "id" | "created_at" | "created_by">
) {
  const { data: u } = await supabase.auth.getUser();
  const { error } = await supabase
    .from("blood_camps")
    .insert({ ...payload, created_by: u.user?.id ?? null });
  if (error) throw error;
}

export async function updateCamp(id: string, payload: Partial<BloodCamp>) {
  const { error } = await supabase.from("blood_camps").update(payload).eq("id", id);
  if (error) throw error;
}

export async function deleteCamp(id: string) {
  const { error } = await supabase.from("blood_camps").delete().eq("id", id);
  if (error) throw error;
}

// ---------- Registrations ----------

export async function getCampRegistrationCounts(
  campIds: string[]
): Promise<Record<string, number>> {
  if (campIds.length === 0) return {};
  const { data, error } = await supabase
    .from("camp_registrations")
    .select("camp_id")
    .in("camp_id", campIds);
  if (error) {
    console.warn("getCampRegistrationCounts", error.message);
    return {};
  }
  const counts: Record<string, number> = {};
  for (const r of (data ?? []) as { camp_id: string }[]) {
    counts[r.camp_id] = (counts[r.camp_id] ?? 0) + 1;
  }
  return counts;
}

export async function getMyCampRegistrations(userId: string): Promise<Set<string>> {
  const { data, error } = await supabase
    .from("camp_registrations")
    .select("camp_id")
    .eq("user_id", userId);
  if (error) throw error;
  return new Set((data ?? []).map((r: any) => r.camp_id));
}

export async function registerForCamp(campId: string, userId: string) {
  const { error } = await supabase
    .from("camp_registrations")
    .insert({ camp_id: campId, user_id: userId });
  if (error && !`${error.message}`.toLowerCase().includes("duplicate")) throw error;
}

export async function unregisterFromCamp(campId: string, userId: string) {
  const { error } = await supabase
    .from("camp_registrations")
    .delete()
    .eq("camp_id", campId)
    .eq("user_id", userId);
  if (error) throw error;
}
