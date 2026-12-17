-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('admin', 'member');

-- CreateEnum
CREATE TYPE "DecaStatus" AS ENUM ('draft', 'issued', 'in_transit', 'completed');

-- CreateTable
CREATE TABLE "companies" (
    "id" UUID NOT NULL,
    "nif" TEXT NOT NULL,
    "legal_name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "has_transport_authorization" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "companies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "company_id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'member',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "decas" (
    "id" UUID NOT NULL,
    "status" "DecaStatus" NOT NULL DEFAULT 'draft',
    "shipper_nif" TEXT NOT NULL,
    "shipper_name" TEXT NOT NULL,
    "shipper_address" TEXT NOT NULL,
    "carrier_nif" TEXT NOT NULL,
    "carrier_name" TEXT NOT NULL,
    "transport_date" DATE,
    "tractor_plate" TEXT,
    "trailer_plate" TEXT,
    "special_authorization" TEXT,
    "remarks" TEXT,
    "created_by_company_id" UUID NOT NULL,
    "shipper_data_by_company_id" UUID,
    "carrier_data_by_company_id" UUID,
    "current_version" INTEGER NOT NULL DEFAULT 0,
    "public_token" TEXT,
    "issued_at" TIMESTAMPTZ,
    "completed_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "decas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shipments" (
    "id" UUID NOT NULL,
    "deca_id" UUID NOT NULL,
    "position" INTEGER NOT NULL,
    "origin" TEXT NOT NULL,
    "destination" TEXT NOT NULL,
    "goods_nature" TEXT NOT NULL,
    "weight_kg" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "shipments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "deca_versions" (
    "id" UUID NOT NULL,
    "deca_id" UUID NOT NULL,
    "version" INTEGER NOT NULL,
    "reason" TEXT,
    "changed_by_user_id" UUID NOT NULL,
    "changed_by_company_id" UUID NOT NULL,
    "snapshot" JSONB NOT NULL,
    "pdf_s3_key" TEXT,
    "pdf_sha256" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "deca_versions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "companies_nif_key" ON "companies"("nif");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "decas_public_token_key" ON "decas"("public_token");

-- CreateIndex
CREATE INDEX "decas_shipper_nif_idx" ON "decas"("shipper_nif");

-- CreateIndex
CREATE INDEX "decas_carrier_nif_idx" ON "decas"("carrier_nif");

-- CreateIndex
CREATE UNIQUE INDEX "shipments_deca_id_position_key" ON "shipments"("deca_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "deca_versions_deca_id_version_key" ON "deca_versions"("deca_id", "version");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "decas" ADD CONSTRAINT "decas_created_by_company_id_fkey" FOREIGN KEY ("created_by_company_id") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "decas" ADD CONSTRAINT "decas_shipper_data_by_company_id_fkey" FOREIGN KEY ("shipper_data_by_company_id") REFERENCES "companies"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "decas" ADD CONSTRAINT "decas_carrier_data_by_company_id_fkey" FOREIGN KEY ("carrier_data_by_company_id") REFERENCES "companies"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shipments" ADD CONSTRAINT "shipments_deca_id_fkey" FOREIGN KEY ("deca_id") REFERENCES "decas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "deca_versions" ADD CONSTRAINT "deca_versions_deca_id_fkey" FOREIGN KEY ("deca_id") REFERENCES "decas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "deca_versions" ADD CONSTRAINT "deca_versions_changed_by_user_id_fkey" FOREIGN KEY ("changed_by_user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "deca_versions" ADD CONSTRAINT "deca_versions_changed_by_company_id_fkey" FOREIGN KEY ("changed_by_company_id") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
