import { Body, Controller, Get, HttpException, Ip, Post, UseGuards } from "@nestjs/common";
import { IsOptional, IsString, Length, MaxLength } from "class-validator";
import { AuthGuard, Roles } from "./auth";
import { prisma, redis } from "./db";

class EnquiryDto {
  @IsString() @Length(2, 80) name!: string;
  @IsString() @Length(7, 20) phone!: string;
  @IsOptional() @IsString() @MaxLength(120) email?: string;
  @IsOptional() @IsString() @MaxLength(80) loanType?: string;
  @IsOptional() @IsString() @MaxLength(2000) message?: string;
}

@Controller("api/v1")
export class ContactController {
  @Post("los/contact")
  async create(@Body() data: EnquiryDto, @Ip() ip: string) {
    const n = await redis.incr(`rate:contact:${ip}`);
    if (n === 1) await redis.expire(`rate:contact:${ip}`, 900);
    if (n > 5) throw new HttpException("Too many messages. Try again later.", 429);
    await prisma.enquiry.create({ data });
    return { received: true };
  }

  @Get("admin/enquiries")
  @UseGuards(AuthGuard)
  @Roles("SUPER_ADMIN", "OPS")
  list() {
    return prisma.enquiry.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  }
}
