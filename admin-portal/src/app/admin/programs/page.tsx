import prisma from "@/lib/prisma";
import Link from "next/link";

export default async function ProgramsListPage() {
  const programs = await prisma.program.findMany({
    orderBy: { name: "asc" },
    include: { cohorts: true },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Programs</h2>
          <p className="text-sm text-gray-500 mt-1">Manage academic programs and degree levels</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/programs/new"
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
            Add Program
          </Link>
        </div>
      </div>
      <div className="overflow-x-auto border rounded-md">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="py-2 px-4 text-left">Name</th>
              <th className="py-2 px-4 text-left">Degree Level</th>
              <th className="py-2 px-4 text-left">Duration (months)</th>
              <th className="py-2 px-4 text-left">Cohorts</th>
              <th className="py-2 px-4 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {programs.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-4 text-center text-gray-500">
                  No programs found
                </td>
              </tr>
            ) : (
              programs.map((p) => (
                <tr key={p.id} className="border-b hover:bg-gray-50">
                  <td className="py-2 px-4">{p.name}</td>
                  <td className="py-2 px-4">{p.degreeLevel}</td>
                  <td className="py-2 px-4">{p.durationMonths}</td>
                  <td className="py-2 px-4">{p.cohorts.length}</td>
                  <td className="py-2 px-4">
                    <Link
                      href={`/admin/programs/${p.id}`}
                      className="text-blue-600 hover:underline text-sm"
                    >
                      View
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






