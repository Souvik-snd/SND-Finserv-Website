-- AlterTable
ALTER TABLE "ApplicationLenderOffer" ADD COLUMN     "commissionPct" DECIMAL(5,2),
ADD COLUMN     "payoutPaidAt" TIMESTAMP(3),
ADD COLUMN     "sanctionedAmount" DECIMAL(14,2);
