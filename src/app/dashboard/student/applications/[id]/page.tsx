import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import { sectionPath, studentApplication } from "@/lib/student/service";
import { studentDate } from "@/lib/student/validation";

export const metadata: Metadata = { title: "Training Application" };

async function Page({ params }: PageProps<"/dashboard/student/applications/[id]">) {
  const result = await studentApplication((await params).id);
  if (result.status === "ready" && !result.data) notFound();
  const item = result.status === "ready" ? result.data : null;
  return <div className="grid gap-4 [overflow-wrap:anywhere]">
    <Link href={sectionPath("applications")} prefetch={false} className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline">Back to training applications</Link>
    <SectionHeading as="h1" title={item?.title ?? "Training application"} />
    {item ? <>
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        {[["Institution", item.provider], ["Reference", item.reference], ["Status", item.status], ["Submitted", item.date && studentDate(item.date)]].map(([label, value]) => value && (
          <div key={label} className="ui-card p-3"><dt className="font-semibold text-brand">{label}</dt><dd className="mt-1 text-muted">{value}</dd></div>
        ))}
      </dl>
      {item.description && <p className="whitespace-pre-line text-sm leading-6 text-muted">{item.description}</p>}
      {!!item.events?.length && <section>
        <SectionHeading title="Application history" />
        <ol className="mt-3 grid gap-2">
          {item.events.map(({ label, date }, i) => <li key={i} className="border-l-2 border-line pl-3 text-sm"><time dateTime={date} className="text-muted">{studentDate(date)}</time><p className="font-semibold text-brand">{label}</p></li>)}
        </ol>
      </section>}
    </> : <EmptyState title="Application details are unavailable" description={result.status === "error" ? "Please try again later." : "Application details will appear when supported by the account service."} />}
  </div>;
}

// Detail access uses the exact applications grant and a separate record ownership check.
export default protectDashboard(sectionPath("applications"), Page);
