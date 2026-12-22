import { BadRequestException, Body, Controller, Get, Param, ParseEnumPipe, ParseUUIDPipe, Patch, Post, Put, UseGuards } from "@nestjs/common";
import { IntegrationMode, Prisma, ProductCode } from "@prisma/client";
import { IsBoolean, IsEnum, IsNumber, IsObject, IsOptional, IsString, Length, Matches, Max, Min } from "class-validator";
import { AuthGuard, Roles } from "./auth";
import { loadPincodes } from "./bre";
import { prisma } from "./db";

@Controller("api/v1/cms")
export class PublicCmsController {
  @Get("content")
  async content() {
    const rows = await prisma.siteSettings.findMany({ where: { key: { in: ["company", "loanProducts"] } } });
    return Object.fromEntries(rows.map((r) => [r.key, r.value]));
  }
}

class SettingDto { @IsObject() value!: Record<string, unknown>; }
class LenderDto {
  @Matches(/^[A-Z0-9_]{3,50}$/) code!: string;
  @IsString() @Length(2, 80) displayName!: string;
  @IsEnum(IntegrationMode) integrationMode!: IntegrationMode;
}
class ActiveDto { @IsBoolean() isActive!: boolean; }
class PolicyDto {
  @IsOptional() @IsNumber() @Min(18) @Max(80) min_age?: number;
  @IsOptional() @IsNumber() @Min(18) @Max(90) max_age?: number;
  @IsOptional() @IsNumber() @Min(300) @Max(900) min_cibil?: number;
  @IsOptional() @IsNumber() @Min(0) min_vintage_months?: number;
  @IsOptional() @IsNumber() @Min(0) min_turnover?: number;
  @IsOptional() @IsNumber() @Min(0) @Max(1) max_foir?: number;
  @IsOptional() @IsNumber() @Min(1) @Max(100) indicative_multiplier?: number;
  @IsOptional() @IsNumber() @Min(1) @Max(60) indicative_roi?: number;
}
class CsvDto { @IsString() csv!: string; }

@Controller("api/v1/admin")
@UseGuards(AuthGuard)
@Roles("SUPER_ADMIN")
export class AdminController {
  @Put("content/company")
  company(@Body() { value }: SettingDto) {
    const { phone, email } = value;
    if (typeof phone !== "string" || !/^\+?[\d ]{10,18}$/.test(phone) || typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email))
      throw new BadRequestException("Valid phone and email are required");
    return this.save("company", { phone, phoneHref: `tel:${phone.replace(/ /g, "")}`, email });
  }

  @Put("content/loan-product/:slug")
  async product(@Param("slug") slug: string, @Body() { value }: SettingDto) {
    const clean = Object.fromEntries(["name", "amount", "roi", "description"]
      .filter((k) => typeof value[k] === "string" && value[k]).map((k) => [k, value[k]]));
    const row = await prisma.siteSettings.findUnique({ where: { key: "loanProducts" } });
    const list = ((row?.value ?? []) as { slug: string }[]).filter((p) => p.slug !== slug);
    return this.save("loanProducts", [...list, { slug, ...clean }]);
  }

  private save(key: string, value: unknown) {
    const json = value as Prisma.InputJsonValue;
    return prisma.siteSettings.upsert({ where: { key }, update: { value: json }, create: { key, value: json } });
  }

  @Get("lenders")
  @Roles("SUPER_ADMIN", "OPS")
  lenders() {
    return prisma.lender.findMany({ orderBy: { displayName: "asc" }, include: { policies: { where: { isActive: true } } } });
  }

  @Post("lenders")
  create(@Body() data: LenderDto) {
    return prisma.lender.create({ data: { ...data, isActive: false } });
  }

  @Patch("lenders/:id")
  async toggle(@Param("id", ParseUUIDPipe) id: string, @Body() data: ActiveDto) {
    const lender = await prisma.lender.update({ where: { id }, data });
    await loadPincodes();
    return lender;
  }

  @Put("lenders/:id/policy/:product")
  policy(@Param("id", ParseUUIDPipe) lenderId: string, @Param("product", new ParseEnumPipe(ProductCode)) product: ProductCode, @Body() dto: PolicyDto) {
    const rules = { ...dto } as Prisma.InputJsonObject;
    if (!Object.keys(rules).length) throw new BadRequestException("Enter at least one rule");
    return prisma.$transaction(async (tx) => {
      const last = await tx.lenderCreditPolicy.aggregate({ where: { lenderId, product }, _max: { version: true } });
      await tx.lenderCreditPolicy.updateMany({ where: { lenderId, product }, data: { isActive: false } });
      return tx.lenderCreditPolicy.create({ data: { lenderId, product, rules, isActive: true, version: (last._max.version ?? 0) + 1 } });
    });
  }

  /** Replaces the lender's whole serviceability list. */
  @Put("lenders/:id/pincodes")
  @Roles("SUPER_ADMIN", "OPS")
  async pincodes(@Param("id", ParseUUIDPipe) lenderId: string, @Body() { csv }: CsvDto) {
    const lines = csv.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !/^pincode/i.test(l));
    const data = lines.map((line, i) => {
      const [pincode, product] = line.split(",").map((s) => s.trim().toUpperCase());
      if (!/^[1-9]\d{5}$/.test(pincode) || !(product in ProductCode)) throw new BadRequestException(`Bad row ${i + 1}: ${line}`);
      return { lenderId, pincode, product: product as ProductCode };
    });
    if (!data.length) throw new BadRequestException("The file has no rows");
    const [, saved] = await prisma.$transaction([
      prisma.lenderPincode.deleteMany({ where: { lenderId } }),
      prisma.lenderPincode.createMany({ data, skipDuplicates: true }),
    ]);
    await loadPincodes();
    return { saved: saved.count };
  }
}
