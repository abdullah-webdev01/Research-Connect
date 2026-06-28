import { NextResponse } from "next/server";

export async function GET() {
  const csvContent = `regNo,name,email,phone,programName
21 arid 762,John Doe,john.doe@example.com,1234567890,MS Computer Science
21 arid 763,Jane Smith,jane.smith@example.com,0987654321,MS Software Engineering
20 arid 500,Bob Johnson,bob.johnson@example.com,,MS Computer Science`;

  return new NextResponse(csvContent, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": 'attachment; filename="students-template.csv"',
    },
  });
}

