import prisma from "@/lib/prisma";
import NewCohortForm from "./NewCohortForm";

export default async function NewCohortPage() {
  const programs = await prisma.program.findMany({
    orderBy: { name: "asc" },
  });

  return <NewCohortForm programs={programs} />;
}
