import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";

function parseDateField(value: FormDataEntryValue | null): Date | null {
  if (!value) return null;
  const raw = String(value).trim();
  if (!raw) return null;
  const date = new Date(`${raw}T23:59:59`);
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

async function createThesis(formData: FormData, studentId: string) {
  "use server";

  const title = String(formData.get("title") || "").trim();
  const area = String(formData.get("area") || "").trim() || null;

  if (!title) {
    throw new Error("Title is required");
  }

  const thesis = await prisma.thesis.create({
    data: {
      studentId,
      title,
      area,
      status: "IN_PROGRESS",
    },
  });

  const now = new Date();
  const oneMonthMs = 1000 * 60 * 60 * 24 * 30;
  const threeMonthsMs = oneMonthMs * 3;
  const sixMonthsMs = oneMonthMs * 6;

  const synopsisDue =
    parseDateField(formData.get("synopsisDueDate")) ||
    new Date(now.getTime() + oneMonthMs);
  const draftDue =
    parseDateField(formData.get("draftDueDate")) ||
    new Date(now.getTime() + threeMonthsMs);
  const finalDue =
    parseDateField(formData.get("finalDueDate")) ||
    new Date(now.getTime() + sixMonthsMs);

  await prisma.milestone.createMany({
    data: [
      {
        thesisId: thesis.id,
        name: "Synopsis Submission",
        dueDate: synopsisDue,
      },
      {
        thesisId: thesis.id,
        name: "Thesis Draft Submission",
        dueDate: draftDue,
      },
      {
        thesisId: thesis.id,
        name: "Final Thesis Submission",
        dueDate: finalDue,
      },
    ],
  });

  redirect(`/admin/students/${studentId}`);
}

export default async function CreateThesisPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;
  const student = await prisma.student.findUnique({
    where: { id },
    include: { thesis: true },
  });

  if (!student) {
    redirect("/admin/students");
  }

  if (student.thesis) {
    redirect(`/admin/students/${id}`);
  }

  async function handleSubmit(formData: FormData) {
    "use server";
    await createThesis(formData, id);
  }

  return (
    <div className="max-w-lg">
      <div className="mb-4">
        <Link href={`/admin/students/${id}`} className="text-blue-600">
          ← Back
        </Link>
      </div>
      <h2 className="text-2xl font-semibold mb-4">Create Thesis Record</h2>
      <form action={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Thesis Title *</label>
          <input
            name="title"
            className="w-full border rounded p-2"
            required
            placeholder="Enter thesis title"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Research Area</label>
          <input
            name="area"
            className="w-full border rounded p-2"
            placeholder="Enter research area (optional)"
          />
        </div>
        <div className="border rounded-md p-3 bg-white space-y-3">
          <p className="text-sm font-medium text-gray-700">Set Deadlines (optional)</p>
          <p className="text-xs text-gray-500">
            If you leave these empty, the system will auto-generate deadlines (1, 3, and 6 months from today).
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">
                Synopsis Submission Due
              </label>
              <input
                type="date"
                name="synopsisDueDate"
                className="w-full border rounded p-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">
                Thesis Draft Due
              </label>
              <input
                type="date"
                name="draftDueDate"
                className="w-full border rounded p-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">
                Final Thesis Due
              </label>
              <input
                type="date"
                name="finalDueDate"
                className="w-full border rounded p-2 text-sm"
              />
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-blue-600 text-white rounded" type="submit">
            Create Thesis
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

