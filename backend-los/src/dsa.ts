import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Put, Req, UseGuards } from "@nestjs/common";
import { IsBoolean, IsNumber, Max, Min } from "class-validator";
import { AuthGuard, Roles } from "./auth";
import { prisma } from "./db";
import { createPendingLead, LeadDto } from "./lead";

class CommissionDto {
  @IsNumber() @Min(1) sanctionedAmount!: number;
  @IsNumber() @Min(0) @Max(10) commissionPct!: number;
  @IsBoolean() paid!: boolean;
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
  async applications(@Req() req: { userId: string }) {
    const rows = await prisma.loanApplication.findMany({
      where: { dsaId: req.userId }, orderBy: { createdAt: "desc" }, take: 200,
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
@Roles("SUPER_ADMIN")
export class CommissionController {
  @Put(":offerId")
  async set(@Param("offerId", ParseUUIDPipe) id: string, @Body() { paid, ...data }: CommissionDto) {
    const { count } = await prisma.applicationLenderOffer.updateMany({
      where: { id, status: "SELECTED_BY_USER", application: { dsaId: { not: null } } },
      data: { ...data, payoutPaidAt: paid ? new Date() : null },
    });
    return { saved: count === 1 };
  }
}
