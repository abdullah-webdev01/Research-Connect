import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { extractYearFromRegNo, getOrCreateCohort } from "@/lib/cohort-utils";

function parseCSV(csvText: string): string[][] {
  const lines: string[][] = [];
  let currentLine: string[] = [];
  let currentField = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentField += '"';
        i++; // Skip next quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      currentLine.push(currentField.trim());
      currentField = "";
    } else if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\n" || (char === "\r" && nextChar !== "\n")) {
        currentLine.push(currentField.trim());
        if (currentLine.length > 0 && currentLine.some((f) => f !== "")) {
          lines.push(currentLine);
        }
        currentLine = [];
        currentField = "";
      }
    } else {
      currentField += char;
    }
  }

  // Add last field and line
  if (currentField || currentLine.length > 0) {
    currentLine.push(currentField.trim());
    if (currentLine.length > 0 && currentLine.some((f) => f !== "")) {
      lines.push(currentLine);
    }
  }

  return lines;
}

function csvToObjects(csvLines: string[][]): Record<string, string>[] {
  if (csvLines.length < 2) return [];

  const headers = csvLines[0].map((h) => h.trim().toLowerCase());
  const objects: Record<string, string>[] = [];

  for (let i = 1; i < csvLines.length; i++) {
    const row = csvLines[i];
    if (row.length === 0 || row.every((cell) => cell.trim() === "")) continue;

    const obj: Record<string, string> = {};
    headers.forEach((header, idx) => {
      obj[header] = row[idx]?.trim() || "";
    });
    objects.push(obj);
  }

  return objects;
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const type = formData.get("type") as string;

    if (!file || !type) {
      return NextResponse.json({ error: "File and type are required" }, { status: 400 });
    }

    const text = await file.text();
    const csvLines = parseCSV(text);
    const rows = csvToObjects(csvLines);

    if (rows.length === 0) {
      return NextResponse.json({ error: "No data found in CSV file" }, { status: 400 });
    }

    const errors: string[] = [];
    let imported = 0;

    if (type === "students") {
      // Import students
      for (const row of rows) {
        try {
          const regNo = row.regno || row["reg no"] || "";
          const name = row.name || "";
          const email = row.email || "";
          const phone = row.phone || null;
          const programName = row.programname || row.program || "";
          const cohortLabel = row.cohortlabel || row.cohort || "";

          if (!regNo || !name || !email) {
            errors.push(`Row ${rows.indexOf(row) + 2}: Missing required fields (regNo, name, or email)`);
            continue;
          }

          // Check if student already exists
          const existing = await prisma.student.findUnique({
            where: { regNo },
          });

          if (existing) {
            errors.push(`Row ${rows.indexOf(row) + 2}: Student with regNo "${regNo}" already exists`);
            continue;
          }

          // Find or create program
          let programId: string | null = null;
          if (programName) {
            let program = await prisma.program.findFirst({
              where: { name: { contains: programName } },
            });
            
            if (!program) {
              program = await prisma.program.create({
                data: {
                  name: programName,
                  degreeLevel: "MS",
                  durationMonths: 24,
                },
              });
            }
            programId = program.id;
          }

          // Extract year from regNo and create cohort automatically
          let cohortId: string | null = null;
          const year = extractYearFromRegNo(regNo);
          if (year && programId) {
            const program = await prisma.program.findUnique({
              where: { id: programId },
            });
            if (program) {
              const cohort = await getOrCreateCohort(year, programId, program.name);
              cohortId = cohort.id;
            }
          } else if (cohortLabel && programId) {
            // Fallback to manual cohort label if year extraction fails
            const cohort = await prisma.cohort.findFirst({
              where: {
                programId,
                label: { contains: cohortLabel },
              },
            });
            if (cohort) cohortId = cohort.id;
          }

          await prisma.student.create({
            data: {
              regNo,
              name,
              email,
              phone,
              programId,
              cohortId,
              status: "ACTIVE",
            },
          });

          imported++;
        } catch (error: any) {
          errors.push(`Row ${rows.indexOf(row) + 2}: ${error.message || "Failed to import"}`);
        }
      }

      return NextResponse.json({
        success: true,
        message: `Successfully imported ${imported} student(s)`,
        imported,
        errors: errors.length > 0 ? errors : undefined,
      });
    } else if (type === "supervisors") {
      // Import supervisors
      for (const row of rows) {
        try {
          const empNo = row.empno || row["emp no"] || row["employee no"] || "";
          const name = row.name || "";
          const email = row.email || "";
          const phone = row.phone || null;
          const specialization = row.specialization || null;

          if (!empNo || !name || !email) {
            errors.push(`Row ${rows.indexOf(row) + 2}: Missing required fields (empNo, name, or email)`);
            continue;
          }

          // Check if supervisor already exists
          const existing = await prisma.supervisor.findUnique({
            where: { empNo },
          });

          if (existing) {
            errors.push(`Row ${rows.indexOf(row) + 2}: Supervisor with empNo "${empNo}" already exists`);
            continue;
          }

          await prisma.supervisor.create({
            data: {
              empNo,
              name,
              email,
              phone,
              specialization,
              active: true,
            },
          });

          imported++;
        } catch (error: any) {
          errors.push(`Row ${rows.indexOf(row) + 2}: ${error.message || "Failed to import"}`);
        }
      }

      return NextResponse.json({
        success: true,
        message: `Successfully imported ${imported} supervisor(s)`,
        imported,
        errors: errors.length > 0 ? errors : undefined,
      });
    } else {
      return NextResponse.json({ error: "Invalid type. Use 'students' or 'supervisors'" }, { status: 400 });
    }
  } catch (error: any) {
    console.error("Import error:", error);
    return NextResponse.json({ error: error.message || "Failed to import file" }, { status: 500 });
  }
}

