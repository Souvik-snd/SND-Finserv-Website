import { BadRequestException, Body, ConflictException, Controller, Get, NotFoundException, Post, Req, UseGuards } from "@nestjs/common";
import { User } from "@prisma/client";
import { IsBoolean, IsOptional, IsString, IsUUID, Length, Matches } from "class-validator";
import { randomBytes } from "crypto";
import { AuthGuard, Roles } from "./auth";
import { prisma } from "./db";
import { scope } from "./scope";

class PersonDto {
  @Matches(/^[6-9]\d{9}$/) mobile!: string;
  @IsString() @Length(3, 80) fullName!: string;
}
class TeamDto {
  @IsString() @Length(2, 80) name!: string;
  @IsOptional() @Matches(/^[A-Z0-9-]{2,20}$/) code?: string;
  @IsOptional() @IsUUID() agentId?: string;
}
class MemberDto extends PersonDto {
  @IsUUID() teamId!: string;
  @IsOptional() @IsBoolean() isTeamLead?: boolean;
}
class AssignDto {
  @IsUUID() applicationId!: string;
  @IsUUID() teamId!: string;
  @IsOptional() @IsUUID() memberId?: string;
}
type Req_ = { user: User };
const publicUser = { id: true, fullName: true, mobile: true, isActive: true } as const;

@Controller("api/v1/los/org")
@UseGuards(AuthGuard)
@Roles("ADMIN", "DSA")
export class OrgController {
  @Get("me")
  @Roles("ADMIN", "OPS", "DSA", "MEMBER", "CUSTOMER")
  async me(@Req() { user }: Req_) {
    const extra = await prisma.user.findUnique({ where: { id: user.id }, select: { team: { select: { name: true } }, agent: { select: { fullName: true } } } });
    return { role: user.role, fullName: user.fullName, referralCode: user.referralCode, teamName: extra?.team?.name, agentName: extra?.agent?.fullName };
  }

  @Post("agents")
  @Roles("ADMIN")
  createAgent(@Body() dto: PersonDto) {
    return this.addPerson(true, dto, { role: "DSA" });
  }

  @Get("agents")
  @Roles("ADMIN")
  async agents() {
    const agents = await prisma.user.findMany({
      where: { role: "DSA" },
      select: {
        ...publicUser,
        agentTeams: { select: { id: true } },
        downline: { where: { role: "MEMBER" }, select: { id: true } },
        agentApps: { select: { profileId: true } },
      },
    });
    return agents.map(({ agentTeams, downline, agentApps, ...a }) => ({
      ...a, teams: agentTeams.length, members: downline.length, customers: new Set(agentApps.map((x) => x.profileId)).size,
    }));
  }

  @Post("teams")
  async createTeam(@Req() { user }: Req_, @Body() dto: TeamDto) {
    const agentId = user.role === "DSA" ? user.id : dto.agentId;
    if (!agentId || !(await prisma.user.findFirst({ where: { id: agentId, role: "DSA", isActive: true } })))
      throw new BadRequestException("Choose an active agent");
    const code = dto.code ?? `TM-${randomBytes(3).toString("hex").toUpperCase()}`;
    if (await prisma.team.findUnique({ where: { code } })) throw new ConflictException("Team code already used");
    return prisma.team.create({ data: { name: dto.name, code, agentId } });
  }

  @Get("teams")
  async teams(@Req() { user }: Req_) {
    const teams = await prisma.team.findMany({
      where: user.role === "ADMIN" ? {} : { agentId: user.id },
      include: {
        members: { select: { id: true } },
        applications: { select: { offers: { where: { status: "SELECTED_BY_USER" }, select: { sanctionedAmount: true } } } },
      },
    });
    return teams.map(({ members, applications, ...team }) => ({
      ...team, members: members.length, leads: applications.length,
      sanctionedAmount: applications.flatMap((a) => a.offers).reduce((sum, o) => sum + Number(o.sanctionedAmount ?? 0), 0),
    }));
  }

