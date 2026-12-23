import { BadRequestException, Body, ConflictException, Controller, Get, NotFoundException, Param, ParseUUIDPipe, Patch, Query, StreamableFile, UseGuards } from "@nestjs/common";
import { ApplicationStatus, OfferStatus, Prisma } from "@prisma/client";
import archiver from "archiver";
import { IsIn, IsNumber, IsOptional, Max, Min } from "class-validator";
import PDFDocument from "pdfkit";
import { AuthGuard, Roles } from "./auth";
import { prisma } from "./db";
import type { CanonicalBorrowerProfile } from "./enrich";

class OfferUpdateDto {
  @IsIn(["IN_PROGRESS", "OFFER_GENERATED", "REJECTED"]) status!: OfferStatus;
  @IsOptional() @IsNumber() @Min(1) maxAmount?: number;
  @IsOptional() @IsNumber() @Min(1) @Max(60) roiPct?: number;
}

const include = {
  profile: { include: { user: { select: { fullName: true, mobile: true } } } },
  offers: { include: { lender: { select: { displayName: true, integrationMode: true } } } },
  consents: { orderBy: { grantedAt: "asc" } },
} satisfies Prisma.LoanApplicationInclude;
type FullApplication = Prisma.LoanApplicationGetPayload<{ include: typeof include }>;

function pdf(title: string, sections: [string, [string, unknown][]][]) {
  const doc = new PDFDocument({ size: "A4", margin: 48 });
  doc.fontSize(18).fillColor("#0b1727").text(title);
  doc.fontSize(9).text(`Confidential. Generated ${new Date().toISOString()}`);
  for (const [heading, rows] of sections) {
    doc.moveDown().fontSize(12).fillColor("#a47b1e").text(heading);
    doc.fontSize(10).fillColor("#0b1727");
    for (const [label, value] of rows) doc.text(`${label}: ${value ?? "Not available"}`);
  }
  return doc;
}

/** Only these summary keys ever leave the system: no raw bureau or Account Aggregator data. */
function mapped(app: FullApplication) {
  const p = (app.snapshot ?? {}) as unknown as CanonicalBorrowerProfile;
  return {
    applicationId: app.id, applicantName: app.profile.user.fullName, mobile: app.profile.user.mobile,
    product: app.product, requestedAmountInr: Number(app.requestedAmount), pincode: p.pincode, age: p.age,
    bureauScore: p.cibil, monthlyNetIncomeInr: p.monthlyNetIncome, averageBankBalanceInr: p.avgBankBalance,
    foirPercent: p.foir === undefined ? undefined : Number((p.foir * 100).toFixed(2)),
    gstTurnover12mInr: p.gstTurnover12m, businessVintageMonths: p.vintageMonths, dataSource: p.source,
  };
}
const csv = (row: Record<string, unknown>) => {
  const cell = (v: unknown) => `"${String(v ?? "").replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  return `${Object.keys(row).map(cell).join(",")}\r\n${Object.values(row).map(cell).join(",")}\r\n`;
};

@Controller("api/v1/los/admin/applications")
@UseGuards(AuthGuard)
@Roles("SUPER_ADMIN", "OPS")
export class ApplicationsController {
  @Get()
  list(@Query("q") q = "", @Query("status") status = "") {
    if (status && !(status in ApplicationStatus)) throw new BadRequestException("Unknown status");
    const text = String(q).trim().slice(0, 80);
    return prisma.loanApplication.findMany({
      where: {
        ...(status && { status: status as ApplicationStatus }),
        ...(text && { profile: { user: { OR: [{ fullName: { contains: text, mode: "insensitive" as const } }, { mobile: { contains: text } }] } } }),
      },
      include: { profile: { include: { user: { select: { fullName: true, mobile: true } } } } },
      orderBy: { createdAt: "desc" }, take: 100,
    });
  }

  @Get(":id")
  async detail(@Param("id", ParseUUIDPipe) id: string) {
    const app = await this.load(id);
    return { summary: mapped(app), status: app.status, offers: app.offers, consents: app.consents };
  }

  @Patch(":id/offers/:offerId")
  async update(@Param("id", ParseUUIDPipe) applicationId: string, @Param("offerId", ParseUUIDPipe) id: string, @Body() data: OfferUpdateDto) {
    const { count } = await prisma.applicationLenderOffer.updateMany({
      where: { id, applicationId, status: { not: "SELECTED_BY_USER" }, lender: { integrationMode: { in: ["PORTAL_RPA", "MANUAL_SFTP"] } } },
      data,
    });
    if (!count) throw new ConflictException("Only unselected portal or SFTP offers can be edited");
    return { saved: true };
  }

  @Get(":id/docket")
  async docket(@Param("id", ParseUUIDPipe) id: string, @Query("format") format?: string) {
    const app = await this.load(id);
    if (!app.consents.some((c) => c.purpose === "LENDER_SHARING" && !c.revokedAt))
      throw new ConflictException("No active consent to share this application with lenders");
    const m = mapped(app);
    if (m.dataSource !== "MOCK") throw new ConflictException("Stamped analytics reports from a live provider are not supported yet");
    const warning: [string, [string, unknown][]] = ["MOCK DATA", [["Notice", "Test values only. Do not send to a lender."]]];
    const zip = archiver("zip");
    zip.on("error", (err) => console.error("Docket failed", id, err));
    const add = (name: string, doc: PDFKit.PDFDocument) => { zip.append(doc as any, { name }); doc.end(); };
    add("1_Executive_CAM.pdf", pdf("Credit Appraisal Memo", [
      warning,
      ["Borrower", [["Name", m.applicantName], ["Mobile", m.mobile], ["Age", m.age], ["PIN code", m.pincode], ["KYC", "Simulated"]]],
      ["Request", [["Application ID", m.applicationId], ["Product", m.product], ["Amount (INR)", m.requestedAmountInr]]],
      ["Credit summary", [["Bureau score", m.bureauScore], ["Average bank balance (INR)", m.averageBankBalanceInr], ["GST turnover, 12 months (INR)", m.gstTurnover12mInr], ["FOIR (%)", m.foirPercent]]],
      ["Lender matches", app.offers.map((o): [string, unknown] => [o.lender.displayName, `${o.status}, ${o.offerType}`])],
    ]));
    add("2_Verified_Analytics_Summary.pdf", pdf("Bank and GST Analytics Summary", [
      warning,
      ["Bank", [["Monthly net income (INR)", m.monthlyNetIncomeInr], ["Average bank balance (INR)", m.averageBankBalanceInr], ["FOIR (%)", m.foirPercent]]],
      ["GST", [["Turnover, 12 months (INR)", m.gstTurnover12mInr], ["Business vintage (months)", m.businessVintageMonths]]],
    ]));
    const asCsv = format === "csv";
    zip.append(asCsv ? csv(m) : JSON.stringify(m, null, 2), { name: `3_Mapped_Borrower_Profile.${asCsv ? "csv" : "json"}` });
    void zip.finalize();
    return new StreamableFile(zip, { type: "application/zip", disposition: `attachment; filename="SND_Docket_${id}.zip"` });
  }

  private async load(id: string) {
    const app = await prisma.loanApplication.findUnique({ where: { id }, include });
    if (!app) throw new NotFoundException("Application not found");
    return app;
  }
}
