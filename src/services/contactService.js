import { apiRequest } from "./apiClient";
export const submitContactEnquiry = (data) =>
  apiRequest("/api/v1/enquiries", { method: "POST", body: data });
