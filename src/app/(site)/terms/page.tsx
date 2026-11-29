import type { Metadata } from "next";
import LegalPageLayout from "@/components/legal/LegalPageLayout";
import { terms } from "@/data/terms";

export const metadata: Metadata = {
  title: "Terms of Use Draft",
  description: "Review the draft terms for using AsyncAfrica and participating in its training and internship marketplace.",
  robots: { index: false },
};

export default function Page() {
  return <LegalPageLayout title="Terms of use"
    description="Draft terms covering use of the marketplace, listings and applications." sections={terms} />;
}
