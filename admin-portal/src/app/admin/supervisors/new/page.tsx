import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";

async function createSupervisor(formData: FormData) {
  "use server";

  const empNo = String(formData.get("empNo") || "").trim();
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const phone = String(formData.get("phone") || "").trim() || null;
  const specialization = String(formData.get("specialization") || "").trim() || null;

  if (!empNo || !name || !email) {
    throw new Error("Employee No, Name, and Email are required");
  }

  await prisma.supervisor.create({
    data: {
      empNo,
      name,
      email,
      phone,
      specialization,
      active: true,
    },
  });

  redirect("/admin/supervisors");
}

export default function NewSupervisorPage() {
  return (
    <div className="max-w-lg">
      <div className="mb-4">
        <Link
          href="/admin/supervisors"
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
          <span>Back to Supervisors</span>
        </Link>
      </div>
      <h2 className="text-2xl font-semibold mb-4">New Supervisor</h2>
      <form action={createSupervisor} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Employee No *</label>
          <input
            name="empNo"
            className="w-full border rounded p-2"
            required
            placeholder="e.g., EMP001"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Name *</label>
          <input
            name="name"
            className="w-full border rounded p-2"
            required
            placeholder="Full name"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Email *</label>
          <input
            type="email"
            name="email"
            className="w-full border rounded p-2"
            required
            placeholder="email@example.com"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Phone</label>
          <input
            name="phone"
            className="w-full border rounded p-2"
            placeholder="Phone number (optional)"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Specialization</label>
          <input
            name="specialization"
            className="w-full border rounded p-2"
            placeholder="Research area (optional)"
          />
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-blue-600 text-white rounded" type="submit">
            Create Supervisor
          </button>
          <Link
            href="/admin/supervisors"
            className="px-4 py-2 border rounded text-center"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

