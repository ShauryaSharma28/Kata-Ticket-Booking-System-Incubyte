-- CreateEnum
CREATE TYPE "Category" AS ENUM ('concert', 'conference', 'sports', 'theatre');

-- CreateTable
CREATE TABLE "Event" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "venue" TEXT NOT NULL,
    "category" "Category" NOT NULL,
    "dateTime" TIMESTAMP(3) NOT NULL,
    "ticketPrice" DECIMAL(10,2) NOT NULL,
    "seatsAvailable" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Event_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Event_code_key" ON "Event"("code");

-- CreateIndex
CREATE INDEX "Event_dateTime_idx" ON "Event"("dateTime");

-- CreateIndex
CREATE INDEX "Event_category_idx" ON "Event"("category");

-- Business rules the database itself guarantees, even if application code has a bug.
ALTER TABLE "Event" ADD CONSTRAINT "Event_seatsAvailable_non_negative" CHECK ("seatsAvailable" >= 0);
ALTER TABLE "Event" ADD CONSTRAINT "Event_ticketPrice_non_negative" CHECK ("ticketPrice" >= 0);
