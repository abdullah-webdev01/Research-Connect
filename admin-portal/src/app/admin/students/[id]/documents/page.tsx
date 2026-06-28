"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { updateDocumentPath } from "../actions";

export default function DocumentUploadPage() {
  const router = useRouter();
  const params = useParams();
  const studentId = params.id as string;
  const [uploading, setUploading] = useState(false);
  const [fileType, setFileType] = useState<"SYNOPSIS" | "THESIS">("SYNOPSIS");

  async function handleUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setUploading(true);

    const formData = new FormData(e.currentTarget);
    const file = formData.get("file") as File;

    if (!file) {
      alert("Please select a file");
      setUploading(false);
      return;
    }

    try {
      // Upload file
      const uploadFormData = new FormData();
      uploadFormData.append("file", file);
      uploadFormData.append("studentId", studentId);
      uploadFormData.append("fileType", fileType);

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: uploadFormData,
      });

      if (!uploadRes.ok) {
        throw new Error("Upload failed");
      }

      const uploadData = await uploadRes.json();

      // Update database
      const result = await updateDocumentPath(
        studentId,
        fileType,
        uploadData.filePath,
        uploadData.fileName
      );

      if (result.error) {
        throw new Error(result.error);
      }

      alert("Document uploaded successfully!");
      router.push(`/admin/students/${studentId}`);
      router.refresh();
    } catch (error) {
      console.error("Upload error:", error);
      alert("Failed to upload document");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <h2 className="text-xl font-semibold mb-4">Upload Document</h2>
      <form onSubmit={handleUpload} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Document Type</label>
          <select
            value={fileType}
            onChange={(e) => setFileType(e.target.value as "SYNOPSIS" | "THESIS")}
            className="w-full border rounded p-2"
            required
          >
            <option value="SYNOPSIS">Synopsis</option>
            <option value="THESIS">Thesis</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Select File</label>
          <input
            type="file"
            name="file"
            accept=".pdf,.doc,.docx"
            className="w-full border rounded p-2"
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            Accepted formats: PDF, DOC, DOCX
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={uploading}
            className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
          >
            {uploading ? "Uploading..." : "Upload"}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="px-4 py-2 border rounded"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

