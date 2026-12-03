-- CreateEnum
CREATE TYPE "user_role" AS ENUM ('admin', 'manager');

-- CreateEnum
CREATE TYPE "load_status" AS ENUM ('promoted', 'duplicate', 'conflict', 'rejected');

-- CreateTable
CREATE TABLE "categories" (
    "code" TEXT NOT NULL,

    CONSTRAINT "categories_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "subcategories" (
    "code" TEXT NOT NULL,
    "category_code" TEXT NOT NULL,

    CONSTRAINT "subcategories_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "products" (
    "id" SERIAL NOT NULL,
    "source_id" INTEGER NOT NULL,
    "upc_code" VARCHAR(12) NOT NULL,
    "upc_description" TEXT NOT NULL,
    "subcategory_code" TEXT NOT NULL,
    "date_added" TIMESTAMPTZ(6) NOT NULL,
    "updated_date" TIMESTAMPTZ(6) NOT NULL,
    "added_by" TEXT NOT NULL,
    "modified_by" TEXT NOT NULL,

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "username" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "user_role" NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "load_runs" (
    "file_hash" CHAR(64) NOT NULL,
    "file_path" TEXT NOT NULL,
    "loaded_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "counts" JSONB NOT NULL,

    CONSTRAINT "load_runs_pkey" PRIMARY KEY ("file_hash")
);

-- CreateTable
CREATE TABLE "load_records" (
    "file_hash" CHAR(64) NOT NULL,
    "record_number" INTEGER NOT NULL,
    "source_id" TEXT NOT NULL,
    "raw_text" TEXT NOT NULL,
    "normalized_fields" TEXT[],
    "status" "load_status" NOT NULL,
    "reasons" TEXT[],
    "product_id" INTEGER,

    CONSTRAINT "load_records_pkey" PRIMARY KEY ("file_hash","record_number")
);

-- CreateIndex
CREATE UNIQUE INDEX "products_upc_code_key" ON "products"("upc_code");

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- AddForeignKey
ALTER TABLE "subcategories" ADD CONSTRAINT "subcategories_category_code_fkey" FOREIGN KEY ("category_code") REFERENCES "categories"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_subcategory_code_fkey" FOREIGN KEY ("subcategory_code") REFERENCES "subcategories"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "load_records" ADD CONSTRAINT "load_records_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "load_records" ADD CONSTRAINT "load_records_file_hash_fkey" FOREIGN KEY ("file_hash") REFERENCES "load_runs"("file_hash") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "products" ADD CONSTRAINT "products_upc_code_check" CHECK ("upc_code" ~ '^[0-9]{12}$');
