import { mockDebug } from "./debug";
import { BadRequestException, Body, ConflictException, Controller, HttpException, Ip, Post, Query, UnauthorizedException } from "@nestjs/common";
import { ConsentPurpose, Prisma, ProductCode } from "@prisma/client";
import { Type } from "class-transformer";
import { Equals, IsEnum, IsNumber, IsObject, IsOptional, IsString, Length, Matches, Max, Min, ValidateNested } from "class-validator";
import { randomBytes, randomInt, randomUUID } from "crypto";
import { eligibleLenders } from "./bre";
import { cfg, decrypt, encrypt, hmac } from "./config";
import { prisma, redis } from "./db";
import { enrich, mockProviders } from "./enrich";
import { queue } from "./lenders";

class ConsentDto {
  @Equals(true) accepted!: boolean;
  @IsString() @Length(1, 30) version!: string;
  @IsString() @Length(20, 2000) text!: string;
  @IsString() @Length(8, 100) deviceId!: string;
}
export class LeadDto {
  @IsOptional() @Matches(/^[A-Z0-9-]{3,20}$/) referralCode?: string;
  @IsString() @Length(3, 80) fullName!: string;
  @Matches(/^[6-9]\d{9}$/) mobile!: string;
  @Matches(/^[A-Z]{5}\d{4}[A-Z]$/) pan!: string;
  @Matches(/^[1-9]\d{5}$/) pincode!: string;
  @IsEnum(ProductCode) product!: ProductCode;
  @IsNumber() @Min(10000) @Max(100000000) amount!: number;
  @IsObject() @ValidateNested() @Type(() => ConsentDto) consent!: ConsentDto;
}
export class VerifyDto {
  @Matches(/^[a-f0-9]{48}$/) token!: string;
  @Matches(/^\d{6}$/) otp!: string;
  @Equals(true) acceptDataPullAndSharing!: boolean;
  @IsString() @Length(8, 100) deviceId!: string;
}
const DATA_CONSENT = "I consent to KYC, a soft credit bureau check, bank statement retrieval through an Account Aggregator, GST data retrieval for business loans, and sharing the results with matched lenders.";

export async function createPendingLead(lead: LeadDto, ip: string, dsaId = "") {
  if (dsaId) {
    const n = await redis.incr(`rate:m:${lead.mobile}`);
    if (n === 1) await redis.expire(`rate:m:${lead.mobile}`, 900);
    if (n > 3) throw new HttpException("This mobile was tried too often", 429);
  }
  const token = randomBytes(24).toString("hex");
  const otp = String(randomInt(100000, 1000000));
  const key = `lead:${hmac(token)}`;
  await redis.multi().hset(key, { lead: encrypt(JSON.stringify(lead)), otp: hmac(token + otp), attempts: 0, ip, dsaId }).expire(key, dsaId ? 3600 : 600).exec();
  if (cfg.mock) console.log(`[MOCK SMS/WhatsApp] ${lead.mobile} OTP ${otp} link ${cfg.web}/apply/${token}`);
  return { message: "Check your WhatsApp or SMS for the OTP and secure link.", ...mockDebug(otp, `${cfg.web}/apply/${token}`) };
}

@Controller("api/v1/los")
export class LeadController {
  @Post("leads/initiate")
  async initiate(@Body() lead: LeadDto, @Ip() ip: string, @Query("ref") ref?: string) {
    if (!lead.referralCode && /^[A-Z0-9-]{3,20}$/.test(ref ?? "")) lead.referralCode = ref;
    for (const [key, limit] of [[`rate:m:${lead.mobile}`, 3], [`rate:ip:${ip}`, 20]] as const) {
      const n = await redis.incr(key);
      if (n === 1) await redis.expire(key, 900);
      if (n > limit) throw new HttpException("Too many requests. Try again in 15 minutes.", 429);
    }
    return createPendingLead(lead, ip);
  }

