import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import { TrainerRecord } from "@/components/dashboard/trainer/TrainerRecords";
import { canAccessDashboard } from "@/lib/auth/permissions";
import { readTrainerProgram, trainerSectionPath } from "@/lib/trainer/service";

export const metadata: Metadata = { title: "Assigned Training Program" };

async function Page({ params }: PageProps<"/dashboard/trainer/programs/[id]">) {
  const result = await readTrainerProgram((await params).id);
  if (result.status === "ready" && !result.data.item) notFound();
  const item = result.status === "ready" ? result.data.item : null;
  return <div className="grid gap-4">
    <Link href={trainerSectionPath("programs")} prefetch={false} className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline">Back to programs</Link>
    <SectionHeading as="h1" title="Assigned training program" />
    {item && result.status === "ready" && result.data.user ? <>
      <TrainerRecord row={item} />
      <nav aria-label="Assigned program resources" className="flex flex-wrap gap-2">
        {([["schedule", "Sessions"], ["students", "Students"], ["attendance", "Student attendance"], ["progress", "Progress"], ["materials", "Materials"]] as const).map(([section, label]) => {
          const path = trainerSectionPath(section);
          return result.data.user && canAccessDashboard(result.data.user, path) && <Link key={section} prefetch={false}
            href={{ pathname: path, query: { assignment: item.assignmentId } }} className="ui-button ui-button-secondary">{label}</Link>;
        })}
      </nav>
    </> : <EmptyState title="Program unavailable" description="This program could not be loaded with your current assignment access." />}
  </div>;
}

export default protectDashboard("/dashboard/trainer/programs", Page);
