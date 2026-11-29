import type { Internship } from "@/types/internship";
import InternshipCard from "./InternshipCard";

export default function InternshipGrid({ internships, now, carousel }: { internships: Internship[]; now: number; carousel?: boolean }) {
  return (
    <ul role="list" tabIndex={carousel ? 0 : undefined} aria-label={carousel ? "Browse featured listings" : undefined}
      className={carousel ? "mobile-carousel" : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:gap-6"}>
      {internships.map((item) => <li className="min-w-0" data-reveal={carousel ? "" : undefined} key={item.id}><InternshipCard item={item} now={now} /></li>)}
    </ul>
  );
}
