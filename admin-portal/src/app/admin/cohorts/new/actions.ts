"use server";

import prisma from "@/lib/prisma";

export async function createCohortAction(formData: FormData) {
  const programId = String(formData.get("programId") || "").trim();
  const startDate = String(formData.get("startDate") || "");
  const season = String(formData.get("season") || "").trim();
  const endDate = String(formData.get("endDate") || "").trim() || null;

  if (!programId || !startDate || !season) {
    return { error: "Program, Start Date, and Season are required" };
  }

  // Auto-generate label from year and season
  const date = new Date(startDate);
  const year = date.getFullYear();
  const yearShort = year.toString().slice(-2); // Get last 2 digits (e.g., 2024 -> 24)
  const label = `${season} ${yearShort}`; // e.g., "Spring 24" or "Fall 24"

  try {
    // Check for existing cohort with same label and program
    const existing = await prisma.cohort.findFirst({
      where: {
        programId,
        label,
      },
    });

    if (existing) {
      const program = await prisma.program.findUnique({
        where: { id: programId },
      });
      return {
        error: `A cohort with label "${label}" already exists for program "${program?.name || "this program"}"`,
      };
    }

    await prisma.cohort.create({
      data: {
        label,
        season,
        programId,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
      },
    });

    return { success: true };
  } catch (error: any) {
    console.error("Error creating cohort:", error);
    
    // Handle Prisma unique constraint errors as fallback
    if (error.code === "P2002") {
      const target = error.meta?.target;
      if (Array.isArray(target) && target.includes("programId") && target.includes("label")) {
        return {
          error: `A cohort with this label already exists for the selected program. Please choose a different label.`,
        };
      }
    }
    
    return { error: error.message || "Failed to create cohort. Please try again." };
  }
}

