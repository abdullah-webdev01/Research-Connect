"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { assignCommitteeAction } from "./actions";
import SearchableSelect from "./SearchableSelect";
import AddCommitteeMemberInput from "./AddCommitteeMemberInput";

interface Student {
  id: string;
  name: string;
  regNo: string;
  program: { name: string } | null;
  supervisors: Array<{ supervisor: { id: string; name: string } }>;
}

interface Supervisor {
  id: string;
  name: string;
  empNo: string;
}

interface CommitteeMemberOption {
  id: string;
  name: string;
  empNo: string;
  type: "SUPERVISOR";
}

interface AssignCommitteeFormProps {
  students: Student[];
  supervisors: Supervisor[];
}

export default function AssignCommitteeForm({
  students,
  supervisors,
}: AssignCommitteeFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    serialNumber: "",
    programType: "", // MS CS or MS SE
    studentId: "",
    supervisorId: "",
    title: "",
    committeeMembers: [] as Array<{ id: string; type: "SUPERVISOR" }>,
  });

  // Filter students by program type if selected (must be defined first)
  const filteredStudents = useMemo(() => {
    if (!formData.programType) return students;
    return students.filter((s) => {
      const programName = s.program?.name || "";
      if (formData.programType === "MS CS") {
        return programName.includes("Computer Science");
      } else if (formData.programType === "MS SE") {
        return programName.includes("Software Engineering");
      }
      return true;
    });
  }, [students, formData.programType]);

  // Get selected student
  const selectedStudent = useMemo(
    () => filteredStudents.find((s) => s.id === formData.studentId),
    [filteredStudents, formData.studentId]
  );

  // Get selected supervisor and calculate number of supervising students
  const selectedSupervisor = useMemo(
    () => supervisors.find((s) => s.id === formData.supervisorId),
    [supervisors, formData.supervisorId]
  );

  const supervisingCount = useMemo(() => {
    if (!selectedSupervisor) return 0;
    return students.filter((student) =>
      student.supervisors.some((ss) => ss.supervisor.id === selectedSupervisor.id)
    ).length;
  }, [students, selectedSupervisor]);

  // Prepare options for searchable selects
  const studentOptions = useMemo(
    () =>
      filteredStudents.map((s) => ({
        id: s.id,
        label: `${s.name} (${s.regNo})`,
        searchText: `${s.name} ${s.regNo}`, // Searchable by name or arid number
      })),
    [filteredStudents]
  );

  const supervisorOptions = useMemo(
    () =>
      supervisors.map((s) => ({
        id: s.id,
        label: `${s.name} (${s.empNo})`,
        searchText: `${s.name} ${s.empNo}`,
      })),
    [supervisors]
  );

  // Committee members are supervisors only
  const allCommitteeMemberOptions = useMemo(() => {
    return supervisors.map((s) => ({
      id: s.id,
      label: `${s.name} (${s.empNo}) - Supervisor`,
      searchText: `${s.name} ${s.empNo} supervisor`,
      type: "SUPERVISOR" as const,
    }));
  }, [supervisors]);

  // Filter out already selected committee members
  const availableCommitteeMemberOptions = useMemo(
    () =>
      allCommitteeMemberOptions.filter(
        (opt) => !formData.committeeMembers.some((cm) => cm.id === opt.id)
      ),
    [allCommitteeMemberOptions, formData.committeeMembers]
  );

  const addCommitteeMember = (memberId: string, memberType: "SUPERVISOR") => {
    if (!formData.committeeMembers.some((cm) => cm.id === memberId)) {
      setFormData({
        ...formData,
        committeeMembers: [...formData.committeeMembers, { id: memberId, type: memberType }],
      });
    }
  };

  const removeCommitteeMember = (memberId: string) => {
    setFormData({
      ...formData,
      committeeMembers: formData.committeeMembers.filter((cm) => cm.id !== memberId),
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Validate at least one committee member
    if (formData.committeeMembers.length === 0) {
      setError("Please add at least one committee member");
      setLoading(false);
      return;
    }

    try {
      const result = await assignCommitteeAction(formData);
      if (result.error) {
        setError(result.error);
      } else {
        router.push("/admin/students");
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Serial Number */}
        <div>
          <label htmlFor="serialNumber" className="block text-sm font-medium text-gray-700 mb-1">
            Serial Number <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="serialNumber"
            value={formData.serialNumber}
            onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        {/* Program Type (MS CS/SE) */}
        <div>
          <label htmlFor="programType" className="block text-sm font-medium text-gray-700 mb-1">
            Program Type <span className="text-red-500">*</span>
          </label>
          <select
            id="programType"
            value={formData.programType}
            onChange={(e) => setFormData({ ...formData, programType: e.target.value, studentId: "" })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="">Select Program</option>
            <option value="MS CS">MS Computer Science</option>
            <option value="MS SE">MS Software Engineering</option>
          </select>
        </div>

        {/* Student Name - Searchable */}
        <div>
          <SearchableSelect
            id="studentId"
            label="Student Name"
            value={formData.studentId}
            options={studentOptions}
            onChange={(value) => setFormData({ ...formData, studentId: value })}
            required
            placeholder="Type student name or arid number to search..."
            disabled={!formData.programType}
          />
        </div>

        {/* Arid Number (Auto-filled) */}
        <div>
          <label htmlFor="aridNumber" className="block text-sm font-medium text-gray-700 mb-1">
            Arid Number <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="aridNumber"
            value={selectedStudent?.regNo || ""}
            readOnly
            className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-600"
          />
        </div>

        {/* Supervisor Name - Searchable */}
        <div>
          <SearchableSelect
            id="supervisorId"
            label="Supervisor Name"
            value={formData.supervisorId}
            options={supervisorOptions}
            onChange={(value) => setFormData({ ...formData, supervisorId: value })}
            required
            placeholder="Type supervisor name or emp number to search..."
          />
        </div>

        {/* Title */}
        <div className="md:col-span-2">
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
            Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter thesis title"
            required
          />
        </div>

        {/* Committee Members - Multiple */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Committee Members <span className="text-red-500">*</span>
          </label>
          <div className="space-y-3">
            {/* Add Committee Member */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Add Committee Member
              </label>
              <AddCommitteeMemberInput
                options={availableCommitteeMemberOptions}
                onAdd={addCommitteeMember}
                placeholder="Type to search supervisors..."
              />
            </div>

            {/* Display Selected Committee Members */}
            {formData.committeeMembers.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-700">Selected Members:</p>
                {formData.committeeMembers.map((member) => {
                  const memberInfo = allCommitteeMemberOptions.find((opt) => opt.id === member.id);
                  return (
                    <div
                      key={member.id}
                      className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-md"
                    >
                      <div>
                        <span className="text-sm font-medium">{memberInfo?.label}</span>
                        <span className="ml-2 text-xs text-gray-500">
                          ({member.type === "SUPERVISOR" ? "Supervisor" : "Coordinator"})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeCommitteeMember(member.id)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Remove
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {formData.committeeMembers.length === 0 && (
              <p className="text-sm text-gray-500 italic">
                No committee members added yet. Add at least one member above.
              </p>
            )}
          </div>
        </div>

        {/* Number of already supervising students */}
        <div>
          <label
            htmlFor="supervisingCount"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Number of already supervising students <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            id="supervisingCount"
            value={supervisingCount}
            readOnly
            className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-600"
          />
          <p className="text-xs text-gray-500 mt-1">
            Automatically calculated based on selected supervisor
          </p>
        </div>
      </div>

      <div className="flex gap-4 pt-4 border-t">
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Submitting..." : "Submit"}
        </button>
        <button
          type="button"
          onClick={() => {
            setFormData({
              serialNumber: "",
              programType: "",
              studentId: "",
              supervisorId: "",
              title: "",
              committeeMembers: [],
            });
            setError(null);
          }}
          className="px-6 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
        >
          Clear Form
        </button>
      </div>
    </form>
  );
}

