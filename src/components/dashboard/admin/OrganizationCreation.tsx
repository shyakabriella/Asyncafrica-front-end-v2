"use client";

import {
  useId,
  useRef,
  useState,
  type FormEvent,
} from "react";

import Button, { ButtonLink } from "@/components/ui/Button";

import {
  organizationTypes,
  type Organization,
  type OrganizationSection,
} from "@/lib/admin/organizations";

import {
  registrationFields,
  registrationPayload,
  institutionTypes,
  type RegistrationErrors,
} from "@/lib/admin/organization-registration";

import {
  registerOrganization,
} from "@/lib/admin/organization-actions";

import {
  addressLevels,
  type AddressSelection,
} from "@/lib/admin/rwanda-address";

import {
  adminSectionPath,
} from "@/lib/admin/sections";

import RwandaAddressSelector from "./RwandaAddressSelector";

type FieldName =
  | "name"
  | "email"
  | "phone"
  | "website"
  | "additional_address";

const controlClass =
  "ui-control w-full min-w-0 rounded-lg " +
  "border border-line bg-white " +
  "px-3 py-2.5 text-sm font-normal " +
  "text-brand outline-none " +
  "focus:border-[#2867A8] " +
  "focus:ring-2 focus:ring-[#2867A8]/15 " +
  "aria-[invalid=true]:border-red-500";

