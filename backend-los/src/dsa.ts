import { BadRequestException, Body, Controller, Get, Param, ParseUUIDPipe, Post, Put, Req, UseGuards } from "@nestjs/common";
import { IsBoolean, IsNumber, IsOptional, Max, Min } from "class-validator";
import { AuthGuard, Roles } from "./auth";
import { User } from "@prisma/client";
import { prisma } from "./db";
import { scope } from "./scope";
import { createPendingLead, LeadDto } from "./lead";

class CommissionDto {
  @IsNumber() @Min(1) sanctionedAmount!: number;
  @IsNumber() @Min(0) @Max(10) commissionPct!: number;
  @IsBoolean() paid!: boolean;
  @IsOptional() @IsNumber() @Min(0) memberShareAmount?: number;
}

@Controller("api/v1/los/dsa")
@UseGuards(AuthGuard)
@Roles("DSA")
export class DsaController {
  @Post("leads")
  submit(@Body() lead: LeadDto, @Req() req: { userId: string; ip: string }) {
    return createPendingLead(lead, req.ip, req.userId);
  }

  @Get("applications")
  async applications(@Req() req: { user: User }) {
    const rows = await prisma.loanApplication.findMany({
      where: scope(req.user), orderBy: { createdAt: "desc" }, take: 200,
      include: { profile: { include: { user: true } }, offers: { include: { lender: true } } },
    });
    return rows.map((a) => ({
      id: a.id, name: a.profile.user.fullName, mobile: `******${a.profile.user.mobile.slice(-4)}`, product: a.product, status: a.status,
      offers: a.offers.map((o) => ({
        id: o.id, lender: o.lender.displayName, status: o.status, sanctionedAmount: o.sanctionedAmount && Number(o.sanctionedAmount),
        commissionPct: o.commissionPct && Number(o.commissionPct), paidAt: o.payoutPaidAt,
      })),
    }));
  }
}

@Controller("api/v1/los/admin/commissions")
@UseGuards(AuthGuard)
@Roles("ADMIN")
export class CommissionController {
  @Put(":offerId")
  async set(@Param("offerId", ParseUUIDPipe) id: string, @Body() { paid, ...data }: CommissionDto) {
    if ((data.memberShareAmount ?? 0) > (data.sanctionedAmount * data.commissionPct) / 100)
      throw new BadRequestException("Member share cannot exceed the commission");
    const { count } = await prisma.applicationLenderOffer.updateMany({
      where: { id, status: "SELECTED_BY_USER", application: { OR: [{ dsaId: { not: null } }, { agentId: { not: null } }] } },
      data: { ...data, payoutPaidAt: paid ? new Date() : null },
    });
    return { saved: count === 1 };
  }
}
