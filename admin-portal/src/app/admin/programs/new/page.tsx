import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";

async function createProgram(formData: FormData) {
  "use server";

  const name = String(formData.get("name") || "").trim();
  const degreeLevel = String(formData.get("degreeLevel") || "").trim();
  const durationMonths = parseInt(String(formData.get("durationMonths") || "0"));

  if (!name || !degreeLevel || !durationMonths) {
    throw new Error("All fields are required");
  }

  await prisma.program.create({
    data: {
      name,
      degreeLevel,
      durationMonths,
    },
  });

  redirect("/admin/programs");
}

export default function NewProgramPage() {
  return (
    <div className="max-w-lg">
      <div className="mb-4">
        <Link
          href="/admin/programs"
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
          <span>Back to Programs</span>
        </Link>
      </div>
      <h2 className="text-2xl font-semibold mb-4">New Program</h2>
      <form action={createProgram} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Program Name *</label>
          <input
            name="name"
            className="w-full border rounded p-2"
            required
            placeholder="e.g., MS Computer Science"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Degree Level *</label>
          <select name="degreeLevel" className="w-full border rounded p-2" required>
            <option value="">Select degree level</option>
            <option value="MS">Master of Science (MS)</option>
            <option value="MPhil">Master of Philosophy (MPhil)</option>
            <option value="PhD">Doctor of Philosophy (PhD)</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Duration (months) *</label>
          <input
            type="number"
            name="durationMonths"
            className="w-full border rounded p-2"
            required
            min="1"
            placeholder="e.g., 24"
          />
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-blue-600 text-white rounded" type="submit">
            Create Program
          </button>
          <Link
            href="/admin/programs"
            className="px-4 py-2 border rounded text-center"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

