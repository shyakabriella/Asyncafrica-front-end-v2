"use client";

import Icon from "@/components/ui/Icon";
import { useId, useRef, useState, type ComponentType } from "react";

export default function NavigationDisclosure<Props extends object>({
  label, panel: Panel, panelProps,
}: {
  label: string;
  panel: ComponentType<Props & { close: () => void }>;
  panelProps: Props;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const trigger = useRef<HTMLButtonElement>(null);

  function close() {
    trigger.current?.focus();
    setOpen(false);
  }

  return (
    <div className="lg:hidden"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          close();
        }
      }}>
      <button ref={trigger} type="button" aria-expanded={open} aria-controls={panelId}
        aria-label={open ? `Close ${label}` : `Open ${label}`}
        className="ui-button ui-button-secondary size-11! p-0!"
        onClick={() => setOpen(!open)}>
        <Icon name={open ? "close" : "menu"} />
      </button>
      <div id={panelId} inert={!open} data-open={open ? "" : undefined}
        className="menu-panel absolute inset-x-0 top-full max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain border-b border-line bg-surface shadow-md">
        <Panel {...panelProps} close={close} />
      </div>
    </div>
  );
}
