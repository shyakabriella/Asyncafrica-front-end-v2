import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { routes } from "@/lib/constants/navigation";
import type { Institution } from "@/types/institution";
import InstitutionLogo from "./InstitutionLogo";

export default function InstitutionCard({ institution }: { institution: Institution }) {
  const { id, name, logo, location, type, description, programCount } = institution;
  const facts = [type, location].filter(Boolean).join(" · ");
  return (
    <Link href={routes.institutions + "/" + encodeURIComponent(id)}
      className="ui-card home-interactive institution-card group flex h-full min-w-0 flex-col gap-3 p-4 [overflow-wrap:anywhere] hover:border-accent active:bg-background sm:p-5">
      <div className="flex items-start gap-3">
        <InstitutionLogo logo={logo} />
        <div className="min-w-0">
          <h3 className="font-semibold leading-snug text-brand sm:text-lg">{name}</h3>
          {facts && <p className="mt-1 text-sm text-muted">{facts}</p>}
        </div>
      </div>
      {description && <p className="line-clamp-3 text-sm leading-6 text-muted">{description}</p>}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-sm">
        {programCount !== undefined && <span className="text-muted">{programCount} published {programCount === 1 ? "program" : "programs"}</span>}
        <span className="font-semibold text-accent group-hover:underline">View profile <Icon name="arrow" className="inline-block size-4" /></span>
      </div>
    </Link>
  );
}
