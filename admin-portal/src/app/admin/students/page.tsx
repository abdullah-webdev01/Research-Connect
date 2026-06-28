import prisma from "@/lib/prisma";
import Link from "next/link";
import { STAGE_LABELS, STAGE_COLORS } from "@/lib/stage-constants";
import { Stage } from "@/generated/prisma";

export default async function StudentsListPage({
  searchParams,
}: {
  searchParams?: { search?: string };
}) {
  const search = searchParams?.search;
  const searchLower = search?.toLowerCase() || "";
  const where = search
    ? {
        OR: [
          { name: { contains: search } },
          { regNo: { contains: search } },
          { email: { contains: search } },
        ],
      }
    : {};

  const students = await prisma.student.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      program: true,
      cohort: true,
      thesis: true,
      supervisors: { include: { supervisor: true } },
    },
    take: 100,
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Students</h2>
          <p className="text-sm text-gray-500 mt-1">Manage student records and progress</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/students/search"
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
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            Search
          </Link>
          <Link
            href="/admin/students/import"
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
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
            Import CSV
          </Link>
          <Link
            href="/admin/students/assign-committee"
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
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.64-.05-1.27-.15-1.87M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            Assign Committee
          </Link>
          <Link
            href="/admin/students/new"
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
                d="M12 4v16m8-8H4"
              />
            </svg>
            Add Student
          </Link>
        </div>
      </div>
      {search && (
        <div className="bg-blue-50 border border-blue-200 rounded p-3 text-sm">
          Showing results for: <strong>{search}</strong>{" "}
          <Link href="/admin/students" className="text-blue-600 hover:underline">
            Clear
          </Link>
        </div>
      )}
      <div className="overflow-x-auto border rounded-md">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="py-2 px-4 text-left">Reg No</th>
              <th className="py-2 px-4 text-left">Name</th>
              <th className="py-2 px-4 text-left">Email</th>
              <th className="py-2 px-4 text-left">Program</th>
              <th className="py-2 px-4 text-left">Cohort</th>
              <th className="py-2 px-4 text-left">Supervisor</th>
              <th className="py-2 px-4 text-left">Progress</th>
              <th className="py-2 px-4 text-left">Status</th>
              <th className="py-2 px-4 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-4 text-center text-gray-500">
                  No students found
                </td>
              </tr>
            ) : (
              students.map((s) => {
                const primarySupervisor = s.supervisors.find((ss) => ss.isPrimary)?.supervisor;
                const currentStage = s.thesis?.currentStage as Stage | undefined;

                return (
                  <tr key={s.id} className="border-b hover:bg-gray-50">
                    <td className="py-2 px-4">{s.regNo}</td>
                    <td className="py-2 px-4">{s.name}</td>
                    <td className="py-2 px-4">{s.email}</td>
                    <td className="py-2 px-4">{s.program?.name ?? "-"}</td>
                    <td className="py-2 px-4">{s.cohort?.label ?? "-"}</td>
                    <td className="py-2 px-4">
                      {primarySupervisor ? primarySupervisor.name : "-"}
                    </td>
                    <td className="py-2 px-4">
                      {currentStage ? (
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${STAGE_COLORS[currentStage]}`}
                        >
                          {STAGE_LABELS[currentStage]}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400">No thesis</span>
                      )}
                    </td>
                    <td className="py-2 px-4">
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          s.status === "ACTIVE"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td className="py-2 px-4">
                      <Link
                        href={`/admin/students/${s.id}`}
                        className="text-blue-600 hover:underline"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}


