import { Controller, MessageEvent, Param, ParseUUIDPipe, Query, Sse, UnauthorizedException } from "@nestjs/common";
import { from, interval, map, Observable, startWith, switchMap } from "rxjs";
import { hmac } from "./config";
import { prisma } from "./db";

@Controller("api/v1/los/offers")
export class OffersController {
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
