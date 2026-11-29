import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import Image from "next/image";
import PartnerActivation from "@/components/partner/PartnerActivation";
import { getAuthBackend } from "@/lib/auth/backend";
import { readAccount } from "@/lib/auth/service";
import { getPartnerBackend } from "@/lib/partner/backend";

export const metadata: Metadata = {
  title: "Set Password | AsyncAfrica",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

async function Activation() {
  await connection();
  const auth = getAuthBackend();
  const available = Boolean(getPartnerBackend() && auth);
  const authenticated = available && auth
    ? (await readAccount(auth)).status === "authenticated"
    : false;

  return (
    <PartnerActivation
      available={available}
      authenticated={authenticated}
    />
  );
}

export default function Page() {
  return (
    <main className="flex min-h-[calc(100vh-140px)] flex-1 items-center justify-center bg-[#F4F7FB] px-4 py-10 sm:py-16">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-[#D9E4F0] bg-white shadow-xl md:grid-cols-2">

        <div className="relative hidden min-h-[580px] overflow-hidden bg-[#163B65] md:block">

          <Image
            src="/images/students-together.jpg"
            alt="AsyncAfrica learning community"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#102E51]/80 via-transparent to-transparent" />

          <div className="absolute inset-x-0 bottom-0 z-10 p-9 text-white">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/80">
              AsyncAfrica Partners
            </p>
            <h2 className="mt-3 text-3xl font-bold leading-tight">
              Your journey starts here.
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-6 text-white/90">
              Manage your institution or company, connect with opportunities,
              and grow with AsyncAfrica.
            </p>
          </div>
        </div>

        <section
          aria-labelledby="activate-heading"
          className="flex min-w-0 flex-col justify-center px-6 py-10 sm:px-10 sm:py-12"
        >
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#2867A8]">
            Partner Account Setup
          </p>

          <h1
            id="activate-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-[#163B65]"
          >
            Set Password
          </h1>

          <p className="mt-3 text-sm leading-6 text-muted">
            Welcome to AsyncAfrica. Create your password to activate
            your institution or company account.
          </p>

          <div className="mt-7">
            <Suspense
              fallback={
                <p role="status" className="text-sm text-muted">
                  Preparing secure account setup…
                </p>
              }
            >
              <Activation />
            </Suspense>
          </div>

          <p className="mt-8 border-t border-[#E1E8F2] pt-5 text-xs leading-5 text-muted">
            For your security, use only the invitation link sent by
            AsyncAfrica to your registered email.
          </p>
        </section>
      </div>
    </main>
  );
}
