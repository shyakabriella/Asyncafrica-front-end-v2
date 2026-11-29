import type { Internship } from "./internship";

export type CompanyProfile = {
  id: string;
  name: string;
  description?: string;
  industry?: string;
  location?: string;
  website?: string;
  logo?: { url: string; alt?: string };
  internships: Internship[];
};
