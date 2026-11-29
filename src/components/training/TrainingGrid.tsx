import type { TrainingProgram } from "@/types/training";
import TrainingCard from "./TrainingCard";

export default function TrainingGrid({ programs, heading, carousel }: { programs: TrainingProgram[]; heading?: "h2" | "h3"; carousel?: boolean }) {
  return (
    <ul role="list" tabIndex={carousel ? 0 : undefined} aria-label={carousel ? "Browse featured listings" : undefined}
      className={carousel ? "mobile-carousel" : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:gap-6"}>
      {programs.map((program) => (
        <li key={program.identifier} className="min-w-0" data-reveal={carousel ? "" : undefined}><TrainingCard program={program} heading={heading} /></li>
      ))}
    </ul>
  );
}
