import { prisma } from "./db";

const [mobile, fullName] = process.argv.slice(2);
if (!/^[6-9]\d{9}$/.test(mobile ?? "") || !fullName) {
  console.error('Usage: node --env-file=.env dist/create-admin.js <mobile> "<name>"');
  process.exit(1);
}
prisma.user.upsert({ where: { mobile }, update: { role: "SUPER_ADMIN", isActive: true }, create: { mobile, fullName, role: "SUPER_ADMIN" } })
  .then(() => process.exit(0), (err) => { console.error(err); process.exit(1); });
