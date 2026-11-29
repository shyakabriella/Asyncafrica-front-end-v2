import SectionHeading from "@/components/ui/SectionHeading";
import TrainingApplicationForm from "./TrainingApplicationForm";
import { applyForTraining } from "@/lib/api/training-actions";

export default function TrainingApplication({ identifier, termsUrl }: { identifier: string; termsUrl?: string }) {
  return (
    <section id="training-application" tabIndex={-1} className="ui-card scroll-mt-4 p-4 sm:p-6">
      <SectionHeading title="Apply for this program" />
      {termsUrl ? (
        <>
          <p className="mt-2 text-sm leading-6 text-muted">
            The training institution can use these details to contact you about your application.
          </p>
          <TrainingApplicationForm termsUrl={termsUrl} submit={applyForTraining.bind(null, identifier)} />
        </>
      ) : (
        <p className="mt-2 text-sm leading-6 text-muted">Online applications are currently unavailable for this program.</p>
      )}
    </section>
  );
}
