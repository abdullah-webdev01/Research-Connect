"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createCohortAction } from "./actions";

interface NewCohortFormProps {
  programs: Array<{ id: string; name: string }>;
}

export default function NewCohortForm({ programs }: NewCohortFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [labelPreview, setLabelPreview] = useState("");

  // Auto-generate label preview when date or season changes
  useEffect(() => {
    function updateLabel() {
      const startDateInput = document.getElementById("startDate") as HTMLInputElement;
      const seasonSelect = document.querySelector('select[name="season"]') as HTMLSelectElement;
      const labelInput = document.getElementById("labelPreview") as HTMLInputElement;

      const date = startDateInput?.value;
      const season = seasonSelect?.value;

      if (date && season) {
        const dateObj = new Date(date);
        const year = dateObj.getFullYear();
        const yearShort = year.toString().slice(-2);
        const label = `${season} ${yearShort}`;
        setLabelPreview(label);
        if (labelInput) {
          labelInput.value = label;
        }
      } else {
        setLabelPreview("");
        if (labelInput) {
          labelInput.value = "";
        }
      }
    }

    // Set up event listeners after component mounts
    const timer = setTimeout(() => {
      const startDateInput = document.getElementById("startDate") as HTMLInputElement;
      const seasonSelect = document.querySelector('select[name="season"]') as HTMLSelectElement;

      if (startDateInput && seasonSelect) {
        startDateInput.addEventListener("change", updateLabel);
        seasonSelect.addEventListener("change", updateLabel);
        updateLabel(); // Initial update
      }
    }, 100);

    return () => {
      clearTimeout(timer);
      const startDateInput = document.getElementById("startDate") as HTMLInputElement;
      const seasonSelect = document.querySelector('select[name="season"]') as HTMLSelectElement;
      if (startDateInput && seasonSelect) {
        startDateInput.removeEventListener("change", updateLabel);
        seasonSelect.removeEventListener("change", updateLabel);
      }
    };
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const result = await createCohortAction(formData);

    if (result?.error) {
      setError(result.error);
      setLoading(false);
    } else if (result?.success) {
      router.push("/admin/cohorts");
      router.refresh();
    } else {
      router.push("/admin/cohorts");
      router.refresh();
    }
  }

  return (
    <div className="max-w-lg">
      <div className="mb-4">
        <Link
          href="/admin/cohorts"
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
          <span>Back to Cohorts</span>
        </Link>
      </div>
      <h2 className="text-2xl font-semibold mb-4">New Cohort</h2>
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-800 text-sm">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Program *</label>
          <select name="programId" className="w-full border rounded p-2" required>
            <option value="">Select a program</option>
            {programs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Start Date *</label>
          <input
            type="date"
            name="startDate"
            id="startDate"
            className="w-full border rounded p-2"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Season *</label>
          <select name="season" className="w-full border rounded p-2" required>
            <option value="">Select season</option>
            <option value="Spring">Spring</option>
            <option value="Fall">Fall</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Cohort Label (Auto-generated)</label>
          <input
            type="text"
            id="labelPreview"
            value={labelPreview}
            className="w-full border rounded p-2 bg-gray-50"
            readOnly
            placeholder="Will be generated from date and season"
          />
          <p className="text-xs text-gray-500 mt-1">
            Label will be automatically generated as: [Season] [Year] (e.g., Spring 24, Fall 24)
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">End Date (optional)</label>
          <input type="date" name="endDate" className="w-full border rounded p-2" />
        </div>
        <div className="flex gap-2">
          <button
            className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed"
            type="submit"
            disabled={loading}
          >
            {loading ? "Creating..." : "Create Cohort"}
          </button>
          <Link
            href="/admin/cohorts"
            className="px-4 py-2 border rounded text-center"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

