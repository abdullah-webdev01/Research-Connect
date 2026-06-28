import prisma from "@/lib/prisma";
import Link from "next/link";

export default async function CohortsListPage() {
  const cohorts = await prisma.cohort.findMany({
    orderBy: { startDate: "desc" },
    include: {
      program: true,
      students: {
        include: {
          program: true,
        },
        orderBy: [
          { program: { name: "asc" } }, // Sort by program name
          { name: "asc" }, // Then by student name
        ],
      },
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Cohorts</h2>
          <p className="text-sm text-gray-500 mt-1">Manage student cohorts and academic sessions</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/cohorts/new"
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
            Add Cohort
          </Link>
        </div>
      </div>
      <div className="overflow-x-auto border rounded-md">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="py-2 px-4 text-left">Label</th>
              <th className="py-2 px-4 text-left">Season</th>
              <th className="py-2 px-4 text-left">Program</th>
              <th className="py-2 px-4 text-left">Start</th>
              <th className="py-2 px-4 text-left">End</th>
              <th className="py-2 px-4 text-left">Students</th>
              <th className="py-2 px-4 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {cohorts.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-4 text-center text-gray-500">
                  No cohorts found
                </td>
              </tr>
            ) : (
              cohorts.map((c) => (
                <tr key={c.id} className="border-b hover:bg-gray-50">
                  <td className="py-2 px-4">{c.label}</td>
                  <td className="py-2 px-4">
                    {c.season ? (
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          c.season === "Spring"
                            ? "bg-green-100 text-green-700"
                            : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {c.season}
                      </span>
                    ) : (
                      <span className="text-gray-400 text-xs">-</span>
                    )}
                  </td>
                  <td className="py-2 px-4">{c.program.name}</td>
                  <td className="py-2 px-4">{new Date(c.startDate).toLocaleDateString()}</td>
                  <td className="py-2 px-4">{c.endDate ? new Date(c.endDate).toLocaleDateString() : "-"}</td>
                  <td className="py-2 px-4">
                    <Link
                      href={`/admin/cohorts/${c.id}`}
                      className="text-blue-600 hover:underline"
                    >
                      {c.students.length} students
                    </Link>
                  </td>
                  <td className="py-2 px-4">
                    <Link
                      href={`/admin/cohorts/${c.id}/edit`}
                      className="text-blue-600 hover:underline text-sm"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}