  @Post("apply/verify")
  async verify(@Body() body: VerifyDto, @Ip() ip: string) {
    const key = `lead:${hmac(body.token)}`;
    const saved = await redis.hgetall(key);
    if (!saved.lead) throw new BadRequestException("This link has expired. Please start again.");
    if ((await redis.hincrby(key, "attempts", 1)) > 5) throw new HttpException("Too many wrong OTP attempts.", 429);
    if (hmac(body.token + body.otp) !== saved.otp) throw new UnauthorizedException("Incorrect OTP");
    // Claim the link once, so a double submit cannot create two applications.
    if (!(await redis.hdel(key, "otp"))) throw new ConflictException("Already submitted");

    const lead: LeadDto = JSON.parse(decrypt(saved.lead));
    const profile = await enrich(mockProviders, lead);
    const otpReference = randomUUID();
    const now = new Date();
    const data = {
      pincode: lead.pincode, panHash: hmac(lead.pan), panEncrypted: encrypt(lead.pan),
      cibilScore: profile.cibil, monthlyNetIncome: profile.monthlyNetIncome, avgBankBalance: profile.avgBankBalance,
      foir: profile.foir, canonical: { ...profile } as Prisma.InputJsonObject,
    };
    // A partner-submitted lead belongs to that partner. Otherwise the referral code decides.
    const member = !saved.dsaId && lead.referralCode
      ? await prisma.user.findFirst({ where: { referralCode: lead.referralCode, role: "MEMBER", isActive: true } })
      : null;
    const owner = { agentId: saved.dsaId || member?.agentId || null, teamId: member?.teamId ?? null, memberId: member?.id ?? null };
    const app = await prisma.$transaction(async (tx) => {
      const user = await tx.user.upsert({ where: { mobile: lead.mobile }, update: {}, create: { mobile: lead.mobile, fullName: lead.fullName } });
      const stored = await tx.borrowerProfile.upsert({ where: { userId: user.id }, update: data, create: { userId: user.id, ...data } });
      const created = await tx.loanApplication.create({
        data: { profileId: stored.id, dsaId: saved.dsaId || null, ...owner, product: lead.product, requestedAmount: lead.amount, status: "MATCHED", snapshot: data.canonical },
      });
      const base = { userId: user.id, applicationId: created.id, deviceId: body.deviceId, otpReference, otpVerifiedAt: now };
      const purposes: ConsentPurpose[] = ["KYC", "BUREAU_SOFT_PULL", "ACCOUNT_AGGREGATOR", "LENDER_SHARING"];
      if (lead.product === "UBL") purposes.push("GST");
      await tx.consentLog.createMany({
        data: [
          // A partner cannot consent for the borrower.
          ...(saved.dsaId || lead.consent.version === "partner-v1" ? [] : [{ ...base, purpose: "COMMUNICATION" as const, consentVersion: lead.consent.version, consentHash: hmac(lead.consent.text), ipAddress: saved.ip }]),
          ...purposes.map((purpose) => ({ ...base, purpose, consentVersion: "data-v1", consentHash: hmac(DATA_CONSENT), ipAddress: ip })),
        ],
      });
      return created;
    });

    for (const policy of await eligibleLenders(profile)) {
      if (policy.lender.integrationMode !== "DIRECT_API") {
        const { indicative_multiplier: times, indicative_roi: roi } = policy.rules as Record<string, number>;
        await prisma.applicationLenderOffer.create({
          data: {
            applicationId: app.id, lenderId: policy.lenderId, policyVersion: policy.version, offerType: "INDICATIVE_BRE_MATCH",
            ...(times && roi
              ? { status: "OFFER_GENERATED" as const, roiPct: roi, maxAmount: Math.min(lead.amount, Math.round(profile.monthlyNetIncome * times)) }
              : { status: "IN_PROGRESS" as const }),
          },
        });
        continue;
      }
      const offer = await prisma.applicationLenderOffer.create({
        data: {
          applicationId: app.id, lenderId: policy.lenderId, policyVersion: policy.version,
          offerType: "FIRM_API_OFFER",
        },
      });
      await queue.add("submit", { offerId: offer.id, code: policy.lender.code, profile }, { jobId: offer.id, attempts: 3, backoff: { type: "exponential", delay: 1000 } });
    }
    return { appId: app.id, key: hmac(`offers:${app.id}`) };
  }
}
