import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check if cohort has students
    const cohort = await prisma.cohort.findUnique({
      where: { id },
      include: {
        students: true,
      },
    });

    if (!cohort) {
      return NextResponse.json(
        { error: "Cohort not found" },
        { status: 404 }
      );
    }

    // Remove cohort assignment from all students in this cohort
    if (cohort.students.length > 0) {
      await prisma.student.updateMany({
        where: { cohortId: id },
        data: { cohortId: null },
      });
    }

    // Delete the cohort
    await prisma.cohort.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Delete cohort error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete cohort" },
      { status: 500 }
    );
  }
}

