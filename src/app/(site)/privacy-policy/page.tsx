import type { Metadata } from "next";
import LegalPageLayout from "@/components/legal/LegalPageLayout";
import { privacyPolicy } from "@/data/privacy-policy";

export const metadata: Metadata = {
  title: "Privacy Policy Draft",
  description: "Review the draft AsyncAfrica privacy notice for marketplace visits, applications, accounts and privacy questions.",
  robots: { index: false },
};

export default function Page() {
  return <LegalPageLayout title="Privacy policy"
    description="Draft information about personal data and how marketplace services may use it." sections={privacyPolicy} />;
}
