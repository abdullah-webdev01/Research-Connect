import prisma from "@/lib/prisma";
import Link from "next/link";
import { notFound } from "next/navigation";
import DocumentActions from "./DocumentActions";
import TitleProposalForm from "./TitleProposalForm";
import { STAGE_LABELS, STAGE_COLORS } from "@/lib/stage-constants";
import { Stage } from "@/generated/prisma";
import StageHistoryDisplay from "./StageHistoryDisplay";

export default async function StudentDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;
  const student = await prisma.student.findUnique({
    where: { id },
    include: {
      program: true,
      cohort: true,
      thesis: {
        include: {
          milestones: { orderBy: { dueDate: "asc" } },
          documents: { orderBy: { uploadedAt: "desc" } },
          committeeMembers: {
            include: {
              supervisor: true,
            },
          },
          stageHistory: { orderBy: { createdAt: "desc" } },
        },
      },
      supervisors: {
        include: { supervisor: true },
      },
    },
  });

  if (!student) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{student.name}</h2>
          <p className="text-sm text-gray-500 mt-1">Reg No: {student.regNo}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/students"
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-colors shadow-sm"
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
            Back to Students
          </Link>
          <Link
            href={`/admin/students/${student.id}/edit`}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm hover:shadow-md"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
            Edit
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border rounded-md p-4 bg-white">
          <h3 className="font-semibold mb-2">Student Information</h3>
          <div className="space-y-2 text-sm">
            <div>
              <span className="text-gray-500">Email:</span> {student.email}
            </div>
            <div>
              <span className="text-gray-500">Phone:</span> {student.phone || "-"}
            </div>
            <div>
              <span className="text-gray-500">Status:</span> {student.status}
            </div>
            <div>
              <span className="text-gray-500">Program:</span> {student.program?.name || "-"}
            </div>
            <div>
              <span className="text-gray-500">Cohort:</span> {student.cohort?.label || "-"}
            </div>
          </div>
        </div>

        <div className="border rounded-md p-4 bg-white">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold">Assigned Supervisors</h3>
            <Link
              href={`/admin/students/${id}/assign-supervisor`}
              className="text-xs text-blue-600 hover:underline"
            >
              Assign
            </Link>
          </div>
          {student.supervisors.length > 0 ? (
            <ul className="space-y-1 text-sm">
              {student.supervisors.map((ss) => (
                <li key={ss.id}>
                  {ss.supervisor.name} {ss.isPrimary && "(Primary)"}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-500">No supervisors assigned</p>
          )}
        </div>
      </div>

      {student.thesis ? (
        <div className="border rounded-md p-4 bg-white">
          <h3 className="font-semibold mb-3">Thesis Information</h3>
          <div className="space-y-3">
            <div>
              <span className="text-sm text-gray-500">Title:</span>
              <p className="font-medium">{student.thesis.title}</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Area:</span>
              <p>{student.thesis.area || "-"}</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Status:</span>
              <span className="ml-2">{student.thesis.status}</span>
            </div>
            <div>
              <span className="text-sm text-gray-500">Current Stage:</span>
              <div className="mt-1">
                {student.thesis.currentStage ? (
                  <span
                    className={`px-3 py-1 rounded text-sm font-medium inline-block ${STAGE_COLORS[student.thesis.currentStage as Stage]}`}
                  >
                    {STAGE_LABELS[student.thesis.currentStage as Stage]}
                  </span>
                ) : (
                  <span className="text-sm text-gray-400">Not set</span>
                )}
              </div>
            </div>

            {/* Supervisory Committee */}
            {student.thesis.committeeMembers && student.thesis.committeeMembers.length > 0 && (
              <div className="mt-4 pt-4 border-t">
                <h4 className="text-sm font-semibold mb-2">Supervisory Committee</h4>
                <div className="space-y-2">
                  {student.thesis.committeeMembers.map((member, index) => (
                    <div key={member.id}>
                      <span className="text-sm text-gray-500">
                        Committee Member {index + 1} (Supervisor):
                      </span>
                      <p className="text-sm">{member.supervisor?.name || "Unknown"}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4 pt-4 border-t">
              <h4 className="text-sm font-semibold mb-3">Title Proposals & Approvals</h4>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Synopsis Title</p>
                  <TitleProposalForm
                    studentId={id}
                    thesis={student.thesis}
                    titleType="synopsis"
                  />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Thesis Title</p>
                  <TitleProposalForm
                    studentId={id}
                    thesis={student.thesis}
                    titleType="thesis"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-4">
              <div>
                <span className="text-sm text-gray-500">Synopsis Document:</span>
                <div className="mt-1">
                  {student.thesis.synopsisFile ? (
                    <span className={`text-sm ${student.thesis.synopsisVerified ? "text-green-600" : "text-orange-600"}`}>
                      {student.thesis.synopsisVerified ? "✓ Verified" : "Pending Verification"}
                    </span>
                  ) : (
                    <span className="text-sm text-gray-400">Not uploaded</span>
                  )}
                </div>
              </div>
              <div>
                <span className="text-sm text-gray-500">Thesis Document:</span>
                <div className="mt-1">
                  {student.thesis.thesisFile ? (
                    <span className={`text-sm ${student.thesis.thesisVerified ? "text-green-600" : "text-orange-600"}`}>
                      {student.thesis.thesisVerified ? "✓ Verified" : "Pending Verification"}
                    </span>
                  ) : (
                    <span className="text-sm text-gray-400">Not uploaded</span>
                  )}
                </div>
              </div>
            </div>

            {student.thesis.milestones.length > 0 && (
              <div className="mt-4">
                <h4 className="text-sm font-semibold mb-2">Milestones</h4>
                <div className="space-y-2">
                  {student.thesis.milestones.map((m) => (
                    <div key={m.id} className="text-sm border-l-2 pl-2">
                      <div className="flex items-center justify-between">
                        <span>{m.name}</span>
                        <span className="text-gray-500">
                          Due: {new Date(m.dueDate).toLocaleDateString()}
                        </span>
                      </div>
                      {m.submittedAt && (
                        <div className="text-xs text-gray-500">
                          Submitted: {new Date(m.submittedAt).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="border rounded-md p-4 bg-white">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold mb-1">Thesis Information</h3>
              <p className="text-sm text-gray-500">No thesis record found</p>
            </div>
            <Link
              href={`/admin/students/${id}/thesis`}
              className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Create Thesis
            </Link>
          </div>
        </div>
      )}

      {student.thesis && (
        <>
          <DocumentActions
            studentId={id}
            thesis={{
              synopsisFile: student.thesis.synopsisFile,
              synopsisVerified: student.thesis.synopsisVerified,
              thesisFile: student.thesis.thesisFile,
              thesisVerified: student.thesis.thesisVerified,
            }}
          />
          <StageHistoryDisplay
            thesisId={student.thesis.id}
            stageHistory={student.thesis.stageHistory}
            currentStage={student.thesis.currentStage as Stage}
          />
        </>
      )}
    </div>
  );
}

