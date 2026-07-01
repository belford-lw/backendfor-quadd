/*
  Warnings:

  - You are about to drop the column `occupiedBy` on the `Table` table. All the data in the column will be lost.
  - Added the required column `capacity` to the `Table` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Table` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "TableStatus" AS ENUM ('AVAILABLE', 'OCCUPIED', 'RESERVED', 'DISABLED');

-- DropForeignKey
ALTER TABLE "Table" DROP CONSTRAINT "Table_occupiedBy_fkey";

-- AlterTable
ALTER TABLE "Table" DROP COLUMN "occupiedBy",
ADD COLUMN     "capacity" INTEGER NOT NULL,
ADD COLUMN     "occupiedAt" TIMESTAMP(3),
ADD COLUMN     "occupiedById" TEXT,
ADD COLUMN     "status" "TableStatus" NOT NULL DEFAULT 'AVAILABLE',
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- CreateIndex
CREATE INDEX "Table_status_idx" ON "Table"("status");

-- AddForeignKey
ALTER TABLE "Table" ADD CONSTRAINT "Table_occupiedById_fkey" FOREIGN KEY ("occupiedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
