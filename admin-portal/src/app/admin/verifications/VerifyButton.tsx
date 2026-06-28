"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { verifySynopsis, verifyThesis } from "@/app/admin/students/[id]/actions";

interface VerifyButtonProps {
  studentId: string;
  type: "synopsis" | "thesis";
  adminId: string;
}

export default function VerifyButton({ studentId, type, adminId }: VerifyButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleVerify() {
    if (!confirm(`Are you sure you want to verify this ${type}?`)) {
      return;
    }

    setLoading(true);
    try {
      const result =
        type === "synopsis"
          ? await verifySynopsis(studentId, adminId)
          : await verifyThesis(studentId, adminId);

      if (result.error) {
        alert(result.error);
      } else {
        router.refresh();
      }
    } catch (error) {
      alert("Verification failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleVerify}
      disabled={loading}
      className="px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {loading ? "Verifying..." : "Verify"}
    </button>
  );
}

