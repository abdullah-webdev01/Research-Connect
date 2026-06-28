"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { autoUpdateThesisStage, updateThesisStage } from "@/lib/stage-utils";
import { Stage } from "@/generated/prisma";

// Student proposes synopsis title
export async function proposeSynopsisTitle(studentId: string, title: string) {
  try {
    const thesis = await prisma.thesis.findUnique({
      where: { studentId },
    });

    if (!thesis) {
      return { error: "Thesis record not found. Please create thesis first." };
    }

    await prisma.thesis.update({
      where: { studentId },
      data: {
        proposedSynopsisTitle: title,
        synopsisTitleSupervisorApproved: false,
        synopsisTitleAdminApproved: false,
      },
    });

    revalidatePath(`/admin/students/${studentId}`);
    revalidatePath(`/admin/titles/supervisor/synopsis`);
    return { success: true };
  } catch (error) {
    console.error("Propose synopsis title error:", error);
    return { error: "Failed to propose synopsis title" };
  }
}

// Student proposes thesis title
export async function proposeThesisTitle(studentId: string, title: string) {
  try {
    const thesis = await prisma.thesis.findUnique({
      where: { studentId },
    });

    if (!thesis) {
      return { error: "Thesis record not found. Please create thesis first." };
    }

    await prisma.thesis.update({
      where: { studentId },
      data: {
        proposedThesisTitle: title,
        thesisTitleSupervisorApproved: false,
        thesisTitleAdminApproved: false,
      },
    });

    revalidatePath(`/admin/students/${studentId}`);
    revalidatePath(`/admin/titles/supervisor/thesis`);
    return { success: true };
  } catch (error) {
    console.error("Propose thesis title error:", error);
    return { error: "Failed to propose thesis title" };
  }
}

// Supervisor assigns synopsis title to student
export async function assignSynopsisTitleBySupervisor(
  studentId: string,
  title: string,
  supervisorId: string
) {
  try {
    const thesis = await prisma.thesis.findUnique({
      where: { studentId },
    });

    if (!thesis) {
      return { error: "Thesis record not found" };
    }

    await prisma.thesis.update({
      where: { studentId },
      data: {
        synopsisTitleAssignedBySupervisor: title,
        proposedSynopsisTitle: null, // Clear student proposal if supervisor assigns
        synopsisTitleSupervisorApproved: false,
        synopsisTitleAdminApproved: false,
      },
    });

    revalidatePath(`/admin/students/${studentId}`);
    revalidatePath(`/admin/titles/supervisor/synopsis`);
    return { success: true };
  } catch (error) {
    console.error("Assign synopsis title error:", error);
    return { error: "Failed to assign synopsis title" };
  }
}

// Supervisor assigns thesis title to student
export async function assignThesisTitleBySupervisor(
  studentId: string,
  title: string,
  supervisorId: string
) {
  try {
    const thesis = await prisma.thesis.findUnique({
      where: { studentId },
    });

    if (!thesis) {
      return { error: "Thesis record not found" };
    }

    await prisma.thesis.update({
      where: { studentId },
      data: {
        thesisTitleAssignedBySupervisor: title,
        proposedThesisTitle: null, // Clear student proposal if supervisor assigns
        thesisTitleSupervisorApproved: false,
        thesisTitleAdminApproved: false,
      },
    });

    revalidatePath(`/admin/students/${studentId}`);
    revalidatePath(`/admin/titles/supervisor/thesis`);
    return { success: true };
  } catch (error) {
    console.error("Assign thesis title error:", error);
    return { error: "Failed to assign thesis title" };
  }
}

