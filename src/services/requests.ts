import { supabase } from "@/supabase/client";
import { BloodRequest } from "@/types";

export async function listRequests(): Promise<BloodRequest[]> {
  const { data, error } = await supabase
    .from("blood_requests")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createRequest(payload: Omit<BloodRequest, "id" | "created_at">) {
  const { error } = await supabase.from("blood_requests").insert(payload);
  if (error) throw error;
}
