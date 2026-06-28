"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { updateStudentAction } from "./actions";

interface EditStudentFormProps {
  student: {
    id: string;
    regNo: string;
    name: string;
    email: string;
    phone: string | null;
    status: string;
    programId: string | null;
    cohortId: string | null;
  };
  programs: Array<{ id: string; name: string }>;
  cohorts: Array<{ id: string; label: string; program: { name: string } }>;
  studentId: string;
}

export default function EditStudentForm({ student, programs, cohorts, studentId }: EditStudentFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const result = await updateStudentAction(formData, studentId);

    if (result?.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.push(`/admin/students/${studentId}`);
      router.refresh();
    }
  }

  return (
    <>
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-800 text-sm">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Registration No *</label>
          <input
            name="regNo"
            defaultValue={student.regNo}
            className="w-full border rounded p-2"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Name *</label>
          <input
            name="name"
            defaultValue={student.name}
            className="w-full border rounded p-2"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Email *</label>
          <input
            type="email"
            name="email"
            defaultValue={student.email}
            className="w-full border rounded p-2"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Phone</label>
          <input
            name="phone"
            defaultValue={student.phone || ""}
            className="w-full border rounded p-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Status</label>
          <select name="status" className="w-full border rounded p-2" defaultValue={student.status}>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="GRADUATED">Graduated</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Program</label>
          <select name="programId" className="w-full border rounded p-2" defaultValue={student.programId || ""}>
            <option value="">None</option>
            {programs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Cohort</label>
          <select name="cohortId" className="w-full border rounded p-2" defaultValue={student.cohortId || ""}>
            <option value="">Auto (based on regNo and program)</option>
            {cohorts
              .filter((c) => c.program) // Filter out cohorts without programs
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label} ({c.program?.name || "Unknown Program"})
                </option>
              ))}
          </select>
          <p className="text-xs text-gray-500 mt-1">
            Leave as "Auto" to automatically create cohort from registration number
          </p>
        </div>
        <div className="flex gap-2">
          <button
            className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed"
            type="submit"
            disabled={loading}
          >
            {loading ? "Updating..." : "Update Student"}
          </button>
          <Link
            href={`/admin/students/${studentId}`}
            className="px-4 py-2 border rounded text-center"
          >
            Cancel
          </Link>
        </div>
      </form>
    </>
  );
}

