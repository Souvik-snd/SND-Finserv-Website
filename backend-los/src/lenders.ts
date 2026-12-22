import { OfferType } from "@prisma/client";
import { Queue, Worker } from "bullmq";
import { connection } from "./config";
import { prisma } from "./db";
import type { CanonicalBorrowerProfile } from "./enrich";

export interface SubmissionAck { leadRef: string; raw: { amount: number; roi: number } }
export interface StandardOfferResponse { offerType: OfferType; lenderLeadRef: string; maxAmount: number; roiPct: number; processingFeePct: number; tenureMonths: number[]; emiStartingAt: number }
export interface ILenderAdapter {
  submitApplication(profile: CanonicalBorrowerProfile): Promise<SubmissionAck>;
  normalizeOffer(ack: SubmissionAck): StandardOfferResponse;
}

const emi = (p: number, annual: number, n: number) => { const r = annual / 1200; return Math.round((p * r) / (1 - (1 + r) ** -n)); };

function simulator(code: string, delayMs: number, roi: number, offerType: OfferType): ILenderAdapter {
  return {
    async submitApplication(profile) {
      await new Promise((done) => setTimeout(done, delayMs));
      return { leadRef: `${code}-${Date.now()}`, raw: { amount: Math.min(profile.requestedAmount, profile.monthlyNetIncome * 20), roi } };
    },
    normalizeOffer: ({ leadRef, raw }) => ({
      offerType, lenderLeadRef: leadRef, maxAmount: raw.amount, roiPct: raw.roi,
      processingFeePct: 2, tenureMonths: [12, 24, 36, 48], emiStartingAt: emi(raw.amount, raw.roi, 48),
    }),
  };
}
export const adapters: Record<string, ILenderAdapter> = {
  MOCK_FAST_BANK: simulator("MOCK_FAST_BANK", 2000, 13.5, "FIRM_API_OFFER"),
  MOCK_SLOW_NBFC: simulator("MOCK_SLOW_NBFC", 8000, 14.2, "FIRM_API_OFFER"),
  MOCK_PORTAL: simulator("MOCK_PORTAL", 0, 15, "INDICATIVE_BRE_MATCH"),
};

interface Job { offerId: string; code: string; profile: CanonicalBorrowerProfile }
export const queue = new Queue<Job>("lender-fanout", { connection });

export function startWorker() {
  const worker = new Worker<Job>("lender-fanout", async ({ data }) => {
    const adapter = adapters[data.code];
    if (!adapter) throw new Error(`No adapter for ${data.code}`);
    await prisma.applicationLenderOffer.update({ where: { id: data.offerId }, data: { status: "IN_PROGRESS" } });
    const offer = adapter.normalizeOffer(await adapter.submitApplication(data.profile));
    await prisma.applicationLenderOffer.update({ where: { id: data.offerId }, data: { ...offer, status: "OFFER_GENERATED" } });
  }, { connection, concurrency: 10 });
  worker.on("failed", (job, err) => {
    console.error("Lender job failed", job?.data.code, err.message);
    if (job && job.attemptsMade >= (job.opts.attempts ?? 1))
      prisma.applicationLenderOffer.update({ where: { id: job.data.offerId }, data: { status: "FAILED" } }).catch(console.error);
  });
  worker.on("error", (err) => console.error("Worker error", err.message));
}
