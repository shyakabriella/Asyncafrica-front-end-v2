import PartnerInvitationPanel from "@/components/partner/PartnerInvitationPanel";
import { ButtonLink } from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import type { AdminPageProps } from "./AdminRecords";
import OrganizationCreation from "./OrganizationCreation";
import OrganizationModeration from "./OrganizationModeration";
import { moderateOrganization } from "@/lib/admin/organization-actions";
import { readOrganization, readOrganizations } from "@/lib/admin/organization-service";
import { canModerate, organizationQuery, organizationStatuses, organizationTypes, verificationStatuses, type OrganizationSection } from "@/lib/admin/organizations";
import { adminSectionPath, adminSections } from "@/lib/admin/sections";

export default async function OrganizationDirectory({ section, searchParams }: AdminPageProps & { section: OrganizationSection }) {
  const params = await searchParams;
  const path = adminSectionPath(section);
  const { query, page, type } = organizationQuery(section, params);
  const detail = params.organization !== undefined;
  const listHref = path + "?" + query;
  const target = (name: string, value: string) => path + "?" + new URLSearchParams([...query, [name, value]]).toString();
  const result = detail ? await readOrganization(section, params.organization).catch(() => null) : null;
  const directory = detail ? null : await readOrganizations(section, params).catch(() => null);
  const row = result?.row;
  return <div className="grid gap-4 [overflow-wrap:anywhere]">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <SectionHeading as="h1" title={row?.name ?? adminSections[section]} />
      {!detail && <OrganizationCreation section={section} />}
    </div>
    {detail ? <>
      <style>{`
        @keyframes asyncOrgReveal {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (prefers-reduced-motion: no-preference) {
          .async-org-reveal {
            animation: asyncOrgReveal 380ms ease-out both;
          }
        }
      `}</style>

      <div className="async-org-reveal grid gap-5">

        <div className="flex flex-wrap items-center justify-between gap-3">
          <ButtonLink
            href={listHref}
            variant="secondary"
            className="rounded-xl"
          >
            ← Back to directory
          </ButtonLink>

          <span className="text-xs font-medium uppercase tracking-wider text-muted">
            Organization profile
          </span>
        </div>

        {row && result ? <>

          <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">

            <div className="h-2 bg-gradient-to-r from-[#163B65] via-[#2867A8] to-[#87B8ED]" />

            <div className="p-5 sm:p-7">

              <div className="flex flex-wrap items-start gap-4">

                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#EAF2FB] text-3xl font-bold text-[#163B65] ring-1 ring-[#D8E5F4]">
                  {row.name.charAt(0).toUpperCase()}
                </div>

                <div className="min-w-0 flex-1">

                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#2867A8]">
                    AsyncAfrica Partner Profile
                  </p>

                  <h2 className="mt-1 break-words text-2xl font-bold tracking-tight text-[#163B65] sm:text-3xl">
                    {row.name}
                  </h2>

                  <p className="mt-2 text-sm text-muted">
                    {organizationTypes[row.type]} · {row.country || "Rwanda"}
                  </p>

                </div>

                <div className="flex flex-wrap gap-2">

                  <span className={
                    "inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold ring-1 " +
                    (row.verification === "approved"
                      ? "bg-emerald-50 text-emerald-800 ring-emerald-200"
                      : row.verification === "rejected"
                        ? "bg-red-50 text-red-800 ring-red-200"
                        : "bg-amber-50 text-amber-800 ring-amber-200")
                  }>
                    <span className="mr-2 h-1.5 w-1.5 rounded-full bg-current" />
                    {row.verification === "approved"
                      ? "Verified partner"
                      : row.verification === "rejected"
                        ? "Verification rejected"
                        : "Awaiting verification"}
                  </span>

                </div>

              </div>

              <div className="mt-6 grid gap-3 border-t border-line pt-5 sm:grid-cols-3">

                <div className="rounded-xl bg-[#F3F7FC] p-4">
                  <p className="text-xs font-medium text-muted">
                    Organization Status
                  </p>
                  <p className="mt-1 text-base font-semibold capitalize text-[#163B65]">
                    {row.status}
                  </p>
                </div>

                <div className="rounded-xl bg-[#F3F7FC] p-4">
                  <p className="text-xs font-medium text-muted">
                    Verification
                  </p>
                  <p className="mt-1 text-base font-semibold capitalize text-[#163B65]">
                    {row.verification}
                  </p>
                </div>

                <div className="rounded-xl bg-[#F3F7FC] p-4">
                  <p className="text-xs font-medium text-muted">
                    Partner Account
                  </p>
                  <p className="mt-1 break-words text-base font-semibold text-[#163B65]">
                    {row.ownerId === null
                      ? "Not linked yet"
                      : row.ownerName || "Account linked"}
                  </p>
                </div>

              </div>

            </div>

          </section>

          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(300px,1fr)]">

            <div className="grid gap-5">

              <section className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">

                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF2FB] text-[#163B65]">
                    <span className="text-lg font-bold">i</span>
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#163B65]">
                      About {section === "companies" ? "the Company" : "the Institution"}
                    </h3>
                    <p className="text-xs text-muted">
                      Organization overview
                    </p>
                  </div>
                </div>

                <p className="whitespace-pre-line break-words text-sm leading-7 text-brand">
                  {row.description || "No organization description has been provided yet."}
                </p>

              </section>

              <section className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">

                <div className="mb-5">
                  <h3 className="text-base font-bold text-[#163B65]">
                    Contact Information
                  </h3>
                  <p className="mt-1 text-xs text-muted">
                    Registered organization contact details
                  </p>
                </div>

                <dl className="grid gap-5 sm:grid-cols-2">

                  {([
                    ["Email address", row.email],
                    ["Phone number", row.phone],
                    ["Website", row.website],
                  ] as const).map(([label, value]) => (
                    <div key={label} className="min-w-0">
                      <dt className="text-xs font-medium text-muted">
                        {label}
                      </dt>
                      <dd className="mt-1 break-all text-sm font-medium text-[#163B65]">
                        {value || "Not provided"}
                      </dd>
                    </div>
                  ))}

                </dl>

              </section>

            </div>

            <div className="grid gap-5">

              <section className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">

                <h3 className="text-base font-bold text-[#163B65]">
                  Location
                </h3>

                <p className="mt-1 text-xs text-muted">
                  Registered business address
                </p>

                <div className="mt-5 rounded-xl border border-[#DCE8F5] bg-[#F3F7FC] p-4">

                  <div className="flex items-start gap-3">

                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#2867A8]">
                      <span aria-hidden="true">⌖</span>
                    </div>

                    <div>
                      <p className="font-semibold text-[#163B65]">
                        {row.country || "Rwanda"}
                      </p>

                      <p className="mt-1 text-sm text-muted">
                        {row.city || "Rwanda administrative address registered"}
                      </p>
                    </div>

                  </div>

                </div>

              </section>

              <section className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">

                <h3 className="text-base font-bold text-[#163B65]">
                  Account Management
                </h3>

                <p className="mt-2 text-sm leading-6 text-muted">
                  {row.ownerId === null
                    ? "This organization was registered directly by AsyncAfrica. A partner account can be linked later."
                    : "This organization has a linked partner account."}
                </p>

                <div className="mt-4 rounded-xl bg-[#F3F7FC] px-4 py-3">
                  <p className="text-xs font-semibold text-[#163B65]">
                    {row.ownerId === null
                      ? "Admin-managed organization"
                      : "Partner-managed organization"}
                  </p>
                </div>

              
                <div className="mt-5 border-t border-line pt-5">
                  <PartnerInvitationPanel
                    row={row}
                    actorId={result.actorId}
                    section={section}
                    invitationPage={params.invitation_page}
                  />
                </div>

                </section>

            </div>

          </div>

          

          {(["verification", "status"] as const).some(
            (operation) => canModerate(row, result.actorId, operation)
          ) && (

            <section className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">

              <div className="flex flex-wrap items-center justify-between gap-3">

                <div>
                  <h3 className="text-base font-bold text-[#163B65]">
                    Administration & Controls
                  </h3>

                  <p className="mt-1 text-xs text-muted">
                    Manage verification and organization access
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">

                  {(["verification", "status"] as const).map(
                    (operation) => canModerate(
                      row,
                      result.actorId,
                      operation
                    ) && (

                      <OrganizationModeration
                        key={operation}
                        operation={operation}
                        status={row.status}
                        action={moderateOrganization.bind(
                          null,
                          section,
                          row.id,
                          operation
                        )}
                      />

                    )
                  )}

                </div>

              </div>

            </section>

          )}

        </> : (

          <EmptyState
            title="Organization unavailable"
            description="Check your access or return to the directory."
          />

        )}

      </div>
    </> : <>
      {directory && <dl aria-label="Directory summary" className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
        {[
          ["Matching " + (section === "companies" ? "companies" : "institutions"), directory.total],
          ["Approved on this page", directory.rows.filter((item) => item.verification === "approved").length],
          ["Pending review on this page", directory.rows.filter((item) => item.verification === "pending").length],
        ].map(([label, count]) => <div key={label} className="ui-card min-w-0 p-3">
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="mt-1 text-xl font-semibold tabular-nums text-brand">{count ?? "Unavailable"}</dd>
        </div>)}
      </dl>}
      <form action={path} aria-label="Search and filter organizations"
        className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[minmax(220px,2fr)_minmax(170px,1fr)_minmax(135px,0.8fr)_minmax(150px,0.8fr)_auto] xl:items-center">
        <input name="search" aria-label="Search organizations" placeholder="Search organizations" className="ui-control min-w-0 w-full md:col-span-2 xl:col-span-1"
          type="search" maxLength={255} defaultValue={query.get("search") ?? ""} />
        {section === "institutions" && <select name="type" aria-label="Institution type"
          className="ui-control min-w-0 w-full"
          defaultValue={type ?? ""}>
          <option value="">All institution types</option>
          {Object.entries(organizationTypes)
            .filter(([value]) => value !== "company")
            .map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
        </select>}
        {([["status", "Status", organizationStatuses], ["verification_status", "Verification", verificationStatuses]] as const).map(([name, label, options]) =>
          <select key={name} name={name} aria-label={label} className="ui-control min-w-0 w-full capitalize" defaultValue={query.get(name) ?? ""}>
            <option value="">{label}</option>{options.map((option) => <option key={option}>{option}</option>)}
          </select>)}
        <button className="ui-button ui-button-primary w-full md:w-auto xl:h-full xl:justify-self-end">Filter</button>
      </form>
      {directory?.rows.length ? <div className="grid gap-3 sm:grid-cols-2">{directory.rows.map((item) =>
        <article key={item.id} className="ui-card grid gap-2 p-4">
          <h2 className="font-semibold text-brand">{item.name}</h2>
          <p className="text-sm">{organizationTypes[item.type]} · Status {item.status} · Verification {item.verification}</p>
          {(item.ownerName || item.ownerId) && <p className="text-sm">Owner {item.ownerName || item.ownerId}</p>}
          <ButtonLink href={target("organization", item.id)} variant="secondary" prefetch={false} className="justify-self-start">View details</ButtonLink>
        </article>)}</div> : <EmptyState title={directory ? "No matching organizations" : "Directory unavailable"}
          description={directory ? "Try changing the filters." : "Try again or check your account access."} />}
      {(page > 1 || directory?.hasNext) && <nav aria-label="Organization pages" className="flex flex-wrap items-center gap-3">
        {page > 1 && <ButtonLink href={path + "?" + new URLSearchParams({ ...Object.fromEntries(query), page: String(page - 1) })} variant="secondary">Previous</ButtonLink>}
        <span>Page {page}</span>
        {directory?.hasNext && page < 999999 && <ButtonLink href={path + "?" + new URLSearchParams({ ...Object.fromEntries(query), page: String(page + 1) })} variant="secondary">Next</ButtonLink>}
      </nav>}
    </>}
  </div>;
}
