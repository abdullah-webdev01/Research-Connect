import prisma from "@/lib/prisma";
import Link from "next/link";
import RecentActivity from "./RecentActivity";

export default async function AdminDashboardPage() {
  const now = new Date();
  const inFourWeeks = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 28);

  const [
    students,
    supervisors,
    programs,
    cohorts,
    theses,
    pendingSynopsis,
    pendingThesis,
    activeStudents,
    pendingSynopsisTitleSupervisor,
    pendingThesisTitleSupervisor,
    pendingSynopsisTitleAdmin,
    pendingThesisTitleAdmin,
    upcomingMilestones,
    overdueMilestones,
  ] = await Promise.all([
    prisma.student.count(),
    prisma.supervisor.count(),
    prisma.program.count(),
    prisma.cohort.count(),
    prisma.thesis.count(),
    prisma.thesis.count({ where: { synopsisFile: { not: null }, synopsisVerified: false } }),
    prisma.thesis.count({ where: { thesisFile: { not: null }, thesisVerified: false } }),
    prisma.student.count({ where: { status: "ACTIVE" } }),
    prisma.thesis.count({
      where: {
        AND: [
          { synopsisTitleSupervisorApproved: false },
          {
            OR: [
              { proposedSynopsisTitle: { not: null } },
              { synopsisTitleAssignedBySupervisor: { not: null } },
            ],
          },
        ],
      },
    }),
    prisma.thesis.count({
      where: {
        AND: [
          { thesisTitleSupervisorApproved: false },
          {
            OR: [
              { proposedThesisTitle: { not: null } },
              { thesisTitleAssignedBySupervisor: { not: null } },
            ],
          },
        ],
      },
    }),
    prisma.thesis.count({
      where: {
        synopsisTitleSupervisorApproved: true,
        synopsisTitleAdminApproved: false,
      },
    }),
    prisma.thesis.count({
      where: {
        thesisTitleSupervisorApproved: true,
        thesisTitleAdminApproved: false,
      },
    }),
    prisma.milestone.count({
      where: {
        dueDate: {
          gte: now,
          lte: inFourWeeks,
        },
        submittedAt: null,
      },
    }),
    prisma.milestone.count({
      where: {
        dueDate: {
          lt: now,
        },
        submittedAt: null,
      },
    }),
  ]);

  const cards = [
    { label: "Total Students", value: students, link: "/admin/students" },
    { label: "Active Students", value: activeStudents, link: "/admin/students" },
    { label: "Supervisors", value: supervisors, link: "/admin/supervisors" },
    { label: "Programs", value: programs, link: "/admin/programs" },
    { label: "Cohorts", value: cohorts, link: "/admin/cohorts" },
    { label: "Thesis Projects", value: theses },
    {
      label: "Upcoming Deadlines (30 days)",
      value: upcomingMilestones,
      highlight: upcomingMilestones > 0,
      link: "/admin/reports",
    },
    {
      label: "Overdue Milestones",
      value: overdueMilestones,
      highlight: overdueMilestones > 0,
      link: "/admin/reports",
    },
    {
      label: "Pending Synopsis Title (Supervisor)",
      value: pendingSynopsisTitleSupervisor,
      highlight: true,
      link: "/admin/titles/supervisor/synopsis",
    },
    {
      label: "Pending Thesis Title (Supervisor)",
      value: pendingThesisTitleSupervisor,
      highlight: true,
      link: "/admin/titles/supervisor/thesis",
    },
    {
      label: "Pending Synopsis Title (Admin)",
      value: pendingSynopsisTitleAdmin,
      highlight: true,
      link: "/admin/titles/admin/synopsis",
    },
    {
      label: "Pending Thesis Title (Admin)",
      value: pendingThesisTitleAdmin,
      highlight: true,
      link: "/admin/titles/admin/thesis",
    },
    {
      label: "Pending Synopsis Verification",
      value: pendingSynopsis,
      highlight: true,
      link: "/admin/verifications/synopsis",
    },
    {
      label: "Pending Thesis Verification",
      value: pendingThesis,
      highlight: true,
      link: "/admin/verifications/thesis",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-4">Dashboard Overview</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((c) => (
            <Link
              key={c.label}
              href={c.link || "#"}
              className={`border rounded-md p-4 bg-white hover:shadow-md transition ${
                c.highlight ? "border-orange-300 bg-orange-50" : ""
              }`}
            >
              <div className="text-sm text-gray-500">{c.label}</div>
              <div className={`text-2xl font-semibold ${c.highlight ? "text-orange-600" : ""}`}>
                {c.value}
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div className="border rounded-md p-4 bg-white">
        <h3 className="text-lg font-semibold mb-3">Recent Activity</h3>
        <RecentActivity />
      </div>
    </div>
  );
}





