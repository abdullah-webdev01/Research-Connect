"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function ImportStudentsPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
    imported?: number;
    errors?: string[];
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      alert("Please select a file");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", "students");

      const response = await fetch("/api/import", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setResult({
          success: true,
          message: data.message,
          imported: data.imported,
          errors: data.errors || [],
        });
        setTimeout(() => {
          router.push("/admin/students");
          router.refresh();
        }, 2000);
      } else {
        setResult({
          success: false,
          message: data.error || "Import failed",
          errors: data.errors || [],
        });
      }
    } catch (error) {
      setResult({
        success: false,
        message: "Failed to import file. Please try again.",
        errors: [],
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-4">
        <Link
          href="/admin/students"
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
          <span>Back to Students</span>
        </Link>
      </div>
      <h2 className="text-2xl font-semibold mb-4">Bulk Import Students</h2>

      <div className="border rounded-md p-4 bg-white mb-4">
        <h3 className="font-medium mb-2">CSV Format Requirements:</h3>
        <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
          <li>Required columns: <code className="bg-gray-100 px-1 rounded">regNo</code>, <code className="bg-gray-100 px-1 rounded">name</code>, <code className="bg-gray-100 px-1 rounded">email</code></li>
          <li>Optional columns: <code className="bg-gray-100 px-1 rounded">phone</code>, <code className="bg-gray-100 px-1 rounded">programName</code></li>
          <li>First row should contain column headers</li>
          <li><strong>Cohort is automatically created</strong> from registration number (e.g., "21 arid 762" → "Fall 21")</li>
          <li>Program options: "MS Software Engineering" or "MS Computer Science"</li>
        </ul>
        <div className="mt-3">
          <a
            href="/api/import/template/students"
            download
            className="text-sm text-blue-600 hover:underline"
          >
            Download CSV Template
          </a>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 border rounded-md p-4 bg-white">
        <div>
          <label className="block text-sm font-medium mb-1">Select CSV File</label>
          <input
            type="file"
            accept=".csv"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full border rounded p-2"
            required
          />
        </div>

        {result && (
          <div
            className={`p-3 rounded ${
              result.success ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"
            }`}
          >
            <p className={`font-medium ${result.success ? "text-green-800" : "text-red-800"}`}>
              {result.message}
            </p>
            {result.imported !== undefined && (
              <p className="text-sm text-gray-600 mt-1">Imported: {result.imported} students</p>
            )}
            {result.errors && result.errors.length > 0 && (
              <div className="mt-2">
                <p className="text-sm font-medium">Errors:</p>
                <ul className="text-sm text-gray-600 list-disc list-inside">
                  {result.errors.slice(0, 10).map((error, idx) => (
                    <li key={idx}>{error}</li>
                  ))}
                  {result.errors.length > 10 && (
                    <li>... and {result.errors.length - 10} more errors</li>
                  )}
                </ul>
              </div>
            )}
          </div>
        )}

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={loading || !file}
            className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Importing..." : "Import Students"}
          </button>
          <Link
            href="/admin/students"
            className="px-4 py-2 border rounded text-center"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

