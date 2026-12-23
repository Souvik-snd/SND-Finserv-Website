import { Body, ConflictException, Controller, Post, MessageEvent, Param, ParseUUIDPipe, Query, Sse, UnauthorizedException } from "@nestjs/common";
import { IsString, IsUUID } from "class-validator";
import { from, interval, map, Observable, startWith, switchMap } from "rxjs";
import { hmac } from "./config";
import { prisma } from "./db";

class SelectDto {
  @IsUUID() offerId!: string;
  @IsString() key!: string;
}

@Controller("api/v1/los/offers")
export class OffersController {
  @Post(":appId/select")
  async select(@Param("appId", ParseUUIDPipe) appId: string, @Body() { offerId, key }: SelectDto) {
    if (key !== hmac(`offers:${appId}`)) throw new UnauthorizedException();
    await prisma.$transaction(async (tx) => {
      const locked = await tx.loanApplication.updateMany({ where: { id: appId, status: "MATCHED" }, data: { status: "SELECTED" } });
      const chosen = await tx.applicationLenderOffer.updateMany({ where: { id: offerId, applicationId: appId, status: "OFFER_GENERATED" }, data: { status: "SELECTED_BY_USER" } });
      if (!locked.count || !chosen.count) throw new ConflictException("A lender is already selected or this offer is unavailable");
    });
    return { selected: true };
  }

  @Sse(":appId/stream")
  stream(@Param("appId", ParseUUIDPipe) appId: string, @Query("key") key: string): Observable<MessageEvent> {
    if (key !== hmac(`offers:${appId}`)) throw new UnauthorizedException();
    const load = () => prisma.applicationLenderOffer.findMany({
      where: { applicationId: appId },
      select: { id: true, status: true, offerType: true, maxAmount: true, roiPct: true, emiStartingAt: true, lender: { select: { displayName: true } } },
    });
    return interval(1000).pipe(startWith(0), switchMap(() => from(load())), map((offers) => ({ data: offers })));
  }
}
