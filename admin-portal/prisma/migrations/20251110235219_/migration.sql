-- CreateTable
CREATE TABLE "Document" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "thesisId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "filePath" TEXT NOT NULL,
    "fileType" TEXT NOT NULL,
    "uploadedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "verifiedAt" DATETIME,
    "verifiedBy" TEXT,
    "notes" TEXT,
    CONSTRAINT "Document_thesisId_fkey" FOREIGN KEY ("thesisId") REFERENCES "Thesis" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Thesis" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "studentId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "area" TEXT,
    "status" TEXT NOT NULL DEFAULT 'IN_PROGRESS',
    "synopsisFile" TEXT,
    "synopsisVerified" BOOLEAN NOT NULL DEFAULT false,
    "synopsisVerifiedAt" DATETIME,
    "synopsisVerifiedBy" TEXT,
    "thesisFile" TEXT,
    "thesisVerified" BOOLEAN NOT NULL DEFAULT false,
    "thesisVerifiedAt" DATETIME,
    "thesisVerifiedBy" TEXT,
    "approvedBySupervisorAt" DATETIME,
    "approvedByAdminAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Thesis_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Thesis" ("approvedByAdminAt", "approvedBySupervisorAt", "area", "createdAt", "id", "status", "studentId", "title", "updatedAt") SELECT "approvedByAdminAt", "approvedBySupervisorAt", "area", "createdAt", "id", "status", "studentId", "title", "updatedAt" FROM "Thesis";
DROP TABLE "Thesis";
ALTER TABLE "new_Thesis" RENAME TO "Thesis";
CREATE UNIQUE INDEX "Thesis_studentId_key" ON "Thesis"("studentId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
