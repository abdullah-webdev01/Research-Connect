import type { Stage } from "@/generated/prisma";

export type { Stage };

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
  "TOPIC_APPROVED",
  "SYNOPSIS_SUBMITTED",
  "SUPERVISOR_APPROVED",
  "COMMITTEE_REVIEW",
  "REVISION_REQUIRED",
  "FINAL_APPROVED",
];

