-- Rename coordinator approval columns to admin approval columns in Thesis table
PRAGMA foreign_keys=OFF;

-- Rename synopsis title coordinator columns to admin columns
ALTER TABLE "Thesis" RENAME COLUMN "synopsisTitleCoordinatorApproved" TO "synopsisTitleAdminApproved";
ALTER TABLE "Thesis" RENAME COLUMN "synopsisTitleCoordinatorApprovedAt" TO "synopsisTitleAdminApprovedAt";
ALTER TABLE "Thesis" RENAME COLUMN "synopsisTitleCoordinatorApprovedBy" TO "synopsisTitleAdminApprovedBy";

-- Rename thesis title coordinator columns to admin columns
ALTER TABLE "Thesis" RENAME COLUMN "thesisTitleCoordinatorApproved" TO "thesisTitleAdminApproved";
ALTER TABLE "Thesis" RENAME COLUMN "thesisTitleCoordinatorApprovedAt" TO "thesisTitleAdminApprovedAt";
ALTER TABLE "Thesis" RENAME COLUMN "thesisTitleCoordinatorApprovedBy" TO "thesisTitleAdminApprovedBy";

-- Remove coordinatorId from CommitteeMember table
-- First, delete any committee members that reference coordinators
DELETE FROM "CommitteeMember" WHERE "coordinatorId" IS NOT NULL;

-- Drop the unique constraint on coordinatorId
DROP INDEX IF EXISTS "CommitteeMember_thesisId_coordinatorId_key";

-- Remove coordinatorId column from CommitteeMember
-- SQLite doesn't support DROP COLUMN directly, so we need to recreate the table
CREATE TABLE "CommitteeMember_new" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "thesisId" TEXT NOT NULL,
    "memberType" TEXT NOT NULL,
    "supervisorId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CommitteeMember_thesisId_fkey" FOREIGN KEY ("thesisId") REFERENCES "Thesis" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "CommitteeMember_supervisorId_fkey" FOREIGN KEY ("supervisorId") REFERENCES "Supervisor" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- Copy data from old table to new table (excluding coordinatorId)
INSERT INTO "CommitteeMember_new" ("id", "thesisId", "memberType", "supervisorId", "createdAt")
SELECT "id", "thesisId", "memberType", "supervisorId", "createdAt"
FROM "CommitteeMember"
WHERE "supervisorId" IS NOT NULL;

-- Drop old table and rename new table
DROP TABLE "CommitteeMember";
ALTER TABLE "CommitteeMember_new" RENAME TO "CommitteeMember";

-- Recreate unique constraint
CREATE UNIQUE INDEX "CommitteeMember_thesisId_supervisorId_key" ON "CommitteeMember"("thesisId", "supervisorId");

-- Drop the Coordinator table
DROP TABLE IF EXISTS "Coordinator";

PRAGMA foreign_keys=ON;




