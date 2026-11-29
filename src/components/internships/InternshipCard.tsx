import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { routes } from "@/lib/constants/navigation";
import { arrangements, deadlineLabel, internshipStatus } from "@/lib/internship-directory";
import type { Internship } from "@/types/internship";

export default function InternshipCard({ item, now }: { item: Internship; now: number }) {
  const deadline = deadlineLabel(item.deadline);
  const status = internshipStatus(item, now);
  const facts = [item.location, item.duration, item.arrangement && arrangements[item.arrangement],
    item.paid === undefined ? null : item.paid ? "Paid" : "Unpaid"].filter(Boolean);
  return (
    <Link href={routes.internships + "/" + encodeURIComponent(item.id)}
      className="ui-card internship-card group flex h-full min-w-0 flex-col gap-3 p-4 [overflow-wrap:anywhere] hover:border-accent sm:p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-tint text-brand"><Icon name="work" /></span>
        <div className="min-w-0">
          {item.category && <p className="text-xs font-semibold text-accent">{item.category}</p>}
          <h3 className="text-lg font-bold leading-snug text-brand">{item.title}</h3>
          {item.company && <p className="mt-1 text-sm text-muted">{item.company.name}</p>}
        </div>
      </div>
      {facts.length > 0 && <p className="text-sm leading-6 text-muted">{facts.join(" · ")}</p>}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-sm">
        <span className="text-muted">{status === "Open" && deadline ? "Apply by " + deadline : status}</span>
        <span className="font-semibold text-accent group-hover:underline">View details <Icon name="arrow" className="inline-block size-4" /></span>
      </div>
    </Link>
  );
}
