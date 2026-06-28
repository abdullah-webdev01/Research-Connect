import prisma from "@/lib/prisma";
import Link from "next/link";
import { verifySynopsis } from "@/app/admin/students/[id]/actions";
import { getCurrentUser } from "@/lib/auth";
import VerifyButton from "../VerifyButton";

export default async function PendingSynopsisPage() {
  const pendingTheses = await prisma.thesis.findMany({
    where: {
      synopsisFile: { not: null },
      synopsisVerified: false,
    },
    include: {
      student: {
        include: {
          program: true,
          cohort: true,
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  const currentUser = await getCurrentUser();
  const adminId = currentUser?.id || "admin-1";

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Pending Synopsis Verification</h2>
          <p className="text-sm text-gray-500 mt-1">
            {pendingTheses.length} synopsis document(s) pending verification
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

      {pendingTheses.length === 0 ? (
        <div className="border rounded-md p-8 text-center bg-white">
          <p className="text-gray-500">No pending synopsis verifications</p>
        </div>
      ) : (
        <div className="overflow-x-auto border rounded-md">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="py-2 px-4 text-left">Student</th>
                <th className="py-2 px-4 text-left">Reg No</th>
                <th className="py-2 px-4 text-left">Program</th>
                <th className="py-2 px-4 text-left">Thesis Title</th>
                <th className="py-2 px-4 text-left">Synopsis File</th>
                <th className="py-2 px-4 text-left">Uploaded</th>
                <th className="py-2 px-4 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pendingTheses.map((thesis) => (
                <tr key={thesis.id} className="border-b hover:bg-gray-50">
                  <td className="py-2 px-4">
                    <Link
                      href={`/admin/students/${thesis.studentId}`}
                      className="text-blue-600 hover:underline"
                    >
                      {thesis.student.name}
                    </Link>
                  </td>
                  <td className="py-2 px-4">{thesis.student.regNo}</td>
                  <td className="py-2 px-4">{thesis.student.program?.name ?? "-"}</td>
                  <td className="py-2 px-4">{thesis.title}</td>
                  <td className="py-2 px-4">
                    {thesis.synopsisFile ? (
                      <a
                        href={thesis.synopsisFile}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        View File
                      </a>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td className="py-2 px-4">
                    {thesis.updatedAt
                      ? new Date(thesis.updatedAt).toLocaleDateString()
                      : "-"}
                  </td>
                  <td className="py-2 px-4">
                    <VerifyButton
                      studentId={thesis.studentId}
                      type="synopsis"
                      adminId={adminId}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

