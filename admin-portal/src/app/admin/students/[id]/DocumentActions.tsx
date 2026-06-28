"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  verifySynopsis,
  verifyThesis,
  unverifySynopsis,
  unverifyThesis,
} from "./actions";

interface DocumentActionsProps {
  studentId: string;
  thesis: {
    synopsisFile: string | null;
    synopsisVerified: boolean;
    thesisFile: string | null;
    thesisVerified: boolean;
  } | null;
  adminId?: string;
}

export default function DocumentActions({
  studentId,
  thesis,
  adminId = "admin-1", // TODO: Get from session
}: DocumentActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  async function handleVerify(type: "synopsis" | "thesis") {
    setLoading(type);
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
      setLoading(null);
    }
  }

  async function handleUnverify(type: "synopsis" | "thesis") {
    setLoading(`un${type}`);
    try {
      const result =
        type === "synopsis" ? await unverifySynopsis(studentId) : await unverifyThesis(studentId);

      if (result.error) {
        alert(result.error);
      } else {
        router.refresh();
      }
    } catch (error) {
      alert("Operation failed");
    } finally {
      setLoading(null);
    }
  }

  if (!thesis) {
    return (
      <div className="border rounded-md p-4 bg-white">
        <p className="text-sm text-gray-500">No thesis record found. Create one first.</p>
      </div>
    );
  }

  return (
    <div className="border rounded-md p-4 bg-white">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">Document Management</h3>
        <Link
          href={`/admin/students/${studentId}/documents`}
          className="text-sm text-blue-600 hover:underline"
        >
          Upload Document
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Synopsis Section */}
        <div className="border rounded p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Synopsis</span>
            {thesis.synopsisFile && (
              <a
                href={thesis.synopsisFile}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-600 hover:underline"
              >
                View File
              </a>
            )}
          </div>
          {thesis.synopsisFile ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span
                  className={`text-sm ${
                    thesis.synopsisVerified ? "text-green-600" : "text-orange-600"
                  }`}
                >
                  {thesis.synopsisVerified ? "✓ Verified" : "⏳ Pending"}
                </span>
              </div>
              <div className="flex gap-2">
                {!thesis.synopsisVerified ? (
                  <button
                    onClick={() => handleVerify("synopsis")}
                    disabled={loading === "synopsis"}
                    className="px-3 py-1 text-xs bg-green-600 text-white rounded disabled:opacity-50"
                  >
                    {loading === "synopsis" ? "Verifying..." : "Verify"}
                  </button>
                ) : (
                  <button
                    onClick={() => handleUnverify("synopsis")}
                    disabled={loading === "unsynopsis"}
                    className="px-3 py-1 text-xs bg-gray-600 text-white rounded disabled:opacity-50"
                  >
                    {loading === "unsynopsis" ? "Processing..." : "Unverify"}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <p className="text-xs text-gray-400">Not uploaded</p>
          )}
        </div>

        {/* Thesis Section */}
        <div className="border rounded p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Thesis</span>
            {thesis.thesisFile && (
              <a
                href={thesis.thesisFile}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-600 hover:underline"
              >
                View File
              </a>
            )}
          </div>
          {thesis.thesisFile ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span
                  className={`text-sm ${
                    thesis.thesisVerified ? "text-green-600" : "text-orange-600"
                  }`}
                >
                  {thesis.thesisVerified ? "✓ Verified" : "⏳ Pending"}
                </span>
              </div>
              <div className="flex gap-2">
                {!thesis.thesisVerified ? (
                  <button
                    onClick={() => handleVerify("thesis")}
                    disabled={loading === "thesis"}
                    className="px-3 py-1 text-xs bg-green-600 text-white rounded disabled:opacity-50"
                  >
                    {loading === "thesis" ? "Verifying..." : "Verify"}
                  </button>
                ) : (
                  <button
                    onClick={() => handleUnverify("thesis")}
                    disabled={loading === "unthesis"}
                    className="px-3 py-1 text-xs bg-gray-600 text-white rounded disabled:opacity-50"
                  >
                    {loading === "unthesis" ? "Processing..." : "Unverify"}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <p className="text-xs text-gray-400">Not uploaded</p>
          )}
        </div>
      </div>
    </div>
  );
}



