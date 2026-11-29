"use client";

import { useId, useState, type ReactNode } from "react";
import Icon from "@/components/ui/Icon";

export default function DashboardNavigationGroup({ label, icon, activePath, children }: {
  label: string;
  icon: Parameters<typeof Icon>[0]["name"];
  activePath?: string;
  children: ReactNode;
}) {
  const [choice, setChoice] = useState<{ open: boolean; activePath?: string }>();
  const panel = useId();
  const open = activePath && choice?.activePath !== activePath ? true : choice?.open ?? !!activePath;

  return <li>
    <button type="button" aria-expanded={open} aria-controls={panel}
      onClick={() => setChoice({ open: !open, activePath })}
      className="flex min-h-11 w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-semibold text-brand transition-colors hover:bg-tint">
      <Icon name={icon} className="size-4 shrink-0 text-accent" />
      <span className="flex-1">{label}</span>
      <Icon name="chevron" className={`size-4 shrink-0 motion-safe:transition-transform ${open ? "rotate-90" : ""}`} />
    </button>
    <div id={panel} inert={!open} className={`grid motion-safe:transition-[grid-template-rows] motion-safe:duration-200 ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
      <ul className="grid min-h-0 gap-1 overflow-hidden pl-4">{children}</ul>
    </div>
  </li>;
}
