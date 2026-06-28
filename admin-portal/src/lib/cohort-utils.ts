import prisma from "@/lib/prisma";

/**
 * Extract year from registration number
 * Format: "21 arid 762" -> "21" -> "Fall 21"
 */
export function extractYearFromRegNo(regNo: string): string | null {
  // Extract first 2 digits from regNo
  const match = regNo.match(/^(\d{2})/);
  if (match) {
    return match[1]; // Returns "20", "21", "22", etc.
  }
  return null;
}

/**
 * Get or create cohort based on year and program
 * Format: "Fall 21" for year 21
 */
export async function getOrCreateCohort(
  year: string,
  programId: string,
  programName: string
) {
  const cohortLabel = `Fall ${year}`;
  
  // Check if cohort exists
  let cohort = await prisma.cohort.findFirst({
    where: {
      programId,
      label: cohortLabel,
    },
  });

  if (!cohort) {
    // Create cohort with start date based on year
    const fullYear = `20${year}`; // "21" -> "2021"
    const startDate = new Date(parseInt(fullYear), 8, 1); // September 1st (Fall semester)
    
    cohort = await prisma.cohort.create({
      data: {
        label: cohortLabel,
        programId,
        startDate,
      },
    });
  }

  return cohort;
}

