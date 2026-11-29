import { routes } from "@/lib/constants/navigation";

export type Journey = {
  id: string;
  title: string;
  introduction: string;
  steps: { title: string; detail: string }[];
  links?: { label: string; href: string }[];
};

export const journeys: Journey[] = [
  {
    id: "learners", title: "Learners",
    introduction: "Use the directories to explore your options and check which opportunities are available.",
    steps: [
      { title: "Browse opportunities", detail: "Start in the training or internship directory." },
      { title: "Review the details", detail: "Check the requirements, dates and location supplied by the provider." },
      { title: "Apply when applications open", detail: "Follow the instructions on an opportunity with an active application option." },
      { title: "Look out for next steps", detail: "The institution or company may contact you directly about your application." },
    ],
    links: [
      { label: "Browse training", href: routes.training },
      { label: "Visit the internship directory", href: routes.internships },
    ],
  },
  {
    id: "training-institutions", title: "Training institutions",
    introduction: "This workflow describes how institutions will participate once onboarding is available.",
    steps: [
      { title: "Register the institution", detail: "Start the registration process when it opens." },
      { title: "Submit organization information", detail: "Provide the requested institution and public profile details." },
      { title: "Complete review", detail: "Wait for the outcome and respond if more information is requested." },
      { title: "Publish eligible training programs", detail: "Provide accurate course details, requirements and dates." },
      { title: "Manage applications and enrollment", detail: "Review applications and communicate next steps when the tools are available." },
    ],
    links: [{ label: "Visit the institution directory", href: routes.institutions }],
  },
  {
    id: "companies", title: "Companies",
    introduction: "Company onboarding, internship publishing and application management are being prepared.",
    steps: [
      { title: "Submit a company profile", detail: "Provide organization information for review once company onboarding opens." },
      { title: "Prepare an internship listing", detail: "Describe the work, requirements, location and application deadline." },
      { title: "Publish when approved", detail: "Use the publishing workflow once it is available." },
      { title: "Review applications", detail: "Communicate decisions or next steps when applicant management is supported." },
    ],
  },
];
