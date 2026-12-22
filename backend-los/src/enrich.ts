import { ProductCode } from "@prisma/client";

export interface CanonicalBorrowerProfile {
  pincode: string; product: ProductCode; requestedAmount: number;
  age: number; cibil: number; monthlyNetIncome: number; avgBankBalance: number;
  foir: number; vintageMonths?: number; gstTurnover12m?: number; source: "MOCK" | "LIVE";
}
export interface DataProviders {
  kyc(pan: string): Promise<{ age: number }>;
  bureau(pan: string): Promise<{ cibil: number; monthlyObligations: number }>;
  accountAggregator(mobile: string): Promise<{ monthlyNetIncome: number; avgBankBalance: number }>;
  gst(pan: string): Promise<{ vintageMonths: number; gstTurnover12m: number }>;
}
export const mockProviders: DataProviders = {
  kyc: async () => ({ age: 34 }),
  bureau: async () => ({ cibil: 742, monthlyObligations: 12000 }),
  accountAggregator: async () => ({ monthlyNetIncome: 65000, avgBankBalance: 48000 }),
  gst: async () => ({ vintageMonths: 42, gstTurnover12m: 4800000 }),
};
export async function enrich(p: DataProviders, lead: { pan: string; mobile: string; pincode: string; product: ProductCode; amount: number }): Promise<CanonicalBorrowerProfile> {
  const [kyc, bureau, bank, gst] = await Promise.all([
    p.kyc(lead.pan), p.bureau(lead.pan), p.accountAggregator(lead.mobile),
    lead.product === "UBL" ? p.gst(lead.pan) : undefined,
  ]);
  return {
    pincode: lead.pincode, product: lead.product, requestedAmount: lead.amount,
    age: kyc.age, cibil: bureau.cibil, ...bank, ...gst,
    foir: Number((bureau.monthlyObligations / bank.monthlyNetIncome).toFixed(4)), source: "MOCK",
  };
}
