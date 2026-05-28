import { supabase } from "@/supabase/client";
import { Donation } from "@/types";

export type LogDonationInput = {
  donor_id: string;
  recipient_id?: string | null;
  request_id?: string | null;
  recipient_name?: string | null;
  blood_group?: string | null;
  city?: string | null;
  note?: string | null;
};

export async function logDonation(input: LogDonationInput): Promise<Donation> {
  const { data, error } = await supabase
    .from("donations")
    .insert(input)
    .select("*")
    .single();
  if (error) throw error;
  return data as Donation;
}

export async function listMyDonations(donorId: string): Promise<Donation[]> {
  const { data, error } = await supabase
    .from("donations")
    .select("*")
    .eq("donor_id", donorId)
    .order("donated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Donation[];
}

export async function deleteDonation(id: string) {
  const { error } = await supabase.from("donations").delete().eq("id", id);
  if (error) throw error;
}
