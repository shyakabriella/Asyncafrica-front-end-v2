import { routes } from "@/lib/constants/navigation";

export type FaqItem = {
  question: string;
  answer: string;
  link?: { label: string; href: string };
};

export const faq: { id: string; title: string; items: FaqItem[] }[] = [
  {
    id: "general", title: "General questions", items: [
      { question: "What is AsyncAfrica?", answer: "AsyncAfrica is a marketplace for people in Rwanda to explore training from institutions and internships from companies. You can visit the public directories without an account." },
    ],
  },
  {
    id: "training", title: "Training opportunities", items: [
      { question: "Where can I find training programs?", answer: "Start in the training directory. Listings and search results depend on the availability of the training catalog.",
        link: { label: "Visit the training directory", href: routes.training } },
      { question: "Where can I check course requirements and fees?", answer: "When a program is listed, its detail page shows the information supplied by the provider. If a course detail is missing, confirm it with the institution before making plans." },
    ],
  },
  {
    id: "internships", title: "Internship opportunities", items: [
      { question: "Can I apply for an internship through AsyncAfrica?", answer: "Internship listings and applications are being prepared. The directory shows the current availability.",
        link: { label: "Visit the internship directory", href: routes.internships } },
    ],
  },
  {
    id: "applications", title: "Applications", items: [
      { question: "How do I apply for a training program?", answer: "Open the program details and check the application section. Submit an application only when the program offers an active application option and you have reviewed the terms. Online submissions are currently unavailable." },
      { question: "What happens after an application is received?", answer: "When applications are available, a receipt confirms that the submission reached the service. The provider reviews the application and may contact you about its decision or next steps." },
    ],
  },
  {
    id: "institutions", title: "Training institutions", items: [
      { question: "How can a training institution take part?", answer: "The planned process is to submit institution details for review, then publish eligible programs when onboarding and publishing are available.",
        link: { label: "See the institution workflow", href: routes.howItWorks + "#training-institutions" } },
    ],
  },
  {
    id: "companies", title: "Companies", items: [
      { question: "Can my company publish an internship?", answer: "Company onboarding, internship publishing and applicant management are awaiting backend support.",
        link: { label: "See the planned company workflow", href: routes.howItWorks + "#companies" } },
    ],
  },
  {
    id: "accounts-support", title: "Accounts and support", items: [
      { question: "Can I create an account or reset a password?", answer: "Account services are under development. You can browse the public marketplace without signing in." },
      { question: "Where can I get help?", answer: "The contact page shows current contact options and links to help resources. Direct messages and support chat are currently unavailable.",
        link: { label: "See contact and help options", href: routes.contact } },
    ],
  },
];
