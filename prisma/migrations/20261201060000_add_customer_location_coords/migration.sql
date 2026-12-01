-- AlterTable: store optional real customer delivery coordinates for courier map & navigation
ALTER TABLE "Address"
ADD COLUMN "lat" DOUBLE PRECISION,
ADD COLUMN "lng" DOUBLE PRECISION;

ALTER TABLE "Delivery"
ADD COLUMN "customerLat" DOUBLE PRECISION,
ADD COLUMN "customerLng" DOUBLE PRECISION;
