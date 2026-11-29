import type { Institution } from "@/types/institution";
import InstitutionCard from "./InstitutionCard";

export default function InstitutionGrid({ institutions, carousel }: { institutions: Institution[]; carousel?: boolean }) {
  return (
    <ul role="list" tabIndex={carousel ? 0 : undefined} aria-label={carousel ? "Browse featured listings" : undefined}
      className={carousel ? "mobile-carousel" : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:gap-6"}>
      {institutions.map((institution) => (
        <li key={institution.id} className="min-w-0" data-reveal={carousel ? "" : undefined}><InstitutionCard institution={institution} /></li>
      ))}
    </ul>
  );
}
