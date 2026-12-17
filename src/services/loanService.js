import { apiRequest } from "./apiClient";
export const submitLoanEnquiry = (data) =>
  apiRequest("/api/v1/loan-enquiries", { method: "POST", body: data });
