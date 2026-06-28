"use server";

import prisma from "@/lib/prisma";
import { extractYearFromRegNo, getOrCreateCohort } from "@/lib/cohort-utils";

export async function createStudentAction(formData: FormData) {
  const regNo = String(formData.get("regNo") || "").trim();
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const phone = String(formData.get("phone") || "").trim() || null;
  const programName = String(formData.get("programName") || "").trim();

  if (!regNo || !name || !email) {
    return { error: "Registration number, name, and email are required" };
  }

  // Extract year from regNo
  const year = extractYearFromRegNo(regNo);
  if (!year) {
    return { error: "Invalid registration number format. Must start with 2 digits (e.g., '21 arid 762')" };
  }

  try {
    // Check for existing student BEFORE creating
    const existingByRegNo = await prisma.student.findUnique({
      where: { regNo },
    });

    if (existingByRegNo) {
      return { error: `A student with registration number "${regNo}" already exists` };
    }

    const existingByEmail = await prisma.student.findUnique({
      where: { email },
    });

    if (existingByEmail) {
      return { error: `A student with email "${email}" already exists` };
    }

    // Find or create program
    let programId: string | null = null;
    if (programName) {
      let program = await prisma.program.findFirst({
        where: {
          name: {
            contains: programName,
          },
        },
      });

      if (!program) {
        // Create program if it doesn't exist
        program = await prisma.program.create({
          data: {
            name: programName,
            degreeLevel: "MS",
            durationMonths: 24, // Default duration
          },
        });
      }
      programId = program.id;
    }

    // Get or create cohort
    let cohortId: string | null = null;
    if (programId) {
      try {
        const program = await prisma.program.findUnique({
          where: { id: programId },
        });
        if (program) {
          const cohort = await getOrCreateCohort(year, programId, program.name);
          cohortId = cohort.id;
        }
      } catch (error) {
        console.error("Error creating cohort:", error);
        // Continue without cohort if there's an error
      }
    }

    await prisma.student.create({
      data: {
        regNo,
        name,
        email,
        phone,
        programId,
        cohortId,
        status: "ACTIVE",
      },
    });

    return { success: true };
  } catch (error: any) {
    console.error("Error creating student:", error);
    
    // Handle Prisma unique constraint errors as fallback
    if (error.code === "P2002") {
      const target = error.meta?.target;
      if (Array.isArray(target)) {
        if (target.includes("regNo")) {
          return { error: `A student with registration number "${regNo}" already exists` };
        }
        if (target.includes("email")) {
          return { error: `A student with email "${email}" already exists` };
        }
      }
      return { error: "A student with this information already exists. Please check registration number and email." };
    }
    
    return { error: error.message || "Failed to create student. Please try again." };
  }
}

