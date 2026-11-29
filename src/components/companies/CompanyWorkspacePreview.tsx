import type { ReactNode } from "react";
import SectionHeading from "@/components/ui/SectionHeading";

export default function CompanyWorkspacePreview({ title, description, children }: {
  title: string; description: string; children: ReactNode;
}) {
  return (
    <div className="grid gap-5">
      <header>
        <SectionHeading as="h1" title={title} />
        <p className="mt-2 max-w-prose text-sm leading-6 text-muted">{description}</p>
      </header>
      <p className="rounded-lg border border-line bg-tint p-3 text-sm leading-6 text-brand">
        Workflow preview. Company accounts and management tools are awaiting backend support.
      </p>
      {children}
    </div>
  );
}
