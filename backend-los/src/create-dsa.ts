import { prisma } from "./db";

async function main() {
  const [mobile, fullName] = process.argv.slice(2);
  if (!/^[6-9]\d{9}$/.test(mobile ?? "") || !fullName) throw new Error('Usage: node --env-file=.env dist/create-dsa.js <mobile> "<name>"');
  const existing = await prisma.user.findUnique({ where: { mobile } });
  if (existing && !["CUSTOMER", "DSA"].includes(existing.role)) throw new Error("This mobile belongs to a staff account");
  await prisma.user.upsert({ where: { mobile }, update: { role: "DSA", isActive: true }, create: { mobile, fullName, role: "DSA" } });
}
main().then(() => process.exit(0), (err) => { console.error(err.message); process.exit(1); });
