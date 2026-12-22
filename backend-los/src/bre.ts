import { Engine } from "json-rules-engine";
import { prisma, redis } from "./db";
import type { CanonicalBorrowerProfile } from "./enrich";

const RULES: Record<string, [fact: string, operator: string]> = {
  min_age: ["age", "greaterThanInclusive"], max_age: ["age", "lessThanInclusive"],
  min_cibil: ["cibil", "greaterThanInclusive"], min_vintage_months: ["vintageMonths", "greaterThanInclusive"],
  min_turnover: ["gstTurnover12m", "greaterThanInclusive"], max_foir: ["foir", "lessThanInclusive"],
};

export async function loadPincodes() {
  const rows = await prisma.lenderPincode.findMany({ where: { lender: { isActive: true } } });
  const stale = await redis.keys("pin:*");
  const tx = redis.multi();
  if (stale.length) tx.del(...stale);
  for (const r of rows) tx.sadd(`pin:${r.product}:${r.pincode}`, r.lenderId);
  await tx.exec();
}

export async function eligibleLenders(profile: CanonicalBorrowerProfile) {
  const ids = await redis.smembers(`pin:${profile.product}:${profile.pincode}`);
  const policies = await prisma.lenderCreditPolicy.findMany({
    where: { lenderId: { in: ids }, product: profile.product, isActive: true },
    include: { lender: true },
  });
  const checked = await Promise.all(policies.map(async (policy) => {
    const all = Object.entries(policy.rules as Record<string, number>).filter(([k]) => !k.startsWith("indicative_")).map(([key, value]) => {
      if (!RULES[key] || typeof value !== "number") throw new Error(`Bad rule ${key} in policy ${policy.id}`);
      return { fact: RULES[key][0], operator: RULES[key][1], value };
    });
    const engine = new Engine([{ conditions: { all }, event: { type: "eligible" } }], { allowUndefinedFacts: true });
    const { events } = await engine.run({ ...profile });
    return events.length ? policy : null;
  }));
  return checked.filter((p): p is (typeof policies)[number] => p !== null);
}
