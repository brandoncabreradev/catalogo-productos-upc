-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'MANAGER');

-- CreateEnum
CREATE TYPE "ImportStatus" AS ENUM ('IMPORTED', 'DUPLICATE', 'PENDING');

-- CreateTable
CREATE TABLE "Category" (
    "code" TEXT NOT NULL,
    "name" TEXT,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "SubCategory" (
    "code" TEXT NOT NULL,
    "categoryCode" TEXT NOT NULL,

    CONSTRAINT "SubCategory_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "Product" (
    "id" SERIAL NOT NULL,
    "upcCode" VARCHAR(12) NOT NULL,
    "upcDescription" TEXT NOT NULL,
    "subCategoryCode" TEXT NOT NULL,
    "dateAdded" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedDate" TIMESTAMPTZ(3) NOT NULL,
    "addedBy" TEXT NOT NULL,
    "modifiedBy" TEXT NOT NULL,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ImportRow" (
    "id" SERIAL NOT NULL,
    "sourceHash" TEXT NOT NULL,
    "rowNumber" INTEGER NOT NULL,
    "sourceLine" INTEGER NOT NULL,
    "rawData" TEXT NOT NULL,
    "status" "ImportStatus" NOT NULL,
    "reason" TEXT,
    "productId" INTEGER,

    CONSTRAINT "ImportRow_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SubCategory_categoryCode_idx" ON "SubCategory"("categoryCode");

-- CreateIndex
CREATE UNIQUE INDEX "Product_upcCode_key" ON "Product"("upcCode");

-- CreateIndex
CREATE INDEX "Product_subCategoryCode_idx" ON "Product"("subCategoryCode");

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- CreateIndex
CREATE INDEX "ImportRow_productId_idx" ON "ImportRow"("productId");

-- CreateIndex
CREATE UNIQUE INDEX "ImportRow_sourceHash_rowNumber_key" ON "ImportRow"("sourceHash", "rowNumber");

-- AddForeignKey
ALTER TABLE "SubCategory" ADD CONSTRAINT "SubCategory_categoryCode_fkey" FOREIGN KEY ("categoryCode") REFERENCES "Category"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_subCategoryCode_fkey" FOREIGN KEY ("subCategoryCode") REFERENCES "SubCategory"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ImportRow" ADD CONSTRAINT "ImportRow_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;
-- Enforce catalog invariants in PostgreSQL as well as the importer.
ALTER TABLE "Product" ADD CONSTRAINT "Product_upcCode_format" CHECK ("upcCode" ~ '^[0-9]{12}$');
ALTER TABLE "Product" ADD CONSTRAINT "Product_audit_date_order" CHECK ("updatedDate" >= "dateAdded");
