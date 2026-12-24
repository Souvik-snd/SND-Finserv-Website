import { IntegrationMode } from "@prisma/client";
import { prisma } from "./db";

async function seedOrg() {
  const person = (mobile: string, fullName: string, data: { role: "ADMIN" | "DSA" | "MEMBER"; agentId?: string; teamId?: string; referralCode?: string }) =>
    prisma.user.upsert({ where: { mobile }, update: data, create: { mobile, fullName, ...data } });
  await person("7384796445", "Master Admin", { role: "ADMIN" });
  await person("9000000001", "Demo Admin", { role: "ADMIN" });
  const agent = await person("9000000002", "Demo DSA", { role: "DSA" });
  const team = await prisma.team.upsert({
    where: { code: "KOL-NORTH" }, update: {},
    create: { code: "KOL-NORTH", name: "Kolkata North Sales", agentId: agent.id },
  });
  await person("9000000003", "Demo Member", { role: "MEMBER", agentId: agent.id, teamId: team.id, referralCode: "SND-MEM01" });
}

async function seed() {
  if (process.env.MOCK_MODE === "true") await seedOrg();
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