// Supervisor approves synopsis title
export async function approveSynopsisTitleBySupervisor(
  studentId: string,
  supervisorId: string
) {
  try {
    const thesis = await prisma.thesis.findUnique({
      where: { studentId },
    });

    if (!thesis) {
      return { error: "Thesis record not found" };
    }

    const titleToApprove =
      thesis.synopsisTitleAssignedBySupervisor || thesis.proposedSynopsisTitle;

    if (!titleToApprove) {
      return { error: "No synopsis title to approve" };
    }

    const updatedThesis = await prisma.thesis.update({
      where: { studentId },
      data: {
        synopsisTitleSupervisorApproved: true,
        synopsisTitleSupervisorApprovedAt: new Date(),
        synopsisTitleSupervisorApprovedBy: supervisorId,
        // Set the approved title as the main title
        title: titleToApprove,
      },
    });

    // Auto-update stage if synopsis is already submitted
    await autoUpdateThesisStage(updatedThesis.id, supervisorId, "SUPERVISOR");

    revalidatePath(`/admin/students/${studentId}`);
    revalidatePath(`/admin/titles/supervisor/synopsis`);
    revalidatePath(`/admin/titles/admin/synopsis`);
    return { success: true };
  } catch (error) {
    console.error("Approve synopsis title error:", error);
    return { error: "Failed to approve synopsis title" };
  }
}

// Supervisor approves thesis title
export async function approveThesisTitleBySupervisor(
  studentId: string,
  supervisorId: string
) {
  try {
    const thesis = await prisma.thesis.findUnique({
      where: { studentId },
    });

    if (!thesis) {
      return { error: "Thesis record not found" };
    }

    const titleToApprove =
      thesis.thesisTitleAssignedBySupervisor || thesis.proposedThesisTitle;

    if (!titleToApprove) {
      return { error: "No thesis title to approve" };
    }

    await prisma.thesis.update({
      where: { studentId },
      data: {
        thesisTitleSupervisorApproved: true,
        thesisTitleSupervisorApprovedAt: new Date(),
        thesisTitleSupervisorApprovedBy: supervisorId,
      },
    });

    revalidatePath(`/admin/students/${studentId}`);
    revalidatePath(`/admin/titles/supervisor/thesis`);
    revalidatePath(`/admin/titles/admin/thesis`);
    return { success: true };
  } catch (error) {
    console.error("Approve thesis title error:", error);
    return { error: "Failed to approve thesis title" };
  }
}

// Admin approves synopsis title (final approval)
export async function approveSynopsisTitleByAdmin(
  studentId: string,
  adminId: string
) {
  try {
    const thesis = await prisma.thesis.findUnique({
      where: { studentId },
    });

    if (!thesis) {
      return { error: "Thesis record not found" };
    }

    if (!thesis.synopsisTitleSupervisorApproved) {
      return { error: "Synopsis title must be approved by supervisor first" };
    }

    const updatedThesis = await prisma.thesis.update({
      where: { studentId },
      data: {
        synopsisTitleAdminApproved: true,
        synopsisTitleAdminApprovedAt: new Date(),
        synopsisTitleAdminApprovedBy: adminId,
      },
    });

    // Update stage to TOPIC_APPROVED when admin approves title
    await updateThesisStage(
      updatedThesis.id,
      Stage.TOPIC_APPROVED,
      adminId,
      "ADMIN",
      "Synopsis title approved by admin"
    );

    revalidatePath(`/admin/students/${studentId}`);
    revalidatePath(`/admin/titles/admin/synopsis`);
    return { success: true };
  } catch (error) {
    console.error("Approve synopsis title by admin error:", error);
    return { error: "Failed to approve synopsis title" };
  }
}

// Admin approves thesis title (final approval)
export async function approveThesisTitleByAdmin(
  studentId: string,
  adminId: string
) {
  try {
    const thesis = await prisma.thesis.findUnique({
      where: { studentId },
    });

    if (!thesis) {
      return { error: "Thesis record not found" };
    }

    if (!thesis.thesisTitleSupervisorApproved) {
      return { error: "Thesis title must be approved by supervisor first" };
    }

    const updatedThesis = await prisma.thesis.update({
      where: { studentId },
      data: {
        thesisTitleAdminApproved: true,
        thesisTitleAdminApprovedAt: new Date(),
        thesisTitleAdminApprovedBy: adminId,
      },
    });

    // Update stage to TOPIC_APPROVED when admin approves title
    await updateThesisStage(
      updatedThesis.id,
      Stage.TOPIC_APPROVED,
      adminId,
      "ADMIN",
      "Thesis title approved by admin"
    );

    revalidatePath(`/admin/students/${studentId}`);
    revalidatePath(`/admin/titles/admin/thesis`);
    return { success: true };
  } catch (error) {
    console.error("Approve thesis title by admin error:", error);
    return { error: "Failed to approve thesis title" };
  }
}

