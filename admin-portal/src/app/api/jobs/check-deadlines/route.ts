import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { notifyDeadlinePassed } from "@/lib/email";

export async function GET() {
  const now = new Date();
  const yesterday = new Date(now.getTime() - 1000 * 60 * 60 * 24);

  // Find milestones that became overdue in the last 24 hours and are still not submitted
  const overdueMilestones = await prisma.milestone.findMany({
    where: {
      dueDate: {
        lt: now,
        gte: yesterday,
      },
      submittedAt: null,
    },
    include: {
      thesis: {
        include: {
          student: true,
        },
      },
    },
  });

  if (overdueMilestones.length === 0) {
    return NextResponse.json({ success: true, checked: 0, message: "No newly overdue milestones" });
  }

  const admins = await prisma.user.findMany({
    where: { role: "ADMIN" },
    select: { email: true },
  });

  for (const milestone of overdueMilestones) {
    const thesis = milestone.thesis;
    const student = thesis.student;

    if (!student) continue;

    // Email to student (if email exists)
    if (student.email) {
      await notifyDeadlinePassed(
        student.email,
        "Student",
        student.name,
        thesis.title,
        milestone.name,
        milestone.dueDate
      );
    }

    // Email to all admins
    for (const admin of admins) {
      if (!admin.email) continue;
      await notifyDeadlinePassed(
        admin.email,
        "Admin",
        student.name,
        thesis.title,
        milestone.name,
        milestone.dueDate
      );
    }
  }

  return NextResponse.json({
    success: true,
    checked: overdueMilestones.length,
  });
}

