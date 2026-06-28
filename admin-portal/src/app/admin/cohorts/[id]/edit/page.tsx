import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import EditCohortForm from "./EditCohortForm";
import DeleteCohortButton from "./DeleteCohortButton";

export default async function EditCohortPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [cohort, programs] = await Promise.all([
    prisma.cohort.findUnique({
      where: { id },
      include: { program: true },
    }),
    prisma.program.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!cohort) {
    notFound();
  }

  return (
    <>
      <EditCohortForm cohort={cohort} programs={programs} cohortId={id} />
      
      <div className="mt-8 pt-8 border-t">
        <h3 className="text-lg font-semibold mb-2 text-red-600">Danger Zone</h3>
        <DeleteCohortButton cohortId={id} />
      </div>
    </>
  );
}

