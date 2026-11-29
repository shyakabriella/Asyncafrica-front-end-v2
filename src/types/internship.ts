/** Public fields used by the internship preview once listings are available. */
export type InternshipPreview = {
  id: string;
  title: string;
  href: string;
  company?: string;
  location?: string;
};

export type Internship = {
  /** Public slug or numeric identifier, normalized by a verified adapter. */
  id: string;
  title: string;
  company?: { id?: string; name: string };
  location?: string;
  category?: string;
  arrangement?: "on-site" | "hybrid" | "remote";
  duration?: string;
  paid?: boolean;
  deadline?: string;
  status: "open" | "closed";
};

export type InternshipDetails = Internship & {
  description?: string;
  responsibilities?: string[];
  qualifications?: string[];
  skills?: string[];
  compensation?: { amount: number; currency: string; period?: string };
  /** An explicitly verified application website for this opportunity. */
  applicationUrl?: string;
};
