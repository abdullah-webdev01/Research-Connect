import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const students = await prisma.student.findMany({
      include: {
        program: true,
        cohort: true,
        thesis: true,
        supervisors: { include: { supervisor: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    // Generate CSV
    const headers = [
      "Reg No",
      "Name",
      "Email",
      "Phone",
      "Program",
      "Cohort",
      "Supervisor",
      "Thesis Title",
      "Synopsis Status",
      "Thesis Status",
      "Status",
    ];

    const rows = students.map((s) => {
      const primarySupervisor = s.supervisors.find((ss) => ss.isPrimary)?.supervisor;
      return [
        s.regNo,
        s.name,
        s.email,
        s.phone || "",
        s.program?.name || "",
        s.cohort?.label || "",
        primarySupervisor?.name || "",
        s.thesis?.title || "",
        s.thesis?.synopsisVerified ? "Verified" : s.thesis?.synopsisFile ? "Pending" : "Not Uploaded",
        s.thesis?.thesisVerified ? "Verified" : s.thesis?.thesisFile ? "Pending" : "Not Uploaded",
        s.status,
      ];
    });

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")),
    ].join("\n");

    return new NextResponse(csvContent, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": 'attachment; filename="students-report.csv"',
      },
    });
  } catch (error) {
    console.error("CSV export error:", error);
    return NextResponse.json({ error: "Failed to generate report" }, { status: 500 });
  }
}

