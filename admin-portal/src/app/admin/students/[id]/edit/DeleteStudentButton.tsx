"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface DeleteStudentButtonProps {
  studentId: string;
}

export default function DeleteStudentButton({ studentId }: DeleteStudentButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this student? This action cannot be undone.")) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/students/${studentId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        router.push("/admin/students");
        router.refresh();
      } else {
        alert("Failed to delete student");
        setLoading(false);
      }
    } catch (error) {
      console.error("Delete error:", error);
      alert("Failed to delete student");
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={loading}
      className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {loading ? "Deleting..." : "Delete Student"}
    </button>
  );
}

