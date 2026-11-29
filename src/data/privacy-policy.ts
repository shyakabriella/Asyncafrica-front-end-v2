import type { LegalSection } from "@/components/legal/LegalPageLayout";
import { routes } from "@/lib/constants/navigation";

export const privacyPolicy: LegalSection[] = [
  {
    id: "information", title: "Information collected",
    body: "Visitors can browse the public directories without an account. The approved notice should describe any information collected when people visit the site or use accounts, applications, or contact tools. Data collected by hosting and other service providers still needs to be confirmed.",
  },
  {
    id: "purposes", title: "Purposes of processing",
    body: "The intended purposes include operating the marketplace, displaying public listings, delivering applications when submissions open, and responding to requests when contact tools are available. The approved notice should explain each purpose and the information used for it.",
  },
  {
    id: "training", title: "Training applications",
    body: "The training application workflow is designed to collect applicant contact details and agreement to application terms. Online submissions are currently unavailable. Before launch, the final notice should explain the required information, who receives it, and how the institution uses it to review an application.",
  },
  {
    id: "internships", title: "Internship applications",
    body: "Internship applications are being prepared. If submissions and CV uploads become available, applicants should be told which details and documents are needed, how to provide them, and who can access them.",
  },
  {
    id: "sharing", title: "Sharing with providers",
    body: "The relevant institution or company would need enough information to review an application. The approved notice should identify what information is shared and which organizations and service providers may receive it.",
  },
  {
    id: "accounts", title: "Account information",
    body: "Account services are under development. The final notice should explain which account and organization profile details are collected, which fields may be public, and how account information can be updated.",
  },
  {
    id: "security", title: "Security practices",
    body: "The approved notice should describe verified measures that protect applicant information, restrict access and handle security incidents. Any description of safeguards should be checked against the systems in use before publication.",
  },
  {
    id: "retention", title: "Data retention",
    body: "Retention arrangements are pending review. The approved notice should explain how long each type of information is kept or how that period is determined, including how archived records and uploaded documents are handled.",
  },
  {
    id: "rights", title: "User rights and requests",
    body: "The approved notice should explain the rights that apply, how to submit a request about personal information, and how AsyncAfrica verifies and responds to requests.",
  },
  {
    id: "cookies", title: "Cookies and analytics",
    body: "The final notice should reflect the cookies and analytics actually in use. It should explain their purposes, who provides them, and any controls visitors can use. The current deployment needs to be checked before this section is approved.",
  },
  {
    id: "contact", title: "Privacy questions",
    body: "The channel for privacy questions is pending confirmation. The contact page shows the contact options currently available.",
    link: { label: "View current contact options", href: routes.contact },
  },
];
