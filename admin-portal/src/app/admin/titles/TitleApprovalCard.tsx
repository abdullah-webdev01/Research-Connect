"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  approveSynopsisTitleBySupervisor,
  approveThesisTitleBySupervisor,
  approveSynopsisTitleByAdmin,
  approveThesisTitleByAdmin,
  assignSynopsisTitleBySupervisor,
  assignThesisTitleBySupervisor,
} from "./actions";

interface TitleApprovalCardProps {
  thesis: any;
  student: any;
  titleType: "synopsis" | "thesis";
  titleToApprove: string | null;
  isAssignedBySupervisor: boolean;
  supervisorId?: string;
  adminId?: string;
  role: "supervisor" | "admin";
}

export default function TitleApprovalCard({
  thesis,
  student,
  titleType,
  titleToApprove,
  isAssignedBySupervisor,
  supervisorId,
  adminId,
  role,
}: TitleApprovalCardProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showAssignForm, setShowAssignForm] = useState(false);
  const [assignTitle, setAssignTitle] = useState("");

  async function handleApprove() {
    if (!confirm(`Are you sure you want to approve this ${titleType} title?`)) {
      return;
    }

    setLoading(true);
    try {
      let result;
      if (role === "supervisor") {
        result =
          titleType === "synopsis"
            ? await approveSynopsisTitleBySupervisor(student.id, supervisorId || "supervisor-1")
            : await approveThesisTitleBySupervisor(student.id, supervisorId || "supervisor-1");
      } else {
        result =
          titleType === "synopsis"
            ? await approveSynopsisTitleByAdmin(student.id, adminId || "admin-1")
            : await approveThesisTitleByAdmin(student.id, adminId || "admin-1");
      }

      if (result?.error) {
        alert(result.error);
      } else {
        router.refresh();
      }
    } catch (error) {
      alert("Approval failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleAssign() {
    if (!assignTitle.trim()) {
      alert("Please enter a title");
      return;
    }

    setLoading(true);
    try {
      let result;
      if (titleType === "synopsis") {
        result = await assignSynopsisTitleBySupervisor(
          student.id,
          assignTitle.trim(),
          supervisorId || "supervisor-1"
        );
      } else {
        result = await assignThesisTitleBySupervisor(
          student.id,
          assignTitle.trim(),
          supervisorId || "supervisor-1"
        );
      }

      if (result?.error) {
        alert(result.error);
      } else {
        setShowAssignForm(false);
        setAssignTitle("");
        router.refresh();
      }
    } catch (error) {
      alert("Assignment failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="border rounded-md p-4 bg-white">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Link
              href={`/admin/students/${student.id}`}
              className="font-semibold text-blue-600 hover:underline"
            >
              {student.name}
            </Link>
            <span className="text-sm text-gray-500">({student.regNo})</span>
          </div>
          <div className="text-sm text-gray-600 space-y-1">
            <p>
              <span className="font-medium">Program:</span> {student.program?.name ?? "-"}
            </p>
            <p>
              <span className="font-medium">Cohort:</span> {student.cohort?.label ?? "-"}
            </p>
            {student.supervisors[0] && (
              <p>
                <span className="font-medium">Supervisor:</span>{" "}
                {student.supervisors[0].supervisor.name}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t">
        <div className="space-y-2">
          <div>
            <span className="text-sm font-medium text-gray-700">
              {titleType === "synopsis" ? "Synopsis" : "Thesis"} Title:
            </span>
            {titleToApprove ? (
              <p className="mt-1 p-2 bg-gray-50 rounded border text-sm">
                {titleToApprove}
              </p>
            ) : (
              <p className="mt-1 text-sm text-gray-400">No title proposed</p>
            )}
          </div>

          {isAssignedBySupervisor && (
            <p className="text-xs text-blue-600">
              ✓ Assigned by Supervisor
            </p>
          )}

          {role === "supervisor" && !isAssignedBySupervisor && titleToApprove && (
            <p className="text-xs text-gray-500">
              Proposed by Student
            </p>
          )}

          {role === "admin" && (
            <div className="text-xs text-green-600">
              ✓ Approved by Supervisor
              {thesis.synopsisTitleSupervisorApprovedAt && titleType === "synopsis" && (
                <span className="text-gray-500 ml-2">
                  ({new Date(thesis.synopsisTitleSupervisorApprovedAt).toLocaleDateString()})
                </span>
              )}
              {thesis.thesisTitleSupervisorApprovedAt && titleType === "thesis" && (
                <span className="text-gray-500 ml-2">
                  ({new Date(thesis.thesisTitleSupervisorApprovedAt).toLocaleDateString()})
                </span>
              )}
            </div>
          )}
        </div>

        <div className="mt-4 flex gap-2">
          {role === "supervisor" && (
            <>
              {!showAssignForm ? (
                <>
                  {titleToApprove && (
                    <button
                      onClick={handleApprove}
                      disabled={loading}
                      className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                    >
                      {loading ? "Approving..." : "Approve Title"}
                    </button>
                  )}
                  <button
                    onClick={() => setShowAssignForm(true)}
                    disabled={loading}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                  >
                    Assign Title
                  </button>
                </>
              ) : (
                <div className="flex-1 space-y-2">
                  <input
                    type="text"
                    value={assignTitle}
                    onChange={(e) => setAssignTitle(e.target.value)}
                    placeholder={`Enter ${titleType} title to assign`}
                    className="w-full border rounded p-2 text-sm"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleAssign}
                      disabled={loading || !assignTitle.trim()}
                      className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                    >
                      {loading ? "Assigning..." : "Assign"}
                    </button>
                    <button
                      onClick={() => {
                        setShowAssignForm(false);
                        setAssignTitle("");
                      }}
                      disabled={loading}
                      className="px-4 py-2 border rounded hover:bg-gray-50 disabled:opacity-50 text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {role === "admin" && titleToApprove && (
            <button
              onClick={handleApprove}
              disabled={loading}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {loading ? "Approving..." : "Give Final Approval"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

