import prisma from "@/lib/prisma";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function CohortDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;
  const cohort = await prisma.cohort.findUnique({
    where: { id },
    include: {
      program: true,
      students: {
        include: {
          program: true,
        },
        orderBy: [
          { program: { name: "asc" } },
          { name: "asc" },
        ],
      },
    },
  });

  if (!cohort) {
    notFound();
  }

  // Group students by program
  const studentsByProgram = cohort.students.reduce((acc, student) => {
    const programName = student.program?.name || "No Program";
    if (!acc[programName]) {
      acc[programName] = [];
    }
    acc[programName].push(student);
    return acc;
  }, {} as Record<string, typeof cohort.students>);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/admin/cohorts"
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
          <span>Back to Cohorts</span>
        </Link>
      </div>
      <div>
        <h2 className="text-2xl font-semibold">{cohort.label}</h2>
        <p className="text-sm text-gray-500">
          {cohort.program.name} • {cohort.season || "N/A"} • {cohort.students.length} students
        </p>
      </div>

      {Object.entries(studentsByProgram).map(([programName, students]) => (
        <div key={programName} className="border rounded-md p-4 bg-white">
          <h3 className="font-semibold mb-3">{programName} ({students.length})</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="py-2 px-4 text-left">Reg No</th>
                  <th className="py-2 px-4 text-left">Name</th>
                  <th className="py-2 px-4 text-left">Email</th>
                  <th className="py-2 px-4 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-gray-500">
                      No students in this program
                    </td>
                  </tr>
                ) : (
                  students.map((s) => (
                    <tr key={s.id} className="border-b hover:bg-gray-50">
                      <td className="py-2 px-4">{s.regNo}</td>
                      <td className="py-2 px-4">{s.name}</td>
                      <td className="py-2 px-4">{s.email}</td>
                      <td className="py-2 px-4">
                        <Link
                          href={`/admin/students/${s.id}`}
                          className="text-blue-600 hover:underline"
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
      ))}
    </div>
  );
}

