-- CreateEnum
CREATE TYPE "GuidanceBookingStatus" AS ENUM ('SLOTS_SENT', 'TIME_SET', 'CONFIRMED', 'CHANGE_ASKED', 'DONE', 'CANCELLED');

-- CreateTable
CREATE TABLE "GuidanceBooking" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "status" "GuidanceBookingStatus" NOT NULL,
    "proposedSlots" JSONB NOT NULL DEFAULT '[]',
    "scheduledAt" TIMESTAMP(3),
    "durationMin" INTEGER NOT NULL DEFAULT 30,
    "zoomUrl" TEXT,
    "studentNote" TEXT,
    "adminNote" TEXT,
    "confirmedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GuidanceBooking_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "GuidanceBooking_orderId_key" ON "GuidanceBooking"("orderId");
CREATE INDEX "GuidanceBooking_userId_idx" ON "GuidanceBooking"("userId");
CREATE INDEX "GuidanceBooking_status_idx" ON "GuidanceBooking"("status");
