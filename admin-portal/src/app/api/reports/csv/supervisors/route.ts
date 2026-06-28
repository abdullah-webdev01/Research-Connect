import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const supervisors = await prisma.supervisor.findMany({
      include: {
        students: {
          include: { student: true },
        },
      },
      orderBy: { name: "asc" },
    });

    const headers = ["Emp No", "Name", "Email", "Phone", "Specialization", "Active", "Students Count"];

    const rows = supervisors.map((s) => [
      s.empNo,
      s.name,
      s.email,
      s.phone || "",
      s.specialization || "",
      s.active ? "Yes" : "No",
      s.students.length.toString(),
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")),
    ].join("\n");

    return new NextResponse(csvContent, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": 'attachment; filename="supervisors-report.csv"',
      },
    });
  } catch (error) {
    console.error("CSV export error:", error);
    return NextResponse.json({ error: "Failed to generate report" }, { status: 500 });
  }
}

