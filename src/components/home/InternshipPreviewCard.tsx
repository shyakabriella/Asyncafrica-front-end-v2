import Link from "next/link";
import type { InternshipPreview } from "@/types/internship";

export default function InternshipPreviewCard({ internship }: { internship: InternshipPreview }) {
  const { title, href, company, location } = internship;

  return (
    <Link href={href} className="ui-card home-interactive block h-full p-4 hover:border-control">
      <h3 className="break-words font-semibold text-brand">{title}</h3>
      {company && <p className="mt-2 break-words text-sm text-muted">{company}</p>}
      {location && <p className="mt-1 break-words text-sm text-muted">{location}</p>}
    </Link>
  );
}
