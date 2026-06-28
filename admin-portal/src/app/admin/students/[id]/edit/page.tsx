import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import EditStudentForm from "./EditStudentForm";
import DeleteStudentButton from "./DeleteStudentButton";

export default async function EditStudentPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;
  const [student, programs, cohorts] = await Promise.all([
    prisma.student.findUnique({
      where: { id },
      include: { program: true, cohort: true },
    }),
    prisma.program.findMany({ orderBy: { name: "asc" } }),
    prisma.cohort.findMany({
      orderBy: { startDate: "desc" },
      include: { program: true },
    }),
  ]);

  if (!student) {
    notFound();
  }

  return (
    <div className="max-w-lg">
      <div className="mb-4">
        <Link
          href={`/admin/students/${id}`}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-colors shadow-sm"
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
          <span>Back to Student</span>
        </Link>
      </div>
      <h2 className="text-2xl font-semibold mb-4">Edit Student</h2>
      <EditStudentForm student={student} programs={programs} cohorts={cohorts} studentId={id} />

      <div className="mt-8 pt-8 border-t">
        <h3 className="text-lg font-semibold mb-2 text-red-600">Danger Zone</h3>
        <DeleteStudentButton studentId={id} />
      </div>
    </div>
  );
}

