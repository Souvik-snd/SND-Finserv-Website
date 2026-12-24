import { Prisma, User } from "@prisma/client";

/** Which applications a signed-in user may see. Anything unlisted sees only their own. */
export function scope(user: User): Prisma.LoanApplicationWhereInput {
  if (user.role === "ADMIN" || user.role === "OPS") return {};
  if (user.role === "DSA") return { OR: [{ agentId: user.id }, { agentId: null, dsaId: user.id }] };
  if (user.role === "MEMBER") return user.isTeamLead && user.teamId ? { teamId: user.teamId } : { memberId: user.id };
  return { profile: { userId: user.id } };
}
