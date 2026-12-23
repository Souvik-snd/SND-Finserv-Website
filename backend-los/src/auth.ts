import { mockDebug } from "./debug";
import { Body, CanActivate, Controller, ExecutionContext, ForbiddenException, Headers, HttpException, Injectable, Post, SetMetadata, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Role } from "@prisma/client";
import { Matches } from "class-validator";
import { randomBytes, randomInt } from "crypto";
import { cfg, hmac } from "./config";
import { prisma, redis } from "./db";

export const Roles = (...roles: Role[]) => SetMetadata("roles", roles);

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private reflector: Reflector) {}
  async canActivate(ctx: ExecutionContext) {
    const roles = this.reflector.getAllAndOverride<Role[]>("roles", [ctx.getHandler(), ctx.getClass()]);
    const token = /^Bearer ([a-f0-9]{64})$/.exec(ctx.switchToHttp().getRequest().headers.authorization ?? "")?.[1];
    const userId = token && (await redis.get(`sess:${hmac(token)}`));
    if (!userId) throw new UnauthorizedException();
    const user = await prisma.user.findUnique({ where: { id: userId } });
    // Fails closed: a route with no @Roles is refused.
    if (!user?.isActive || !roles?.includes(user.role)) throw new ForbiddenException();
    ctx.switchToHttp().getRequest().userId = user.id;
    return true;
  }
}

class MobileDto { @Matches(/^[6-9]\d{9}$/) mobile!: string; }
class LoginDto extends MobileDto { @Matches(/^\d{6}$/) otp!: string; }

@Controller("api/v1/auth")
export class AuthController {
  @Post("otp")
  async requestOtp(@Body() { mobile }: MobileDto) {
    const n = await redis.incr(`rate:login:${mobile}`);
    if (n === 1) await redis.expire(`rate:login:${mobile}`, 900);
    if (n > 3) throw new HttpException("Try again in 15 minutes", 429);
    const user = await prisma.user.findUnique({ where: { mobile } });
    let debug = {};
    if (user?.isActive && user.role !== "BORROWER") {
      const otp = String(randomInt(100000, 1000000));
      await redis.multi().hset(`login:${mobile}`, { otp: hmac(mobile + otp), attempts: 0 }).expire(`login:${mobile}`, 300).exec();
      if (cfg.mock) console.log(`[MOCK SMS] ${mobile} login OTP ${otp}`);
      debug = mockDebug(otp);
    }
    return { message: "If this number is registered, an OTP has been sent.", ...debug };
  }

  @Post("verify")
  async verify(@Body() { mobile, otp }: LoginDto) {
    const key = `login:${mobile}`;
    const saved = await redis.hget(key, "otp");
    if (!saved || (await redis.hincrby(key, "attempts", 1)) > 5 || saved !== hmac(mobile + otp) || !(await redis.del(key)))
      throw new UnauthorizedException("Invalid or expired OTP");
    const user = await prisma.user.findUniqueOrThrow({ where: { mobile } });
    const token = randomBytes(32).toString("hex");
    await redis.set(`sess:${hmac(token)}`, user.id, "EX", 8 * 3600);
    return { token, role: user.role };
  }

  @Post("logout")
  async logout(@Headers("authorization") header = "") {
    const token = /^Bearer ([a-f0-9]{64})$/.exec(header)?.[1];
    if (token) await redis.del(`sess:${hmac(token)}`);
    return { signedOut: true };
  }
}
