"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createStudentAction } from "./actions";

export default function NewStudentPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const result = await createStudentAction(formData);

    if (result?.error) {
      setError(result.error);
      setLoading(false);
    } else if (result?.success) {
      router.push("/admin/students");
      router.refresh();
    } else {
      // Fallback: if no error and no explicit success, assume success
      router.push("/admin/students");
      router.refresh();
    }
  }
  return (
    <div className="max-w-lg">
      <h2 className="text-lg font-semibold mb-4">New Student</h2>
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-800 text-sm">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">Registration No *</label>
          <input 
            name="regNo" 
            className="mt-1 w-full border rounded p-2" 
            required 
            placeholder="e.g., 21 arid 762"
          />
          <p className="text-xs text-gray-500 mt-1">
            Format: Year followed by text (e.g., "21 arid 762" for year 2021)
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium">Name *</label>
          <input name="name" className="mt-1 w-full border rounded p-2" required />
        </div>
        <div>
          <label className="block text-sm font-medium">Email *</label>
          <input type="email" name="email" className="mt-1 w-full border rounded p-2" required />
        </div>
        <div>
          <label className="block text-sm font-medium">Phone</label>
          <input name="phone" className="mt-1 w-full border rounded p-2" />
        </div>
        <div>
          <label className="block text-sm font-medium">Program</label>
          <select name="programName" className="mt-1 w-full border rounded p-2">
            <option value="">Select program</option>
            <option value="MS Software Engineering">MS Software Engineering</option>
            <option value="MS Computer Science">MS Computer Science</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button
            className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed"
            type="submit"
            disabled={loading}
          >
            {loading ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}






