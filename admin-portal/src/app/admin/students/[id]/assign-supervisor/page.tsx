import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";

async function assignSupervisor(formData: FormData, studentId: string) {
  "use server";

  const supervisorId = String(formData.get("supervisorId") || "").trim();
  const isPrimary = formData.get("isPrimary") === "on";

  if (!supervisorId) {
    throw new Error("Supervisor is required");
  }

  // Check if assignment already exists
  const existing = await prisma.studentSupervisor.findUnique({
    where: {
      studentId_supervisorId: {
        studentId,
        supervisorId,
      },
    },
  });

  if (existing) {
    throw new Error("Supervisor already assigned to this student");
  }

  // If this is primary, unset other primary supervisors
  if (isPrimary) {
    await prisma.studentSupervisor.updateMany({
      where: {
        studentId,
        isPrimary: true,
      },
      data: {
        isPrimary: false,
      },
    });
  }

  await prisma.studentSupervisor.create({
    data: {
      studentId,
      supervisorId,
      isPrimary,
    },
  });

  redirect(`/admin/students/${studentId}`);
}

export default async function AssignSupervisorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [student, supervisors, assignedSupervisors] = await Promise.all([
    prisma.student.findUnique({
      where: { id },
      include: {
        supervisors: { include: { supervisor: true } },
      },
    }),
    prisma.supervisor.findMany({
      where: { active: true },
      orderBy: { name: "asc" },
    }),
    prisma.studentSupervisor.findMany({
      where: { studentId: id },
      include: { supervisor: true },
    }),
  ]);

  if (!student) {
    redirect("/admin/students");
  }

  const assignedIds = assignedSupervisors.map((as) => as.supervisorId);

  async function handleSubmit(formData: FormData) {
    "use server";
    await assignSupervisor(formData, id);
  }

  return (
    <div className="max-w-lg">
      <div className="mb-4">
        <Link href={`/admin/students/${id}`} className="text-blue-600">
          ← Back
        </Link>
      </div>
      <h2 className="text-lg font-semibold mb-4">Assign Supervisor</h2>

      {assignedSupervisors.length > 0 && (
        <div className="mb-4 p-3 bg-gray-50 rounded">
          <h3 className="text-sm font-semibold mb-2">Currently Assigned:</h3>
          <ul className="space-y-1 text-sm">
            {assignedSupervisors.map((as) => (
              <li key={as.id}>
                {as.supervisor.name} {as.isPrimary && "(Primary)"}
              </li>
            ))}
          </ul>
        </div>
      )}

      <form action={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Select Supervisor *</label>
          <select name="supervisorId" className="w-full border rounded p-2" required>
            <option value="">Choose a supervisor...</option>
            {supervisors
              .filter((s) => !assignedIds.includes(s.id))
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.empNo})
                </option>
              ))}
          </select>
          {supervisors.filter((s) => !assignedIds.includes(s.id)).length === 0 && (
            <p className="text-xs text-gray-500 mt-1">All active supervisors are assigned</p>
          )}
        </div>
        <div>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="isPrimary" className="rounded" />
            <span className="text-sm">Set as primary supervisor</span>
          </label>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-blue-600 text-white rounded" type="submit">
            Assign Supervisor
          </button>
          <Link
            href={`/admin/students/${id}`}
            className="px-4 py-2 border rounded text-center"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

