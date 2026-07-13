/*
  Warnings:

  - A unique constraint covering the columns `[business_rut]` on the table `businesses` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[rut]` on the table `users` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `business_rut` to the `businesses` table without a default value. This is not possible if the table is not empty.
  - Added the required column `category` to the `businesses` table without a default value. This is not possible if the table is not empty.
  - Added the required column `birth_date` to the `users` table without a default value. This is not possible if the table is not empty.
  - Added the required column `rut` to the `users` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "businesses" ADD COLUMN     "business_rut" TEXT NOT NULL,
ADD COLUMN     "category" TEXT NOT NULL,
ADD COLUMN     "is_verified" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "address" TEXT,
ADD COLUMN     "birth_date" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "rut" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "businesses_business_rut_key" ON "businesses"("business_rut");

-- CreateIndex
CREATE UNIQUE INDEX "users_rut_key" ON "users"("rut");
