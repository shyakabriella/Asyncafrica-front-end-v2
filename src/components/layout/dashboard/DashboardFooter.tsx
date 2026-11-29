import Link from "next/link";
import { routes } from "@/lib/constants/navigation";

export default function DashboardFooter() {
  return (
    <footer
      className="
        w-full
        border-t border-slate-200
        bg-white
        px-4 py-4
        sm:px-6
      "
    >
      <div
        className="
          mx-auto
          flex w-full max-w-7xl
          flex-col items-center
          justify-between
          gap-3
          text-center
          sm:flex-row sm:text-left
        "
      >
        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} AsyncAfrica.
          All rights reserved.
        </p>

        <nav
          aria-label="Dashboard footer navigation"
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2"
        >
          <Link
            href="/about"
            className="
              text-xs text-slate-500
              transition-colors
              hover:text-[#163B65]
              focus-visible:outline-2
              focus-visible:outline-offset-2
            "
          >
            About
          </Link>

          <Link
            href={routes.privacy}
            className="
              text-xs text-slate-500
              transition-colors
              hover:text-[#163B65]
              focus-visible:outline-2
              focus-visible:outline-offset-2
            "
          >
            Privacy
          </Link>

          <Link
            href="/terms"
            className="
              text-xs text-slate-500
              transition-colors
              hover:text-[#163B65]
              focus-visible:outline-2
              focus-visible:outline-offset-2
            "
          >
            Terms
          </Link>
        </nav>
      </div>
    </footer>
  );
}
