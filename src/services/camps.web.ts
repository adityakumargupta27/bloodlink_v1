import { api } from "../web/api";
import { BloodCamp } from "../types";
type Row = BloodCamp & { count: number; registered: boolean };
const rows = () => api<Row[]>("camps");
export const listCamps = async (city = "") =>
  (await rows()).filter((camp) => camp.city.toLowerCase().includes(city.toLowerCase()));
export const createCamp = (data: Partial<BloodCamp>) => api("camps", "POST", data);
export const updateCamp = (id: string, data: Partial<BloodCamp>) => api("camps/" + id, "PUT", data);
export const deleteCamp = (id: string) => api("camps/" + id, "DELETE");
export const getCampRegistrationCounts = async (ids: string[]) =>
  Object.fromEntries((await rows()).filter((c) => ids.includes(c.id)).map((c) => [c.id, c.count]));
export const getMyCampRegistrations = async (_id: string) =>
  new Set((await rows()).filter((c) => c.registered).map((c) => c.id));
export const registerForCamp = (id: string, _user: string) =>
  api("camps/" + id + "/registration", "PUT", { registered: true });
export const unregisterFromCamp = (id: string, _user: string) =>
  api("camps/" + id + "/registration", "PUT", { registered: false });
