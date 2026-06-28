import { NextResponse } from "next/server";

export async function GET() {
  const csvContent = `empNo,name,email,phone,specialization
EMP001,Dr. Alice Brown,alice.brown@example.com,1111111111,Machine Learning
EMP002,Dr. Charlie Davis,charlie.davis@example.com,2222222222,Data Science
EMP003,Dr. Eve Wilson,eve.wilson@example.com,,Artificial Intelligence`;

  return new NextResponse(csvContent, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": 'attachment; filename="supervisors-template.csv"',
    },
  });
}

