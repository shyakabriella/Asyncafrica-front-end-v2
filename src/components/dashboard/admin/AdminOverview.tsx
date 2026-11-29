import Link from "next/link";

import { showMoney } from "@/lib/agent/validation";
import { adminSectionPath } from "@/lib/admin/sections";
import { readAdmin } from "@/lib/admin/service";
import { adminMetrics, adminSummary } from "@/lib/admin/summary";

const shortcuts = [
  ["users", "Users"],
  ["institutions", "Institutions"],
  ["enrollments", "Enrollments"],
  ["commission-payments", "Payments"],
  ["executive", "Executive"],
] as const;

function SectionTitle({
  title,
  detail,
}: {
  title: string;
  detail?: string;
}) {
  return (
    <div>
      <h2 className="text-sm font-bold text-[#163B65]">
        {title}
      </h2>
      {detail && (
        <p className="mt-1 text-xs text-[#94A3B8]">
          {detail}
        </p>
      )}
    </div>
  );
}

export default async function AdminOverview({
  executive = false,
}: {
  executive?: boolean;
}) {
  const result = await readAdmin(
    executive ? "executive" : "overview",
    adminSummary
  );

  const data = result.status === "ready" ? result.data : null;

  const counts =
    data?.counts ??
    Object.entries(adminMetrics).map(([key, label]) => ({
      key,
      label,
      total: undefined,
    }));

  const activity =
    data?.activity.filter(({ label }) => Boolean(label)) ?? [];

  const actions = shortcuts.filter(
    ([section]) =>
      (!executive || section !== "executive") &&
      result.user?.dashboardGrants.includes(
        adminSectionPath(section)
      )
  );

  const availableCounts = counts.filter(
    ({ total }) =>
      typeof total === "number" && Number.isFinite(total)
  );

  return (
    <div className="w-full min-w-0">

      {/* PAGE HEADING — MATCHES REFERENCE */}
      <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.17em] text-[#6377E8]">
            {executive
              ? "Executive Overview"
              : "Platform Overview"}
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#163B65]">
            Dashboard
          </h1>

          <p className="mt-1 text-sm text-[#7185A2]">
            {executive
              ? "Review platform performance and financial information."
              : "Welcome back. Here is your AsyncAfrica platform overview."}
          </p>
        </div>

        {data?.period && (
          <span className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-medium text-[#2867A8]">
            {data.period}
          </span>
        )}
      </div>

      {/* MAIN ANALYTICS CONTAINER */}
      <div className="overflow-hidden rounded-xl border border-[#E1E8F2] bg-white">

        {/* FIRST ROW: 70% / 30% */}
        <div className="grid lg:grid-cols-[minmax(0,7fr)_minmax(290px,3fr)]">

          {/* LEFT: MAIN ANALYTICS PANEL */}
          <section
            aria-labelledby="platform-activity"
            className="min-w-0 p-5 sm:p-7"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <SectionTitle
                title="Platform Activity"
                detail="Training and administration performance"
              />

              <span className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs font-semibold text-[#6377E8]">
                Overview
              </span>
            </div>

            <h3
              id="platform-activity"
              className="mt-4 text-2xl font-bold text-[#163B65]"
            >
              {availableCounts.length > 0
                ? `${availableCounts.length} indicators available`
                : "Activity overview"}
            </h3>

            <p className="mt-1 text-xs text-[#7185A2]">
              {result.status === "ready"
                ? "Available metrics from the platform"
                : "Waiting for authorized analytics data"}
            </p>

            {/* RESERVED CHART AREA */}
            <div className="relative mt-5 flex h-[290px] flex-col justify-end sm:h-[340px]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex flex-col justify-between"
              >
                {Array.from({ length: 5 }, (_, i) => (
                  <div
                    key={i}
                    className="border-t border-dashed border-[#EDF1F7]"
                  />
                ))}
              </div>

              <div className="relative z-10 flex flex-1 items-center justify-center">
                <div className="max-w-sm text-center">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    className="mx-auto mb-3 size-10 text-[#A4B6CB]"
                  >
                    <path d="M3 20V4M3 20h18M7 16l4-5 4 2 5-7" />
                  </svg>

                  <p className="text-sm font-semibold text-[#163B65]">
                    Historical activity chart
                  </p>

                  <p className="mt-2 text-xs leading-5 text-[#8293AA]">
                    A real chart will appear when the backend
                    supplies dated activity records.
                  </p>
                </div>
              </div>

              <div className="relative z-10 border-t border-[#DFE7F2]" />
            </div>

            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
              {counts.slice(0, 4).map(({ key, label, total }) => (
                <div key={key} className="flex items-center gap-2 text-xs">
                  <span className="size-2.5 rounded-full bg-[#6377E8]" />
                  <span className="text-[#7185A2]">
                    {label}:
                  </span>
                  <strong className="text-[#163B65]">
                    {typeof total === "number" && Number.isFinite(total)
                      ? total.toLocaleString("en-RW")
                      : "—"}
                  </strong>
                </div>
              ))}
            </div>
          </section>

          {/* RIGHT: DISTRIBUTION PANEL */}
          <section
            aria-labelledby="platform-distribution"
            className="min-w-0 border-t border-[#E1E8F2] p-5 sm:p-7 lg:border-l lg:border-t-0"
          >
            <SectionTitle
              title="Platform Distribution"
              detail="Training and platform categories"
            />

            <h3 id="platform-distribution" className="sr-only">
              Platform distribution
            </h3>

            <div className="flex min-h-[285px] flex-col items-center justify-center">
              {/* Neutral ring: not a fabricated data chart */}
              <div className="relative grid size-44 place-items-center rounded-full border-[22px] border-[#E9EEFA]">
                <div className="text-center">
                  <p className="text-lg font-bold text-[#163B65]">
                    —
                  </p>
                  <p className="text-[11px] text-[#94A3B8]">
                    No breakdown
                  </p>
                </div>
              </div>

              <p className="mt-6 max-w-xs text-center text-xs leading-5 text-[#8293AA]">
                Verified category totals are required
                to display a distribution chart.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-4 border-t border-[#EEF2F8] pt-5">
              {counts.slice(0, 4).map(({ key, label, total }) => (
                <div key={key}>
                  <p className="truncate text-xs font-semibold text-[#60738D]">
                    {label}
                  </p>
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    {typeof total === "number" && Number.isFinite(total)
                      ? total.toLocaleString("en-RW")
                      : "Unavailable"}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* SECOND ROW: THREE CONNECTED PANELS */}
        <div className="grid border-t border-[#E1E8F2] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1fr)]">

          {/* PERFORMANCE */}
          <section className="min-w-0 p-5 sm:p-7">
            <SectionTitle
              title="Platform Performance"
              detail="Available operational indicators"
            />

            <div className="mt-6 grid grid-cols-2 gap-3">
              {counts.slice(0, 4).map(({ key, label, total }) => (
                <div
                  key={key}
                  className="rounded-xl border border-[#EDF1F7] bg-[#FAFBFE] p-4"
                >
                  <p className="text-xs leading-5 text-[#8293AA]">
                    {label}
                  </p>
                  <p className="mt-3 text-lg font-bold tabular-nums text-[#163B65]">
                    {typeof total === "number" && Number.isFinite(total)
                      ? total.toLocaleString("en-RW")
                      : "—"}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* RECENT ACTIVITY */}
          <section className="min-w-0 border-t border-[#E1E8F2] p-5 sm:p-7 lg:border-l lg:border-t-0">
            <SectionTitle
              title="Recent Platform Activity"
              detail="Latest recorded platform updates"
            />

            {activity.length ? (
              <ul className="mt-5 divide-y divide-[#EDF1F7]">
                {activity.slice(0, 6).map(({ label, date }, index) => (
                  <li
                    key={`${index}-${label}`}
                    className="flex gap-3 py-4 first:pt-0"
                  >
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#EEF1FF] text-[#6377E8]">
                      <span aria-hidden="true" className="size-2 rounded-full bg-current" />
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#163B65]">
                        {label}
                      </p>

                      {date && (
                        <p className="mt-1 text-xs text-[#94A3B8]">
                          {date}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-6 text-sm leading-6 text-[#8293AA]">
                {data
                  ? "There are no recent platform updates for this period."
                  : "Recent activity is currently unavailable."}
              </p>
            )}
          </section>

          {/* WEEKLY / QUICK ACTIONS */}
          <section className="min-w-0 border-t border-[#E1E8F2] p-5 sm:p-7 lg:border-l lg:border-t-0">
            <SectionTitle
              title="Management Overview"
              detail="Authorized platform management tools"
            />

            <p className="mt-6 text-2xl font-bold text-[#163B65]">
              {actions.length}
              <span className="ml-2 text-sm font-medium text-[#8293AA]">
                available shortcuts
              </span>
            </p>

            {actions.length ? (
              <nav
                aria-label="Management shortcuts"
                className="mt-5 grid gap-2"
              >
                {actions.map(([section, label]) => (
                  <Link
                    key={section}
                    href={adminSectionPath(section)}
                    prefetch={false}
                    className="flex min-h-10 items-center justify-between rounded-lg border border-[#EDF1F7] px-3 py-2 text-xs font-semibold text-[#2867A8] transition-colors hover:bg-[#F4F7FA]"
                  >
                    {label}
                    <span aria-hidden="true">→</span>
                  </Link>
                ))}
              </nav>
            ) : (
              <p className="mt-5 text-sm leading-6 text-[#8293AA]">
                Additional management sections require verified access.
              </p>
            )}
          </section>
        </div>
      </div>

      {/* CEO FINANCIAL SECTION */}
      {executive && (
        <section className="mt-6 rounded-xl border border-[#E1E8F2] bg-white p-5 sm:p-7">
          <SectionTitle
            title="Financial Overview"
            detail="Authorized financial information"
          />

          {data?.financials.length ? (
            <dl className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {data.financials.map(({ label, amount }) => (
                <div
                  key={label}
                  className="rounded-xl border border-[#EDF1F7] bg-[#FAFBFE] p-4"
                >
                  <dt className="text-xs text-[#8293AA]">
                    {label}
                  </dt>
                  <dd className="mt-2 text-lg font-bold text-[#163B65]">
                    {showMoney(amount)}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-5 text-sm text-[#8293AA]">
              Financial indicators are unavailable.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
