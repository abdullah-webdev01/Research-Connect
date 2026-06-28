"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { notifyDocumentVerified } from "@/lib/email";
import { autoUpdateThesisStage } from "@/lib/stage-utils";
import { Stage } from "@/generated/prisma";

export async function verifySynopsis(studentId: string, adminId: string) {
  try {
    const thesis = await prisma.thesis.findUnique({
      where: { studentId },
      include: { student: true },
    });

    if (!thesis || !thesis.synopsisFile) {
      return { error: "Synopsis file not found" };
    }

    const updatedThesis = await prisma.thesis.update({
      where: { studentId },
      data: {
        synopsisVerified: true,
        synopsisVerifiedAt: new Date(),
        synopsisVerifiedBy: adminId,
      },
    });

    // Auto-update stage
    await autoUpdateThesisStage(updatedThesis.id, adminId, "ADMIN");

    // Send notification email
    if (thesis.student.email) {
      await notifyDocumentVerified(thesis.student.email, "Synopsis", true);
    }

    revalidatePath(`/admin/students/${studentId}`);
    revalidatePath(`/admin/verifications/synopsis`);
    revalidatePath(`/admin`);
    return { success: true };
  } catch (error) {
    console.error("Verify synopsis error:", error);
    return { error: "Failed to verify synopsis" };
  }
}

export async function verifyThesis(studentId: string, adminId: string) {
  try {
    const thesis = await prisma.thesis.findUnique({
      where: { studentId },
      include: { student: true },
    });

    if (!thesis || !thesis.thesisFile) {
      return { error: "Thesis file not found" };
    }

    const updatedThesis = await prisma.thesis.update({
      where: { studentId },
      data: {
        thesisVerified: true,
        thesisVerifiedAt: new Date(),
        thesisVerifiedBy: adminId,
      },
    });

    // Auto-update stage
    await autoUpdateThesisStage(updatedThesis.id, adminId, "ADMIN");

    // Send notification email
    if (thesis.student.email) {
      await notifyDocumentVerified(thesis.student.email, "Thesis", true);
    }

    revalidatePath(`/admin/students/${studentId}`);
    revalidatePath(`/admin/verifications/thesis`);
    revalidatePath(`/admin`);
    return { success: true };
  } catch (error) {
    console.error("Verify thesis error:", error);
    return { error: "Failed to verify thesis" };
  }
}

export async function unverifySynopsis(studentId: string) {
  try {
    const updatedThesis = await prisma.thesis.update({
      where: { studentId },
      data: {
        synopsisVerified: false,
        synopsisVerifiedAt: null,
        synopsisVerifiedBy: null,
      },
    });

    // Auto-update stage
    await autoUpdateThesisStage(updatedThesis.id);

    revalidatePath(`/admin/students/${studentId}`);
    revalidatePath(`/admin/verifications/synopsis`);
    revalidatePath(`/admin`);
    return { success: true };
  } catch (error) {
    console.error("Unverify synopsis error:", error);
    return { error: "Failed to unverify synopsis" };
  }
}

export async function unverifyThesis(studentId: string) {
  try {
    const updatedThesis = await prisma.thesis.update({
      where: { studentId },
      data: {
        thesisVerified: false,
        thesisVerifiedAt: null,
        thesisVerifiedBy: null,
      },
    });

    // Auto-update stage
    await autoUpdateThesisStage(updatedThesis.id);

    revalidatePath(`/admin/students/${studentId}`);
    revalidatePath(`/admin/verifications/synopsis`);
    revalidatePath(`/admin`);
    return { success: true };
  } catch (error) {
    console.error("Unverify thesis error:", error);
    return { error: "Failed to unverify thesis" };
  }
}

export async function updateDocumentPath(
  studentId: string,
  fileType: "SYNOPSIS" | "THESIS",
  filePath: string,
  fileName: string
) {
  try {
    const thesis = await prisma.thesis.findUnique({
      where: { studentId },
    });

    if (!thesis) {
      return { error: "Thesis record not found" };
    }

    const updateData: any = {};
    if (fileType === "SYNOPSIS") {
      updateData.synopsisFile = filePath;
    } else {
      updateData.thesisFile = filePath;
    }

    const updatedThesis = await prisma.thesis.update({
      where: { studentId },
      data: updateData,
    });

    // Auto-update stage when synopsis is uploaded
    if (fileType === "SYNOPSIS") {
      await autoUpdateThesisStage(updatedThesis.id, undefined, "STUDENT");
    }

    revalidatePath(`/admin/students/${studentId}`);
    return { success: true };
  } catch (error) {
    console.error("Update document path error:", error);
    return { error: "Failed to update document path" };
  }
}
