import type { ApplicationRequest, ApplicationResult } from "@/types/application";
import type { TrainingProgram, TrainingProgramDetails } from "@/types/training";

/**
 * A verified adapter must normalize the public response, enforce publication
 * rules and return the complete searchable catalog. Return null from detail
 * only for a confirmed missing or nonpublic program. Throw for service failures.
 */
export type TrainingSource = {
  catalog(): Promise<TrainingProgram[]>;
  detail(identifier: string): Promise<TrainingProgramDetails | null>;
  applications?: {
    termsUrl: string;
    submit(request: ApplicationRequest): Promise<ApplicationResult>;
  };
};

export function getTrainingSource(): TrainingSource | null {
  // Configure an adapter after the trusted origin, response schemas and
  // publication rules have been verified. Application consent is a separate gate.
  return null;
}
