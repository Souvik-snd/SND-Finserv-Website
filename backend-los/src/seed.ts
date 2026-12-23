import { IntegrationMode } from "@prisma/client";
import { prisma } from "./db";

async function seed() {
  if (process.env.MOCK_MODE === "true")
    await prisma.user.upsert({ where: { mobile: "9000000002" }, update: {}, create: { mobile: "9000000002", fullName: "Demo DSA", role: "DSA" } });
  const lenders: [string, string, IntegrationMode][] = [
    ["MOCK_FAST_BANK", "Mock Fast Bank", "DIRECT_API"],
    ["MOCK_SLOW_NBFC", "Mock Slow NBFC", "DIRECT_API"],
    ["MOCK_PORTAL", "Mock Portal Lender", "PORTAL_RPA"],
  ];
  for (const [code, displayName, integrationMode] of lenders) {
    const { id: lenderId } = await prisma.lender.upsert({ where: { code }, update: {}, create: { code, displayName, integrationMode } });
    for (const product of ["PL", "UBL", "LAP"] as const) {
      await prisma.lenderPincode.createMany({ data: ["700114", "700001"].map((pincode) => ({ lenderId, product, pincode })), skipDuplicates: true });
      await prisma.lenderCreditPolicy.upsert({
        where: { lenderId_product_version: { lenderId, product, version: 1 } }, update: {},
        create: { lenderId, product, version: 1, isActive: true, rules: { min_age: 23, max_age: 60, min_cibil: 700, max_foir: 0.65, indicative_multiplier: 20, indicative_roi: 15, ...(product === "UBL" && { min_vintage_months: 24 }) } },
      });
    }
  }
}
seed().then(() => process.exit(0), (err) => { console.error(err); process.exit(1); });
