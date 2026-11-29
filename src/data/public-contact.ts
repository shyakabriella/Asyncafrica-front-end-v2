export type PublicContact = {
  email?: string;
  phone?: { href: string; label: string };
  location?: string;
};

/** Add only contact details verified for public use by AsyncAfrica. */
export const publicContact: PublicContact = {};
