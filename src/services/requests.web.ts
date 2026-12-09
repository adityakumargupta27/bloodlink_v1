import { api } from "../web/api";
import { BloodRequest } from "../types";
export const listRequests = () => api<BloodRequest[]>("requests");
export const createRequest = (data: Omit<BloodRequest, "id" | "created_at">) =>
  api("requests", "POST", data);