  @Post("members")
  async createMember(@Req() { user }: Req_, @Body() { teamId, isTeamLead = false, ...person }: MemberDto) {
    const team = await this.team(user, teamId);
    let n = await prisma.user.count({ where: { referralCode: { not: null } } });
    let referralCode: string;
    do referralCode = `SND-MEM${String(++n).padStart(2, "0")}`;
    while (await prisma.user.findUnique({ where: { referralCode } }));
    return this.addPerson(user.role === "ADMIN", person, { role: "MEMBER", agentId: team.agentId, teamId, isTeamLead, referralCode });
  }

  @Get("members")
  members(@Req() { user }: Req_) {
    return prisma.user.findMany({
      where: { role: "MEMBER", ...(user.role === "DSA" && { agentId: user.id }) },
      select: { ...publicUser, teamId: true, agentId: true, isTeamLead: true, referralCode: true },
    });
  }

  @Post("assign")
  async assign(@Req() { user }: Req_, @Body() { applicationId, teamId, memberId }: AssignDto) {
    const team = await this.team(user, teamId);
    if (memberId && !(await prisma.user.findFirst({ where: { id: memberId, teamId, role: "MEMBER", isActive: true } })))
      throw new BadRequestException("That member is not in this team");
    const { count } = await prisma.loanApplication.updateMany({
      where: { AND: [{ id: applicationId }, scope(user)] },
      data: { teamId, memberId: memberId ?? null, agentId: team.agentId },
    });
    if (!count) throw new NotFoundException("Application not found");
    return { assigned: true };
  }

  /** Scoped list and KPIs for every role. Commission is trimmed to what each role may see. */
  @Get("applications")
  @Roles("ADMIN", "OPS", "DSA", "MEMBER", "CUSTOMER")
  async applications(@Req() { user }: Req_) {
    const rows = await prisma.loanApplication.findMany({
      where: scope(user), orderBy: { createdAt: "desc" },
      include: { profile: { include: { user: true } }, offers: { include: { lender: true } } },
    });
    const full = user.role === "ADMIN" || user.role === "DSA";
    const items = rows.map((a) => ({
      id: a.id, name: a.profile.user.fullName, mobile: `******${a.profile.user.mobile.slice(-4)}`,
      product: a.product, status: a.status, teamId: a.teamId, memberId: a.memberId,
      offers: a.offers.map((o) => ({
        lender: o.lender.displayName, status: o.status, sanctionedAmount: Number(o.sanctionedAmount ?? 0),
        ...(full && { commissionPct: Number(o.commissionPct ?? 0) }),
        ...((full || user.role === "MEMBER") && { memberShareAmount: Number(o.memberShareAmount ?? 0), paidAt: o.payoutPaidAt }),
      })),
    }));
    const offers = items.flatMap((i) => i.offers);
    return {
      kpis: {
        leads: items.length,
        selected: offers.filter((o) => o.status === "SELECTED_BY_USER").length,
        sanctionedAmount: offers.reduce((sum, o) => sum + o.sanctionedAmount, 0),
      },
      items: items.slice(0, 500),
    };
  }

  private async team(user: User, id: string) {
    const team = await prisma.team.findFirst({ where: { id, isActive: true, ...(user.role === "DSA" && { agentId: user.id }) } });
    if (!team) throw new NotFoundException("Team not found");
    return team;
  }

  private async addPerson(mayUpgrade: boolean, { mobile, fullName }: PersonDto, data: { role: "DSA" | "MEMBER"; agentId?: string; teamId?: string; isTeamLead?: boolean; referralCode?: string }) {
    const existing = await prisma.user.findUnique({ where: { mobile } });
    // Only the Master Admin may turn an existing customer account into a partner account.
    if (existing && !(mayUpgrade && existing.role === "CUSTOMER")) throw new ConflictException("This mobile is already registered");
    return prisma.user.upsert({
      where: { mobile }, update: { ...data, isActive: true }, create: { mobile, fullName, ...data },
      select: { ...publicUser, role: true, teamId: true, referralCode: true, isTeamLead: true },
    });
  }
}
