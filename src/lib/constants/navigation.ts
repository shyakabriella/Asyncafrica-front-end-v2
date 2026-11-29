export const routes = {
  home: "/",
  training: "/training",
  internships: "/internships",
  companies: "/companies",
  institutions: "/institutions",
  about: "/about",
  contact: "/contact",
  support: "/support",
  faq: "/faq",
  howItWorks: "/how-it-works",
  privacy: "/privacy-policy",
  terms: "/terms",
  login: "/login",
  account: "/account",
  register: "/register",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
} as const;

export const marketplaceNavigation = [
  { label: "Home", href: routes.home, icon: "home" },
  { label: "Training", href: routes.training, icon: "training" },
  { label: "Internships", href: routes.internships, icon: "work" },
  { label: "Institutions", href: routes.institutions, icon: "building" },
] as const;

export const informationNavigation = [
  { label: "About Us", href: routes.about },
  { label: "Contact", href: routes.contact },
] as const;

export const footerInformationNavigation = [
  ...informationNavigation,
  { label: "FAQ", href: routes.faq },
  { label: "Support", href: routes.support },
  { label: "How It Works", href: routes.howItWorks },
] as const;

export const legalNavigation = [
  { label: "Privacy Policy", href: routes.privacy },
  { label: "Terms of Use", href: routes.terms },
] as const;

export const publicNavigation = [...marketplaceNavigation, ...informationNavigation];
export const organizationAction = {
  label: "For Organizations",
  href: `${routes.contact}#organizations`,
};

export function currentLink(pathname: string, href: string, includeDescendants = true) {
  if (pathname === href) return "page";
  if (includeDescendants && href !== "/" && pathname.startsWith(`${href}/`)) return "location";
}
