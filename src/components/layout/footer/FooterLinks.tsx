import Link from "next/link";
import { footerInformationNavigation, legalNavigation, marketplaceNavigation } from "@/lib/constants/navigation";

const groups = [
  { label: "Explore", links: marketplaceNavigation.slice(1) },
  { label: "AsyncAfrica", links: footerInformationNavigation },
  { label: "Legal", links: legalNavigation },
];

export default function FooterLinks() {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6">
      {groups.map(({ label, links }) => (
        <nav key={label} aria-label={`Footer: ${label}`}>
          <h2 className="text-sm font-semibold">{label}</h2>
          <ul className="mt-2">
            {links.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className="inline-flex min-h-11 items-center text-sm text-blue-100 underline-offset-4 hover:text-white hover:underline">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ))}
    </div>
  );
}
