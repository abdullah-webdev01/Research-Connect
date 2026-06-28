import prisma from "@/lib/prisma";
import Link from "next/link";
import { approveSynopsisTitleBySupervisor, assignSynopsisTitleBySupervisor } from "../../actions";
import TitleApprovalCard from "../../TitleApprovalCard";

export default async function SupervisorSynopsisTitlePage() {
   const theses = await prisma.thesis.findMany({
    where: {
      OR: [
        { proposedSynopsisTitle: { not: null } },
        { synopsisTitleAssignedBySupervisor: { not: null } },
      ],
      synopsisTitleSupervisorApproved: false,
    },
    include: {
      student: {
        include: {
          program: true,
          cohort: true,
          supervisors: {
            include: {
              supervisor: true,
            },
            where: {
              isPrimary: true,
            },
          },
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Synopsis Title Approval</h2>
          <p className="text-sm text-gray-500 mt-1">
            {theses.length} synopsis title(s) pending supervisor approval
          </p>
        </div>
        <Link
          href="/admin"
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-colors shadow-sm w-fit"
        >
          <svg
            className="w-5 h-5 text-gray-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          Back to Dashboard
        </Link>
      </div>

      {theses.length === 0 ? (
        <div className="border rounded-md p-8 text-center bg-white">
          <p className="text-gray-500">No pending synopsis title approvals</p>
        </div>
      ) : (
        <div className="space-y-4">
          {theses.map((thesis) => {
            const primarySupervisor = thesis.student.supervisors[0]?.supervisor;
            const titleToApprove =
              thesis.synopsisTitleAssignedBySupervisor || thesis.proposedSynopsisTitle;

            return (
              <TitleApprovalCard
                key={thesis.id}
                thesis={thesis}
                student={thesis.student}
                titleType="synopsis"
                titleToApprove={titleToApprove}
                isAssignedBySupervisor={!!thesis.synopsisTitleAssignedBySupervisor}
                supervisorId={primarySupervisor?.id || "supervisor-1"}
                role="supervisor"
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

