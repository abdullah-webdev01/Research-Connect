import prisma from "@/lib/prisma";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function ProgramDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;

  const program = await prisma.program.findUnique({
    where: { id },
    include: {
      cohorts: {
        orderBy: { startDate: "asc" },
      },
      students: {
        orderBy: { name: "asc" },
        include: {
          cohort: true,
        },
      },
    },
  });

  if (!program) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/admin/programs"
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
          <span>Back to Programs</span>
        </Link>
      </div>

      <div>
        <h2 className="text-2xl font-semibold text-gray-900">{program.name}</h2>
        <p className="text-sm text-gray-500 mt-1">
          {program.degreeLevel} • {program.durationMonths} months •{" "}
          {program.cohorts.length} cohorts
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border rounded-md p-4 bg-white">
          <h3 className="font-semibold mb-3">Cohorts</h3>
          {program.cohorts.length === 0 ? (
            <p className="text-sm text-gray-500">No cohorts for this program yet.</p>
          ) : (
            <div className="space-y-2 text-sm">
              {program.cohorts.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between border-b last:border-b-0 pb-2 last:pb-0"
                >
                  <div>
                    <div className="font-medium">{c.label}</div>
                    <div className="text-xs text-gray-500">
                      {c.startDate
                        ? new Date(c.startDate).toLocaleDateString()
                        : "Start date not set"}
                    </div>
                  </div>
                  <Link
                    href={`/admin/cohorts/${c.id}`}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    View Cohort
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border rounded-md p-4 bg-white">
          <h3 className="font-semibold mb-3">Students</h3>
          {program.students.length === 0 ? (
            <p className="text-sm text-gray-500">No students enrolled in this program.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="py-2 px-4 text-left">Reg No</th>
                    <th className="py-2 px-4 text-left">Name</th>
                    <th className="py-2 px-4 text-left">Cohort</th>
                    <th className="py-2 px-4 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {program.students.map((s) => (
                    <tr key={s.id} className="border-b hover:bg-gray-50">
                      <td className="py-2 px-4">{s.regNo}</td>
                      <td className="py-2 px-4">{s.name}</td>
                      <td className="py-2 px-4">{s.cohort?.label ?? "-"}</td>
                      <td className="py-2 px-4">
                        <Link
                          href={`/admin/students/${s.id}`}
                          className="text-blue-600 hover:underline"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

