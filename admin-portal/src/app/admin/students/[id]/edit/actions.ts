"use server";

import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { extractYearFromRegNo, getOrCreateCohort } from "@/lib/cohort-utils";

export async function updateStudentAction(formData: FormData, studentId: string) {
  const regNo = String(formData.get("regNo") || "").trim();
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const phone = String(formData.get("phone") || "").trim() || null;
  const status = String(formData.get("status") || "ACTIVE");
  const programId = String(formData.get("programId") || "").trim() || null;
  let cohortId = String(formData.get("cohortId") || "").trim() || null;

  if (!regNo || !name || !email) {
    return { error: "Registration number, name, and email are required" };
  }

  try {
    // Get current student to compare
    const currentStudent = await prisma.student.findUnique({
      where: { id: studentId },
    });

    if (!currentStudent) {
      return { error: "Student not found" };
    }

    // Check for existing student with same regNo (excluding current student)
    if (regNo !== currentStudent.regNo) {
      const existingByRegNo = await prisma.student.findUnique({
        where: { regNo },
      });

      if (existingByRegNo) {
        return { error: `A student with registration number "${regNo}" already exists` };
      }
    }

    // Check for existing student with same email (excluding current student)
    if (email !== currentStudent.email) {
      const existingByEmail = await prisma.student.findUnique({
        where: { email },
      });

      if (existingByEmail) {
        return { error: `A student with email "${email}" already exists` };
      }
    }

    // If program is provided and cohort is not manually selected, auto-create cohort
    if (programId && !cohortId) {
      const year = extractYearFromRegNo(regNo);
      if (year) {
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
    }

    await prisma.student.update({
      where: { id: studentId },
      data: {
        regNo,
        name,
        email,
        phone,
        status,
        programId,
        cohortId,
      },
    });

    redirect(`/admin/students/${studentId}`);
  } catch (error: any) {
    console.error("Error updating student:", error);
    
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
    
    return { error: error.message || "Failed to update student. Please try again." };
  }
}

