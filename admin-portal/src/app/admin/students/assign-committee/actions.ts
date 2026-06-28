"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";

export async function assignCommitteeAction(formData: {
  serialNumber: string;
  programType: string;
  studentId: string;
  supervisorId: string;
  title: string;
  committeeMembers: Array<{ id: string; type: "SUPERVISOR" }>;
}) {
  try {
    const { serialNumber, programType, studentId, supervisorId, title, committeeMembers } =
      formData;

    // Validate all required fields
    if (!studentId || !supervisorId || !title || !committeeMembers || committeeMembers.length === 0) {
      return { error: "All required fields must be filled, including at least one committee member" };
    }

    // Check if supervisor is one of the committee members
    const supervisorInCommittee = committeeMembers.some((cm) => cm.id === supervisorId);
    if (supervisorInCommittee) {
      return {
        error: "Supervisor cannot be the same as a committee member",
      };
    }

    // Check for duplicate committee members
    const memberIds = committeeMembers.map((cm) => cm.id);
    if (new Set(memberIds).size !== memberIds.length) {
      return { error: "Duplicate committee members are not allowed" };
    }

    // Check if student exists
    const student = await prisma.student.findUnique({
      where: { id: studentId },
    });

    if (!student) {
      return { error: "Student not found" };
    }

    // Check if supervisor exists
    const supervisor = await prisma.supervisor.findUnique({
      where: { id: supervisorId },
    });

    if (!supervisor) {
      return { error: "Supervisor not found" };
    }

    // Validate all committee members exist
    for (const member of committeeMembers) {
      const exists = await prisma.supervisor.findUnique({ where: { id: member.id } });
      if (!exists) {
        return { error: `Supervisor committee member ${member.id} not found` };
      }
    }

    // Assign supervisor to student (if not already assigned)
    const existingSupervisorAssignment = await prisma.studentSupervisor.findUnique({
      where: {
        studentId_supervisorId: {
          studentId,
          supervisorId,
        },
      },
    });

    if (!existingSupervisorAssignment) {
      // Check if student has any primary supervisor
      const hasPrimary = await prisma.studentSupervisor.findFirst({
        where: {
          studentId,
          isPrimary: true,
        },
      });

      await prisma.studentSupervisor.create({
        data: {
          studentId,
          supervisorId,
          isPrimary: !hasPrimary, // Make primary if no primary exists
        },
      });
    } else if (!existingSupervisorAssignment.isPrimary) {
      // If supervisor is assigned but not primary, make them primary
      await prisma.studentSupervisor.updateMany({
        where: {
          studentId,
          isPrimary: true,
        },
        data: {
          isPrimary: false,
        },
      });

      await prisma.studentSupervisor.update({
        where: {
          id: existingSupervisorAssignment.id,
        },
        data: {
          isPrimary: true,
        },
      });
    }

    // Create or update thesis record
    const existingThesis = await prisma.thesis.findUnique({
      where: { studentId },
    });

    if (existingThesis) {
      // Delete existing committee members
      await prisma.committeeMember.deleteMany({
        where: { thesisId: existingThesis.id },
      });

      // Update existing thesis
      await prisma.thesis.update({
        where: { studentId },
        data: {
          title,
          // Also set as assigned by supervisor
          thesisTitleAssignedBySupervisor: title,
          // Create new committee members
          committeeMembers: {
            create: committeeMembers.map((cm) => ({
              memberType: cm.type,
              supervisorId: cm.id,
            })),
          },
        },
      });
    } else {
      // Create new thesis
      await prisma.thesis.create({
        data: {
          studentId,
          title,
          thesisTitleAssignedBySupervisor: title,
          status: "IN_PROGRESS",
          // Create committee members
          committeeMembers: {
            create: committeeMembers.map((cm) => ({
              memberType: cm.type,
              supervisorId: cm.id,
            })),
          },
        },
      });
    }

    revalidatePath("/admin/students");
    revalidatePath(`/admin/students/${studentId}`);

    return { success: true };
  } catch (error) {
    console.error("Error assigning committee:", error);
    return {
      error: error instanceof Error ? error.message : "Failed to assign committee",
    };
  }
}

