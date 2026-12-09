import { api } from "../web/api";
import { Donation } from "../types";
import type { LogDonationInput } from "./donations";
export const listMyDonations = (_id: string) => api<Donation[]>("donations");
export const logDonation = (data: LogDonationInput) => api<Donation>("donations", "POST", data);
export const deleteDonation = (id: string) => api("donations/" + id, "DELETE");
