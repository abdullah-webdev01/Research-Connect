import prisma from "./prisma";
import { Stage } from "@/generated/prisma";

export const STAGE_LABELS: Record<Stage, string> = {
  TOPIC_APPROVED: "Topic Approved",
  SYNOPSIS_SUBMITTED: "Synopsis Submitted",
  SUPERVISOR_APPROVED: "Supervisor Approved",
  COMMITTEE_REVIEW: "Committee Review",
  REVISION_REQUIRED: "Revision Required",
  FINAL_APPROVED: "Final Approved",
};

export const STAGE_COLORS: Record<Stage, string> = {
  TOPIC_APPROVED: "bg-blue-100 text-blue-700",
  SYNOPSIS_SUBMITTED: "bg-yellow-100 text-yellow-700",
  SUPERVISOR_APPROVED: "bg-green-100 text-green-700",
  COMMITTEE_REVIEW: "bg-purple-100 text-purple-700",
  REVISION_REQUIRED: "bg-red-100 text-red-700",
  FINAL_APPROVED: "bg-emerald-100 text-emerald-700",
};

export const STAGE_ORDER: Stage[] = [
  Stage.TOPIC_APPROVED,
  Stage.SYNOPSIS_SUBMITTED,
  Stage.SUPERVISOR_APPROVED,
  Stage.COMMITTEE_REVIEW,
  Stage.REVISION_REQUIRED,
  Stage.FINAL_APPROVED,
];

/**
 * Updates the stage of a thesis and records it in the history
 */
export async function updateThesisStage(
  thesisId: string,
  newStage: Stage,
  changedBy?: string,
  changedByRole?: string,
  notes?: string
) {
  const thesis = await prisma.thesis.findUnique({
    where: { id: thesisId },
  });

  if (!thesis) {
    throw new Error("Thesis not found");
  }

  // Only update if the stage is different
  if (thesis.currentStage === newStage) {
    return thesis;
  }

  // Update the thesis stage
  const updatedThesis = await prisma.thesis.update({
    where: { id: thesisId },
    data: {
      currentStage: newStage,
    },
  });

  // Record in history
  await prisma.stageHistory.create({
    data: {
      thesisId,
      stage: newStage,
      changedBy,
      changedByRole,
      notes,
    },
  });

  return updatedThesis;
}

/**
 * Automatically determines and updates the stage based on thesis status
 */
export async function autoUpdateThesisStage(thesisId: string, userId?: string, userRole?: string) {
  const thesis = await prisma.thesis.findUnique({
    where: { id: thesisId },
  });

  if (!thesis) {
    return;
  }

  let newStage: Stage = thesis.currentStage;

  // Determine stage based on workflow progress
  // Check in reverse order (most advanced first)
  if (thesis.thesisVerified && thesis.thesisVerifiedBy) {
    newStage = Stage.FINAL_APPROVED;
  } else if (thesis.synopsisVerified && thesis.synopsisVerifiedBy) {
    // Synopsis verified by admin = Committee Review
    newStage = Stage.COMMITTEE_REVIEW;
  } else if (
    thesis.synopsisFile &&
    thesis.synopsisTitleSupervisorApproved &&
    !thesis.synopsisVerified
  ) {
    // Synopsis uploaded and supervisor approved title = Supervisor Approved
    newStage = Stage.SUPERVISOR_APPROVED;
  } else if (thesis.synopsisFile) {
    // Synopsis uploaded = Synopsis Submitted
    newStage = Stage.SYNOPSIS_SUBMITTED;
  } else if (thesis.synopsisTitleAdminApproved || thesis.thesisTitleAdminApproved) {
    newStage = Stage.TOPIC_APPROVED;
  } else {
    // Default to TOPIC_APPROVED if nothing else matches
    newStage = Stage.TOPIC_APPROVED;
  }

  // Only update if stage changed
  if (newStage !== thesis.currentStage) {
    await updateThesisStage(thesisId, newStage, userId, userRole, "Auto-updated based on workflow");
  }
}

