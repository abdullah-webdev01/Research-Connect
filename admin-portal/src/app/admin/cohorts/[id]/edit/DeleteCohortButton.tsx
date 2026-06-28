"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface DeleteCohortButtonProps {
  cohortId: string;
}

export default function DeleteCohortButton({ cohortId }: DeleteCohortButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this cohort? This action cannot be undone. All students in this cohort will have their cohort assignment removed.")) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/cohorts/${cohortId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        router.push("/admin/cohorts");
        router.refresh();
      } else {
        const data = await response.json();
        alert(data.error || "Failed to delete cohort");
        setLoading(false);
      }
    } catch (error) {
      console.error("Delete error:", error);
      alert("Failed to delete cohort");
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
      {loading ? "Deleting..." : "Delete Cohort"}
    </button>
  );
}

