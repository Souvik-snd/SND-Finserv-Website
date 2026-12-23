-- CreateEnum
CREATE TYPE "Role" AS ENUM ('BORROWER', 'DSA', 'OPS', 'SUPER_ADMIN');

-- CreateEnum
CREATE TYPE "ProductCode" AS ENUM ('PL', 'UBL', 'LAP');

-- CreateEnum
CREATE TYPE "ApplicationStatus" AS ENUM ('DRAFT', 'LINK_SENT', 'CONSENTED', 'ENRICHED', 'MATCHED', 'SELECTED', 'SUBMITTED', 'DISBURSED', 'REJECTED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "ConsentPurpose" AS ENUM ('BUREAU_SOFT_PULL', 'ACCOUNT_AGGREGATOR', 'GST', 'ITR', 'KYC', 'LENDER_SHARING', 'COMMUNICATION');

-- CreateEnum
CREATE TYPE "IntegrationMode" AS ENUM ('DIRECT_API', 'PORTAL_RPA', 'MANUAL_SFTP');

-- CreateEnum
CREATE TYPE "OfferType" AS ENUM ('FIRM_API_OFFER', 'INDICATIVE_BRE_MATCH');

-- CreateEnum
CREATE TYPE "OfferStatus" AS ENUM ('QUEUED', 'IN_PROGRESS', 'OFFER_GENERATED', 'REJECTED', 'FAILED', 'SELECTED_BY_USER', 'EXPIRED');

-- CreateEnum
CREATE TYPE "DocketStatus" AS ENUM ('PENDING', 'GENERATED', 'DELIVERED', 'FAILED');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'BORROWER',
    "mobile" VARCHAR(15) NOT NULL,
    "email" TEXT,
    "fullName" TEXT NOT NULL,
    "passwordHash" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BorrowerProfile" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "panHash" TEXT,
    "panEncrypted" TEXT,
    "dateOfBirth" DATE,
    "pincode" VARCHAR(6),
    "cibilScore" INTEGER,
    "monthlyNetIncome" DECIMAL(14,2),
    "avgBankBalance" DECIMAL(14,2),
    "gstin" VARCHAR(15),
    "gstTurnover12m" DECIMAL(16,2),
    "businessVintage" INTEGER,
    "foir" DECIMAL(5,4),
    "canonical" JSONB NOT NULL DEFAULT '{}',
    "schemaVersion" INTEGER NOT NULL DEFAULT 1,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BorrowerProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LoanApplication" (
    "id" UUID NOT NULL,
    "profileId" UUID NOT NULL,
    "dsaId" UUID,
    "product" "ProductCode" NOT NULL,
    "requestedAmount" DECIMAL(14,2) NOT NULL,
    "tenureMonths" INTEGER,
    "propertyValue" DECIMAL(16,2),
    "status" "ApplicationStatus" NOT NULL DEFAULT 'DRAFT',
    "linkTokenHash" TEXT,
    "linkExpiresAt" TIMESTAMP(3),
    "snapshot" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LoanApplication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConsentLog" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "applicationId" UUID NOT NULL,
    "purpose" "ConsentPurpose" NOT NULL,
    "consentVersion" TEXT NOT NULL,
    "consentHash" TEXT NOT NULL,
    "ipAddress" INET NOT NULL,
    "deviceId" TEXT NOT NULL,
    "userAgent" TEXT,
    "otpReference" TEXT NOT NULL,
    "otpVerifiedAt" TIMESTAMP(3) NOT NULL,
    "grantedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),

    CONSTRAINT "ConsentLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteSettings" (
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteSettings_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "LoanProductConfig" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "code" "ProductCode" NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "minAmount" DECIMAL(14,2) NOT NULL,
    "maxAmount" DECIMAL(14,2) NOT NULL,
    "features" JSONB NOT NULL DEFAULT '[]',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LoanProductConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HeroBanner" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "imageUrl" TEXT NOT NULL,
    "ctaLabel" TEXT,
    "ctaHref" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "HeroBanner_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FaqItem" (
    "id" UUID NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'general',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "FaqItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lender" (
    "id" UUID NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "displayName" TEXT NOT NULL,
    "logoUrl" TEXT,
    "integrationMode" "IntegrationMode" NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Lender_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LenderPincode" (
    "lenderId" UUID NOT NULL,
    "product" "ProductCode" NOT NULL,
    "pincode" VARCHAR(6) NOT NULL,
    "tier" VARCHAR(10),

    CONSTRAINT "LenderPincode_pkey" PRIMARY KEY ("lenderId","product","pincode")
);

-- CreateTable
CREATE TABLE "LenderCreditPolicy" (
    "id" UUID NOT NULL,
    "lenderId" UUID NOT NULL,
    "product" "ProductCode" NOT NULL,
    "version" INTEGER NOT NULL,
    "rules" JSONB NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "effectiveFrom" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LenderCreditPolicy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApplicationLenderOffer" (
    "id" UUID NOT NULL,
    "applicationId" UUID NOT NULL,
    "lenderId" UUID NOT NULL,
    "offerType" "OfferType" NOT NULL,
    "status" "OfferStatus" NOT NULL DEFAULT 'QUEUED',
    "lenderLeadRef" TEXT,
    "policyVersion" INTEGER,
    "maxAmount" DECIMAL(14,2),
    "roiPct" DECIMAL(5,2),
    "processingFeePct" DECIMAL(5,2),
    "tenureMonths" INTEGER[],
    "emiStartingAt" DECIMAL(14,2),
    "nextActionUrl" TEXT,
    "requestPayload" JSONB,
    "responsePayload" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ApplicationLenderOffer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DigitalDocket" (
    "id" UUID NOT NULL,
    "applicationId" UUID NOT NULL,
    "lenderId" UUID NOT NULL,
    "camPdfKey" TEXT,
    "analyticsKey" TEXT,
    "mappedDataKey" TEXT,
    "checksums" JSONB,
    "status" "DocketStatus" NOT NULL DEFAULT 'PENDING',
    "deliveredAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DigitalDocket_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_mobile_key" ON "User"("mobile");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "BorrowerProfile_userId_key" ON "BorrowerProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "BorrowerProfile_panHash_key" ON "BorrowerProfile"("panHash");

-- CreateIndex
CREATE INDEX "BorrowerProfile_pincode_idx" ON "BorrowerProfile"("pincode");

-- CreateIndex
CREATE INDEX "BorrowerProfile_cibilScore_idx" ON "BorrowerProfile"("cibilScore");

-- CreateIndex
CREATE INDEX "BorrowerProfile_gstin_idx" ON "BorrowerProfile"("gstin");

-- CreateIndex
CREATE UNIQUE INDEX "LoanApplication_linkTokenHash_key" ON "LoanApplication"("linkTokenHash");

-- CreateIndex
CREATE INDEX "LoanApplication_status_product_idx" ON "LoanApplication"("status", "product");

-- CreateIndex
CREATE INDEX "LoanApplication_dsaId_idx" ON "LoanApplication"("dsaId");

-- CreateIndex
CREATE INDEX "ConsentLog_applicationId_purpose_idx" ON "ConsentLog"("applicationId", "purpose");

-- CreateIndex
CREATE UNIQUE INDEX "LoanProductConfig_slug_key" ON "LoanProductConfig"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Lender_code_key" ON "Lender"("code");

-- CreateIndex
CREATE INDEX "LenderPincode_pincode_product_idx" ON "LenderPincode"("pincode", "product");

-- CreateIndex
CREATE UNIQUE INDEX "LenderCreditPolicy_lenderId_product_version_key" ON "LenderCreditPolicy"("lenderId", "product", "version");

-- CreateIndex
CREATE INDEX "ApplicationLenderOffer_lenderId_status_idx" ON "ApplicationLenderOffer"("lenderId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "ApplicationLenderOffer_applicationId_lenderId_key" ON "ApplicationLenderOffer"("applicationId", "lenderId");

-- CreateIndex
CREATE INDEX "DigitalDocket_applicationId_lenderId_idx" ON "DigitalDocket"("applicationId", "lenderId");

-- AddForeignKey
ALTER TABLE "BorrowerProfile" ADD CONSTRAINT "BorrowerProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LoanApplication" ADD CONSTRAINT "LoanApplication_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "BorrowerProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LoanApplication" ADD CONSTRAINT "LoanApplication_dsaId_fkey" FOREIGN KEY ("dsaId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsentLog" ADD CONSTRAINT "ConsentLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsentLog" ADD CONSTRAINT "ConsentLog_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "LoanApplication"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LenderPincode" ADD CONSTRAINT "LenderPincode_lenderId_fkey" FOREIGN KEY ("lenderId") REFERENCES "Lender"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LenderCreditPolicy" ADD CONSTRAINT "LenderCreditPolicy_lenderId_fkey" FOREIGN KEY ("lenderId") REFERENCES "Lender"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicationLenderOffer" ADD CONSTRAINT "ApplicationLenderOffer_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "LoanApplication"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicationLenderOffer" ADD CONSTRAINT "ApplicationLenderOffer_lenderId_fkey" FOREIGN KEY ("lenderId") REFERENCES "Lender"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DigitalDocket" ADD CONSTRAINT "DigitalDocket_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "LoanApplication"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DigitalDocket" ADD CONSTRAINT "DigitalDocket_lenderId_fkey" FOREIGN KEY ("lenderId") REFERENCES "Lender"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
