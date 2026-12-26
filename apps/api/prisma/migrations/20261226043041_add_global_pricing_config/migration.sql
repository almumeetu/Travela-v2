-- CreateTable
CREATE TABLE "GlobalPricingConfig" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "commissionType" TEXT NOT NULL DEFAULT 'PERCENT',
    "commissionValue" REAL NOT NULL DEFAULT 10,
    "minPrice" INTEGER,
    "maxPrice" INTEGER,
    "maxDiscountPct" REAL NOT NULL DEFAULT 20,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
