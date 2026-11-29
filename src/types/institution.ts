export type Institution = {
  id: string;
  name: string;
  description?: string;
  type?: string;
  location?: string;
  fields: string[];
  logo?: { src: string; alt?: string };
  website?: string;
  /** Only contact details explicitly intended for public display. */
  email?: string;
  phone?: string;
  /** A count of eligible published programs, when verified. */
  programCount?: number;
};
