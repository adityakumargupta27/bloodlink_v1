export type UserRole = "donor" | "seeker" | "admin";

export type UserProfile = {
  id: string;
  full_name: string;
  email: string;
  blood_group: string;
  phone: string;
  city: string;
  role: UserRole;
  created_at?: string;
};

export type BloodRequest = {
  id: string;
  user_id: string;
  patient_name: string;
  blood_group: string;
  hospital_name: string;
  city: string;
  contact_number: string;
  created_at?: string;
};

export type BloodCamp = {
  id: string;
  name: string;
  organizer?: string | null;
  address: string;
  city: string;
  starts_at: string;
  ends_at?: string | null;
  contact_number?: string | null;
  notes?: string | null;
  created_by?: string | null;
  created_at?: string;
};

export type CampRegistration = {
  id: string;
  camp_id: string;
  user_id: string;
  created_at?: string;
};

export type Donation = {
  id: string;
  donor_id: string;
  recipient_id?: string | null;
  request_id?: string | null;
  recipient_name?: string | null;
  blood_group?: string | null;
  city?: string | null;
  note?: string | null;
  donated_at: string;
};

export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
