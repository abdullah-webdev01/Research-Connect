import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import AssignCommitteeForm from "./AssignCommitteeForm";

export default async function AssignCommitteePage() {
  const [students, supervisors] = await Promise.all([
    prisma.student.findMany({
      where: { status: "ACTIVE" },
      orderBy: { name: "asc" },
      include: {
        program: true,
        supervisors: {
          include: { supervisor: true },
        },
      },
    }),
    prisma.supervisor.findMany({
      where: { active: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Assign Supervisory Committee & Thesis Title</h1>
        <p className="text-sm text-gray-600 mt-1">
          MS (CS/SE) Students Supervisory Committee(s) and Thesis Title
        </p>
      </div>

      <AssignCommitteeForm
        students={students}
        supervisors={supervisors}
      />
    </div>
  );
}

