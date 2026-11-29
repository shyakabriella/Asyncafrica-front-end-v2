import { ButtonLink } from "@/components/ui/Button";
import CompanyInvitationList from "./CompanyInvitationList";
import { readCompanyInvitations } from "@/lib/partner/company-invitations";
import { canReissue, reissueFeedback } from "@/lib/partner/reissue-contract";
import SendPartnerInvitation from "./SendPartnerInvitation";
import { getPartnerBackend } from "@/lib/partner/backend";
import { canInvite } from "@/lib/partner/contract";
import { adminSectionPath } from "@/lib/admin/sections";
import type {
  Organization,
  OrganizationSection,
} from "@/lib/admin/organizations";

export default async function PartnerInvitationPanel({
  row,
  actorId,
  section,
  invitationPage,
}: {
  row: Organization;
  actorId: string;
  section: OrganizationSection;
  invitationPage?: string | string[];
}) {
  const page =
    typeof invitationPage === "string" &&
    /^[1-9]\d{0,5}$/.test(invitationPage)
      ? Number(invitationPage)
      : 1;

  const backend = getPartnerBackend();
  const list = await readCompanyInvitations(actorId, row.id, page);
  const eligible = canInvite(row);

  const pageLink = (next: number) =>
    adminSectionPath(section) +
    "?" +
    new URLSearchParams({
      organization: row.id,
      invitation_page: String(next),
    }).toString() +
    "#partner-invitations";

  const activeInvitation =
    list.status === "ready" &&
    list.invitations.some((invitation) =>
      ["pending", "active", "sent"].includes(invitation.status)
    );

  return (
    <section
      id="partner-invitations"
      className="mt-2"
      aria-labelledby="partner-invitations-heading"
    >
      <h4
        id="partner-invitations-heading"
        className="font-semibold text-[#163B65]"
      >
        Partner invitations
      </h4>

      {row.ownerId !== null ? (
        <p className="mt-3 text-sm text-emerald-700">
          Partner account linked. Invitation links are no longer needed.
        </p>
      ) : (
        <>
          {list.status === "ready" ? (
            <>
              {list.disabled && (
                <p className="mt-2 text-sm text-muted">
                  {reissueFeedback.disabled}
                </p>
              )}

              <CompanyInvitationList
                section={section}
                organization={row.id}
                page={page}
                invitations={list.invitations.map((invitation) => ({
                  ...invitation,
                  eligible:
                    !list.disabled &&
                    canReissue(row, invitation) &&
                    invitation.recipient.trim().toLowerCase() ===
                      row.email.trim().toLowerCase(),
                }))}
              />

              {(page > 1 || list.hasMore) && (
                <nav
                  aria-label="Invitation pages"
                  className="mt-3 flex flex-wrap gap-2"
                >
                  {page > 1 && (
                    <ButtonLink
                      variant="secondary"
                      href={pageLink(page - 1)}
                      prefetch={false}
                    >
                      Previous
                    </ButtonLink>
                  )}
                  {list.hasMore && page < 999999 && (
                    <ButtonLink
                      variant="secondary"
                      href={pageLink(page + 1)}
                      prefetch={false}
                    >
                      Next
                    </ButtonLink>
                  )}
                </nav>
              )}
            </>
          ) : (
            <p className="mt-3 text-sm text-muted">
              {reissueFeedback[list.status]}
            </p>
          )}

          {eligible &&
            backend &&
            list.status === "ready" &&
            !list.disabled &&
            !activeInvitation && (
              <SendPartnerInvitation
                section={section}
                organizationId={row.id}
                registeredEmail={row.email}
                available
              />
            )}

          {!eligible && (
            <p className="mt-3 text-sm text-muted">
              Sending requires an active, approved organization with
              no linked owner.
            </p>
          )}
        </>
      )}
    </section>
  );
}
