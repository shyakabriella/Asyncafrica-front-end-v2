import Link from "next/link";

export default function AuthLinks({ links }: { links: { href: string; label: string }[] }) {
  return (
    <nav aria-label="Account navigation" className="mt-4 flex flex-wrap gap-x-5">
      {links.map(({ href, label }) => <Link key={href} href={href}
        className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4">{label}</Link>)}
    </nav>
  );
}
