import prisma from "@/lib/prisma";
import Link from "next/link";

export default async function RecentActivity() {
  const [recentStudents, recentTheses, recentVerifications] = await Promise.all([
    prisma.student.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { program: true },
    }),
    prisma.thesis.findMany({
      orderBy: { updatedAt: "desc" },
      take: 5,
      include: { student: true },
    }),
    prisma.thesis.findMany({
      where: {
        OR: [
          { synopsisVerifiedAt: { not: null } },
          { thesisVerifiedAt: { not: null } },
        ],
      },
      orderBy: [
        { synopsisVerifiedAt: "desc" },
        { thesisVerifiedAt: "desc" },
      ],
      take: 5,
      include: { student: true },
    }),
  ]);

  const activities: Array<{
    type: string;
    message: string;
    link: string;
    time: Date;
  }> = [];

  recentStudents.forEach((s) => {
    activities.push({
      type: "student",
      message: `New student registered: ${s.name} (${s.regNo})`,
      link: `/admin/students/${s.id}`,
      time: s.createdAt,
    });
  });

  recentTheses.forEach((t) => {
    if (t.synopsisFile && !t.synopsisVerified) {
      activities.push({
        type: "document",
        message: `Synopsis uploaded by ${t.student.name}`,
        link: `/admin/students/${t.studentId}`,
        time: t.updatedAt,
      });
    }
    if (t.thesisFile && !t.thesisVerified) {
      activities.push({
        type: "document",
        message: `Thesis uploaded by ${t.student.name}`,
        link: `/admin/students/${t.studentId}`,
        time: t.updatedAt,
      });
    }
  });

  recentVerifications.forEach((t) => {
    if (t.synopsisVerifiedAt) {
      activities.push({
        type: "verification",
        message: `Synopsis verified for ${t.student.name}`,
        link: `/admin/students/${t.studentId}`,
        time: t.synopsisVerifiedAt,
      });
    }
    if (t.thesisVerifiedAt && (!t.synopsisVerifiedAt || t.thesisVerifiedAt > t.synopsisVerifiedAt)) {
      activities.push({
        type: "verification",
        message: `Thesis verified for ${t.student.name}`,
        link: `/admin/students/${t.studentId}`,
        time: t.thesisVerifiedAt,
      });
    }
  });

  activities.sort((a, b) => b.time.getTime() - a.time.getTime());
  const recentActivities = activities.slice(0, 10);

  if (recentActivities.length === 0) {
    return <p className="text-sm text-gray-500">No recent activity</p>;
  }

  return (
    <div className="space-y-2">
      {recentActivities.map((activity, idx) => (
        <div key={idx} className="flex items-start gap-2 text-sm">
          <span className="text-gray-400">
            {activity.type === "student" ? "👤" : activity.type === "document" ? "📄" : "✓"}
          </span>
          <div className="flex-1">
            <Link href={activity.link} className="text-blue-600 hover:underline">
              {activity.message}
            </Link>
            <span className="text-gray-400 ml-2">
              {new Date(activity.time).toLocaleDateString()}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

