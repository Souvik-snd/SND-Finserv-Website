import { mockDebug } from "./debug";
import { Body, Controller, HttpException, Post, UnauthorizedException } from "@nestjs/common";
import { IsUUID, Matches } from "class-validator";
import { randomInt } from "crypto";
import { cfg, hmac } from "./config";
import { prisma, redis } from "./db";

class StatusDto { @IsUUID() appId!: string; }
class StatusVerifyDto extends StatusDto { @Matches(/^\d{6}$/) otp!: string; }

@Controller("api/v1/los/status")
export class StatusController {
  @Post("otp")
  async otp(@Body() { appId }: StatusDto) {
    const n = await redis.incr(`rate:status:${appId}`);
    if (n === 1) await redis.expire(`rate:status:${appId}`, 900);
    if (n > 3) throw new HttpException("Try again in 15 minutes", 429);
    const app = await prisma.loanApplication.findUnique({ where: { id: appId }, include: { profile: { include: { user: true } } } });
    let debug = {};
    if (app) {
      const otp = String(randomInt(100000, 1000000));
      await redis.multi().hset(`status:${appId}`, { otp: hmac(appId + otp), attempts: 0 }).expire(`status:${appId}`, 300).exec();
      if (cfg.mock) console.log(`[MOCK SMS] ${app.profile.user.mobile} status OTP ${otp}`);
      debug = mockDebug(otp);
    }
    return { sent: true, ...debug };
  }

  @Post("verify")
  async verify(@Body() { appId, otp }: StatusVerifyDto) {
    const key = `status:${appId}`;
    const saved = await redis.hget(key, "otp");
    if (!saved || (await redis.hincrby(key, "attempts", 1)) > 5 || saved !== hmac(appId + otp) || !(await redis.del(key)))
      throw new UnauthorizedException("Invalid or expired OTP");
    const app = await prisma.loanApplication.findUniqueOrThrow({
      where: { id: appId }, include: { offers: { include: { lender: true } } },
    });
    return { status: app.status, offers: app.offers.map((o) => ({ lender: o.lender.displayName, status: o.status })) };
  }
}
