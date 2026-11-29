import type { ReactNode } from "react";
import SectionHeading from "@/components/ui/SectionHeading";

export default function InternshipApplication({ children }: { children?: ReactNode }) {
  return (
    <section id="internship-application" tabIndex={-1} className="ui-card scroll-mt-4 p-4 sm:p-6">
      <SectionHeading title="How to apply" />
      {children ?? <p className="mt-2 text-sm leading-6 text-muted">Applications are currently unavailable for this internship.</p>}
    </section>
  );
}
