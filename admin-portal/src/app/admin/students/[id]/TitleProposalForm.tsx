"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { proposeSynopsisTitle, proposeThesisTitle } from "@/app/admin/titles/actions";

interface TitleProposalFormProps {
  studentId: string;
  thesis: any;
  titleType: "synopsis" | "thesis";
}

export default function TitleProposalForm({
  studentId,
  thesis,
  titleType,
}: TitleProposalFormProps) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentProposal =
    titleType === "synopsis" ? thesis.proposedSynopsisTitle : thesis.proposedThesisTitle;
  const supervisorApproved =
    titleType === "synopsis"
      ? thesis.synopsisTitleSupervisorApproved
      : thesis.thesisTitleSupervisorApproved;
  const adminApproved =
    titleType === "synopsis"
      ? thesis.synopsisTitleAdminApproved
      : thesis.thesisTitleAdminApproved;
  const assignedBySupervisor =
    titleType === "synopsis"
      ? thesis.synopsisTitleAssignedBySupervisor
      : thesis.thesisTitleAssignedBySupervisor;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result =
        titleType === "synopsis"
          ? await proposeSynopsisTitle(studentId, title.trim())
          : await proposeThesisTitle(studentId, title.trim());

      if (result?.error) {
        setError(result.error);
      } else {
        setShowForm(false);
        setTitle("");
        router.refresh();
      }
    } catch (error) {
      setError("Failed to propose title");
    } finally {
      setLoading(false);
    }
  }

  if (adminApproved) {
    return (
      <div className="border rounded p-3 bg-green-50">
        <p className="text-sm text-green-700">
          ✓ {titleType === "synopsis" ? "Synopsis" : "Thesis"} title approved by Admin
        </p>
      </div>
    );
  }

  if (supervisorApproved && !adminApproved) {
    return (
      <div className="border rounded p-3 bg-yellow-50">
        <p className="text-sm text-yellow-700">
          ⏳ {titleType === "synopsis" ? "Synopsis" : "Thesis"} title approved by Supervisor,
          pending Admin approval
        </p>
      </div>
    );
  }

  if (assignedBySupervisor) {
    return (
      <div className="border rounded p-3 bg-blue-50">
        <p className="text-sm text-blue-700 mb-2">
          Title assigned by Supervisor: <strong>{assignedBySupervisor}</strong>
        </p>
        <p className="text-xs text-gray-600">Waiting for supervisor approval</p>
      </div>
    );
  }

  return (
    <div className="border rounded p-3">
      {currentProposal ? (
        <div className="space-y-2">
          <div>
            <p className="text-sm font-medium text-gray-700">Proposed Title:</p>
            <p className="text-sm text-gray-600 mt-1">{currentProposal}</p>
          </div>
          <p className="text-xs text-gray-500">⏳ Pending Supervisor approval</p>
        </div>
      ) : (
        <>
          {!showForm ? (
            <button
              onClick={() => setShowForm(true)}
              className="text-sm text-blue-600 hover:underline"
            >
              + Propose {titleType === "synopsis" ? "Synopsis" : "Thesis"} Title
            </button>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-2">
              {error && (
                <p className="text-xs text-red-600 bg-red-50 p-2 rounded">{error}</p>
              )}
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={`Enter ${titleType} title`}
                className="w-full border rounded p-2 text-sm"
                required
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={loading || !title.trim()}
                  className="px-3 py-1 bg-blue-600 text-white rounded text-sm disabled:opacity-50"
                >
                  {loading ? "Submitting..." : "Submit Proposal"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setTitle("");
                    setError(null);
                  }}
                  className="px-3 py-1 border rounded text-sm hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </div>
  );
}

