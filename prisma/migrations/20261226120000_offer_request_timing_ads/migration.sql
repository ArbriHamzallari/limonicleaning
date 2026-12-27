-- Offer request (Dec 2026): how soon the cleaning is needed, the ad name and the Meta click id.
-- Additive and nullable; existing rows are unchanged.
ALTER TABLE "service_requests" ADD COLUMN "utmContent" TEXT;
ALTER TABLE "service_requests" ADD COLUMN "fbclid" TEXT;
ALTER TABLE "service_requests" ADD COLUMN "timing" TEXT;
