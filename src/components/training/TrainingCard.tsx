import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { formatTrainingPrice } from "@/lib/api/training";
import { routes } from "@/lib/constants/navigation";
import type { TrainingProgram } from "@/types/training";
import TrainingCardImage from "./TrainingCardImage";

export default function TrainingCard({ program, heading: Heading = "h2" }: { program: TrainingProgram; heading?: "h2" | "h3" }) {
  const price = formatTrainingPrice(program.price);

  return (
    <Link href={routes.training + "/" + encodeURIComponent(program.identifier)}
      className="ui-card training-card group flex h-full min-w-0 flex-col hover:border-accent">
      <div className="overflow-hidden rounded-t-[inherit]"><TrainingCardImage image={program.image} /></div>
      <div className="flex flex-1 flex-col gap-2 p-4 [overflow-wrap:anywhere] sm:p-5">
        {program.category && <p className="text-sm font-medium text-accent">{program.category}</p>}
        <Heading className="text-lg font-semibold leading-snug text-brand">{program.title}</Heading>
        {program.institution && <p className="text-sm text-muted">{program.institution.name}</p>}
        {[program.location, program.duration].some(Boolean) && (
          <p className="text-sm text-muted">{[program.location, program.duration].filter(Boolean).join(" · ")}</p>
        )}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-sm font-semibold">
          {price && <span className="text-brand">{price}</span>}
          <span className="text-accent group-hover:underline">View details <Icon name="arrow" className="inline-block size-4" /></span>
        </div>
      </div>
    </Link>
  );
}
