"use client";

import { useEffect, useId, useState } from "react";

import { readRwandaLocations } from "@/lib/admin/organization-actions";
import { addressLevels, selectLocation, type AddressField, type AddressSelection, type LocationOption } from "@/lib/admin/rwanda-address";
import type { OrganizationSection } from "@/lib/admin/organizations";

type LoadResult = { options: LocationOption[]; error?: never } | { options?: never; error: string };
type OptionsState = LoadResult & { attempt: number };

function LocationSelect({ enabled, section, field, label, parent, value, onChange, validation }: {
  enabled: boolean; section: OrganizationSection; field: AddressField; label: string; parent?: string;
  value?: string; onChange: (value: string) => void; validation?: string;
}) {
  const id = useId();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<OptionsState>();
  const canLoad = enabled && (field === "province_id" || Boolean(parent));

  useEffect(() => {
    if (!canLoad) return;
    let current = true;
    void readRwandaLocations(section, field, parent).then((response) => {
      if (current) setResult({ ...response, attempt });
    }).catch(() => {
      if (current) setResult({ error: "Rwanda locations could not be loaded. Try again.", attempt });
    });
    return () => { current = false; };
  }, [attempt, canLoad, section, field, parent]);

  const latest = canLoad && result?.attempt === attempt ? result : undefined;
  const options = latest?.options ?? [];
  const loading = canLoad && !latest;
  const selected = options.some((option) => option.id === value) ? value : "";
  const invalid = validation ?? (value && options.length && !selected ? "Choose a location from the current list." : undefined);
  const parentLabel = field === "district_id" ? "province" : field === "sector_id" ? "district" : "sector";
  const placeholder = loading ? "Loading locations…" : field !== "province_id" && !parent
    ? "Select a " + parentLabel + " first" : field === "province_id" ? "Select a province" : "Select a " + label.toLowerCase();
  const message = loading ? "Loading…" : latest?.error ||
    (latest?.options && !options.length ? "No locations available." : invalid);

  return <div className="grid min-w-0 gap-1 text-sm">
    <label htmlFor={id} className="font-medium text-brand">{label} <span aria-hidden="true">*</span></label>
    <select id={id} name={field} className="ui-control px-3 py-2 sm:text-sm" value={selected} required
      disabled={!options.length} aria-invalid={Boolean(invalid)} aria-describedby={message ? id + "-message" : undefined}
      onChange={(event) => onChange(event.target.value)}>
      <option value="">{placeholder}</option>
      {options.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}
    </select>
    {message && <p id={id + "-message"} role={latest?.error || invalid ? "alert" : "status"} className="text-muted">{message}</p>}
    
  </div>;
}

export default function RwandaAddressSelector({ enabled, section, value, onChange, errors }: {
  enabled: boolean; section: OrganizationSection; value: AddressSelection;
  onChange: (next: AddressSelection) => void; errors: Partial<Record<AddressField, string>>;
}) {
  return <>
    {addressLevels.map(({ field, label }, index) => {
      const parent = index ? value[addressLevels[index - 1].field] : undefined;
      return <LocationSelect key={field + ":" + (parent ?? "")} enabled={enabled} section={section} field={field}
        label={label} parent={parent} value={value[field]} validation={errors[field]}
        onChange={(id) => onChange(selectLocation(value, field, id))} />;
    })}
  </>;
}
