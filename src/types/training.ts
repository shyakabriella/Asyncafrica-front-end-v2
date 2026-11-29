export type TrainingProgram = {
  /** The public route identifier, as confirmed by the source adapter. */
  identifier: string;
  title: string;
  institution?: { name: string; profileId?: string; description?: string };
  location?: string;
  duration?: string;
  category?: string;
  format?: string;
  level?: string;
  price?: { amount: number; currency: string };
  image?: { src: string; alt?: string };
};

export type TrainingProgramDetails = TrainingProgram & {
  description?: string;
  dates?: string[];
  curriculum?: string[];
  /** Present only when applications are open and this identifier is accepted for submission. */
  applicationProgramId?: string | number;
};
