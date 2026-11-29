import type { LegalSection } from "@/components/legal/LegalPageLayout";
import { routes } from "@/lib/constants/navigation";

export const terms: LegalSection[] = [
  {
    id: "purpose", title: "Platform purpose",
    body: "AsyncAfrica is intended to help people in Rwanda discover training from institutions and internships from companies. Providers are responsible for the training or workplace experience they offer.",
  },
  {
    id: "users", title: "User responsibilities",
    body: "Visitors are expected to use the marketplace responsibly and consider whether an opportunity fits their needs. Check details with the provider when they affect your decision to apply.",
  },
  {
    id: "providers", title: "Provider responsibilities",
    body: "Participating organizations would be expected to supply accurate public profile information, maintain their listings, and communicate with applicants through the agreed channels.",
  },
  {
    id: "training", title: "Training listings",
    body: "Training listings should clearly describe the program, requirements, dates, location and any fees the provider discloses. Institutions should update information when it changes.",
  },
  {
    id: "internships", title: "Internship listings",
    body: "Internship listings should describe the role, requirements, work arrangement, deadline and any disclosed compensation. Company onboarding and publishing are being prepared.",
  },
  {
    id: "applications", title: "Application accuracy",
    body: "When submissions open, applicants should provide accurate information and use documents they are entitled to share. Providers make decisions about admission, selection and next steps.",
  },
  {
    id: "accounts", title: "Account security",
    body: "When accounts become available, people should protect their sign-in details and use the approved support channel to report suspected unauthorized access. Account procedures remain pending.",
  },
  {
    id: "misuse", title: "Prohibited misuse",
    body: "The proposed terms should address impersonation, misleading listings, harassment, spam, attempts to gain unauthorized access, and misuse of personal or applicant information.",
  },
  {
    id: "content", title: "Intellectual property",
    body: "Providers should have permission to share the text, logos and images they submit. The final terms should explain who owns material on the platform and how it may be used.",
  },
  {
    id: "availability", title: "Service limitations",
    body: "Listings and submission tools depend on service and provider availability. Providers make application decisions. An application receipt confirms delivery to the service.",
  },
  {
    id: "support", title: "Complaints and support",
    body: "The approved terms should explain how to raise a marketplace concern or report a listing. The contact page shows the help resources currently available.",
    link: { label: "View help and contact options", href: routes.contact },
  },
  {
    id: "updates", title: "Updates to the terms",
    body: "The final terms should explain how changes are communicated and when they take effect. Publication and version details are pending approval.",
  },
];