function SectionHeading({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-4 flex items-start gap-3 border-b border-line pb-3">
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center
        rounded-lg bg-[#EAF2FB] text-sm font-bold text-[#2867A8]"
      >
        {number}
      </span>

      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-[#163B65] sm:text-base">
          {title}
        </h3>
        <p className="mt-0.5 text-xs leading-5 text-muted">
          {description}
        </p>
      </div>
    </div>
  );
}

export default function OrganizationCreation({
  section,
}: {
  section: OrganizationSection;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const submitting = useRef(false);

  const titleId = useId();
  const descriptionId = useId();

  const [opened, setOpened] = useState(false);
  const [address, setAddress] = useState<AddressSelection>({});
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [created, setCreated] = useState<Organization>();

  const company = section === "companies";
  const title = company
    ? "Register Company"
    : "Register Institution";

  const addressComplete = addressLevels.every(
    ({ field }) => Boolean(address[field])
  );

  function openDialog() {
    setError("");
    setErrors({});
    setOpened(true);
    dialog.current?.showModal();
  }

  function closeDialog() {
    if (!submitting.current) {
      dialog.current?.close();
    }
  }

  function normalizeWebsite(input: HTMLInputElement) {
    if (input.name !== "website") return;

    const value = input.value.trim();

    if (!value) return;

    // Support common website entries without a protocol.
    if (
      !/^https?:\/\//i.test(value) &&
      !/^[a-z][a-z0-9+.-]*:\/\//i.test(value)
    ) {
      input.value = `https://${value}`;
    }
  }

  function field(
    name: FieldName,
    label: string,
    type: string,
    options?: {
      required?: boolean;
      placeholder?: string;
    }
  ) {
    return (
      <label
        key={name}
        className="flex min-w-0 flex-col gap-1.5"
      >
        <span className="text-sm font-medium text-[#163B65]">
          {label}
          {options?.required && (
            <span className="ml-1 text-red-600" aria-hidden="true">
              *
            </span>
          )}
        </span>

        <input
          className={controlClass}
          name={name}
          type={type}
          maxLength={registrationFields[name]}
          required={options?.required}
          placeholder={options?.placeholder}
          autoComplete={
            name === "email"
              ? "email"
              : name === "phone"
                ? "tel"
                : name === "website"
                  ? "url"
                  : "off"
          }
          inputMode={name === "website" ? "url" : undefined}
          aria-invalid={Boolean(errors[name])}
        />

        {errors[name] && (
          <span className="text-xs text-red-600" role="alert">
            {errors[name]}
          </span>
        )}
      </label>
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting.current) return;

    const form = event.currentTarget;

    const website = form.elements.namedItem("website");

    if (website instanceof HTMLInputElement) {
      normalizeWebsite(website);
    }

    const data = new FormData(form);
    const validated = registrationPayload(section, data);

    if (!validated.payload) {
      setErrors(validated.errors);
      setError("Please check the required fields and highlighted errors.");
      return;
    }

    submitting.current = true;
    setPending(true);
    setError("");
    setErrors({});

    try {
      const result = await registerOrganization(section, data);

      if (result.row) {
        setCreated(result.row);
        form.reset();
        setAddress({});
        dialog.current?.close();
      } else {
        setError(
          result.error ??
          "Registration was not confirmed by Laravel."
        );
        setErrors(result.errors ?? {});
      }
    } catch {
      setError(
        "Registration could not be confirmed. " +
        "Check the organization directory before retrying."
      );
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  return (
    <>
      <Button onClick={openDialog}>
        <span aria-hidden="true">+</span> {title}
      </Button>

      {created && (
        <div
          className="col-span-full flex w-full flex-wrap items-center
          gap-3 rounded-lg border border-line bg-tint p-3"
        >
          <p
            role="status"
            className="min-w-0 flex-1 break-words text-sm text-brand"
          >
            <strong>{created.name}</strong> registered.
            Pending verification.
          </p>

          <ButtonLink
            href={
              adminSectionPath(section) +
              "?" +
              new URLSearchParams({
                type: created.type,
                organization: created.id,
              })
            }
            variant="secondary"
            prefetch={false}
          >
            View {company ? "Company" : "Institution"}
          </ButtonLink>
        </div>
      )}

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onClose={() => setOpened(false)}
        onCancel={(event) => {
          if (submitting.current) {
            event.preventDefault();
          }
        }}
        className="m-auto h-[min(92dvh,850px)] max-h-[92dvh]
        w-[calc(100%_-_1rem)] max-w-[920px]
        overflow-hidden rounded-2xl border border-line
        bg-white p-0 shadow-2xl backdrop:bg-slate-950/50"
      >
        <div className="flex h-full min-h-0 flex-col">

          {/* FIXED MODAL HEADER */}

          <header
            className="flex shrink-0 items-center justify-between
            gap-4 border-b border-line bg-white
            px-4 py-4 sm:px-7 sm:py-5"
          >
            <div className="min-w-0">
              <p
                className="mb-1 text-[11px] font-bold uppercase
                tracking-[0.12em] text-[#2867A8]"
              >
                AsyncAfrica Partnerships
              </p>

              <h2
                id={titleId}
                className="text-xl font-bold text-[#163B65]
                sm:text-2xl"
              >
                {title}
              </h2>

              <p
                id={descriptionId}
                className="mt-1 text-xs leading-5 text-muted sm:text-sm"
              >
                {company
                  ? "Add a partner company to AsyncAfrica."
                  : "Add a training institution to AsyncAfrica."}
              </p>
            </div>

            <button
              type="button"
              onClick={closeDialog}
              disabled={pending}
              aria-label="Close registration form"
              className="flex h-9 w-9 shrink-0 items-center
              justify-center rounded-lg border border-line
              text-xl text-brand transition hover:bg-background
              disabled:opacity-50"
            >
              <span aria-hidden="true">×</span>
            </button>
          </header>

          <form
            id="asyncafrica-organization-registration"
            onSubmit={submit}
            onBlur={(event) => {
              const element = event.target;

              if (!(element instanceof HTMLInputElement) &&
                  !(element instanceof HTMLTextAreaElement) &&
                  !(element instanceof HTMLSelectElement)) {
                return;
              }

              if (element instanceof HTMLInputElement) {
                normalizeWebsite(element);
              }

              const name = element.name;

              if (
                !name ||
                !Object.hasOwn(registrationFields, name)
              ) {
                return;
              }

              const key = name as keyof RegistrationErrors;

              const validation = registrationPayload(
                section,
                new FormData(event.currentTarget)
              );

              setErrors((previous) => ({
                ...previous,
                [key]: validation.errors[key],
              }));
            }}
            className="flex min-h-0 flex-1 flex-col"
          >
            {/* SCROLLABLE FORM BODY */}

            <fieldset
              disabled={pending}
              className="min-h-0 flex-1 overflow-y-auto
              overscroll-contain px-4 py-5 sm:px-7 sm:py-6"
            >
              <div className="mx-auto max-w-[850px] space-y-7">

                {/* SECTION 1 */}

                <section>
                  <SectionHeading
                    number="01"
                    title={
                      company
                        ? "Company Information"
                        : "Institution Information"
                    }
                    description="Enter the organization's basic details."
                  />

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {field(
                      "name",
                      company ? "Company Name" : "Institution Name",
                      "text",
                      {
                        required: true,
                        placeholder: company
                          ? "Enter company name"
                          : "Enter institution name",
                      }
                    )}

                    {company ? (
                      <input
                        type="hidden"
                        name="type"
                        value="company"
                      />
                    ) : (
                      <label className="flex min-w-0 flex-col gap-1.5">
                        <span className="text-sm font-medium text-[#163B65]">
                          Institution Type
                          <span
                            className="ml-1 text-red-600"
                            aria-hidden="true"
                          >
                            *
                          </span>
                        </span>

                        <select
                          className={controlClass}
                          name="type"
                          required
                          aria-invalid={Boolean(errors.type)}
                        >
                          {institutionTypes.map((type) => (
                            <option key={type} value={type}>
                              {organizationTypes[type]}
                            </option>
                          ))}
                        </select>

                        {errors.type && (
                          <span
                            className="text-xs text-red-600"
                            role="alert"
                          >
                            {errors.type}
                          </span>
                        )}
                      </label>
                    )}

                    <label
                      className="flex min-w-0 flex-col gap-1.5
                      sm:col-span-2"
                    >
                      <span className="text-sm font-medium text-[#163B65]">
                        Description
                        <span className="ml-2 text-xs font-normal text-muted">
                          Optional
                        </span>
                      </span>

                      <textarea
                        className={`${controlClass} min-h-[95px] resize-y`}
                        name="description"
                        rows={3}
                        maxLength={registrationFields.description}
                        placeholder="Briefly describe the organization and its activities."
                        aria-invalid={Boolean(errors.description)}
                      />

                      {errors.description && (
                        <span className="text-xs text-red-600" role="alert">
                          {errors.description}
                        </span>
                      )}
                    </label>
                  </div>
                </section>

                {/* SECTION 2 */}

                <section>
                  <SectionHeading
                    number="02"
                    title="Contact Information"
                    description="How AsyncAfrica can contact this partner."
                  />

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {field("email", "Email Address", "email", {
                      placeholder: "contact@example.rw",
                    })}

                    {field("phone", "Phone Number", "tel", {
                      placeholder: "+250 7XX XXX XXX",
                    })}

                    <div className="sm:col-span-2">
                      {field("website", "Website", "text", {
                        placeholder: "www.example.rw",
                      })}

                      <p className="mt-1.5 text-xs text-muted">
                        You can enter www.example.rw.
                        The form will add https:// automatically.
                      </p>
                    </div>
                  </div>
                </section>

                {/* SECTION 3 */}

                <section>
                  <SectionHeading
                    number="03"
                    title="Rwanda Address"
                    description={
                      "Select the Province, District, Sector and Cell " +
                      "where the organization is located."
                    }
                  />

                  <div
                    className="mb-4 rounded-lg border border-[#DCE8F5]
                    bg-[#F5F9FD] px-4 py-3"
                  >
                    <p className="text-sm font-semibold text-[#163B65]">
                      Country: Rwanda
                    </p>

                    <p className="mt-1 text-xs leading-5 text-muted">
                      Each location list depends on the previous selection.
                    </p>
                  </div>

                  <div
                    className="grid grid-cols-1 items-start
                    gap-4 sm:grid-cols-2"
                  >
                    <RwandaAddressSelector
                      enabled={opened}
                      section={section}
                      value={address}
                      errors={errors}
                      onChange={(next) => {
                        setAddress(next);

                        setErrors((previous) => {
                          const updated = { ...previous };

                          for (const { field } of addressLevels) {
                            if (next[field] !== address[field]) {
                              delete updated[field];
                            }
                          }

                          return updated;
                        });
                      }}
                    />

                    <div className="sm:col-span-2">
                      {field(
                        "additional_address",
                        "Street, Building or Additional Address",
                        "text",
                        {
                          placeholder:
                            "Optional street, building or landmark",
                        }
                      )}
                    </div>
                  </div>
                </section>

              </div>
            </fieldset>

            {/* FIXED FORM FOOTER */}

            <footer
              className="shrink-0 border-t border-line
              bg-[#F8FAFD] px-4 py-3 sm:px-7 sm:py-4"
            >
              <div
                className="flex flex-col gap-3
                sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="text-xs leading-5 text-muted">
                    Registration starts with pending verification.
                  </p>

                  {!addressComplete && (
                    <p className="mt-1 text-xs text-[#2867A8]">
                      Complete Province, District, Sector and Cell
                      to enable registration.
                    </p>
                  )}

                  {error && (
                    <p
                      role="alert"
                      className="mt-1 text-xs text-red-600"
                    >
                      {error}
                    </p>
                  )}
                </div>

                <div
                  className="flex shrink-0 flex-wrap
                  justify-end gap-2"
                >
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={pending}
                    onClick={closeDialog}
                  >
                    Cancel
                  </Button>

                  <Button
                    type="submit"
                    disabled={pending || !addressComplete}
                  >
                    {pending ? "Registering…" : title}
                  </Button>
                </div>
              </div>
            </footer>
          </form>
        </div>
      </dialog>
    </>
  );
}
