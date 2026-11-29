"use client";

import { useRef } from "react";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { communicationPaths } from "@/lib/communication/sections";

export default function NotificationDropdown({ recent, unread }: { recent: { id: string; title: string; read: boolean }[]; unread?: number }) {
  const panel = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const label = unread === undefined ? "Notifications" : "Notifications, " + unread + " unread";
  return <details ref={panel} className="group sm:relative" onKeyDown={(event) => {
    if (event.key === "Escape" && panel.current?.open) {
      event.stopPropagation();
      panel.current.open = false;
      trigger.current?.focus();
    }
  }}>
    <summary ref={trigger} aria-label={label} className="relative grid min-h-11 min-w-11 cursor-pointer list-none place-items-center rounded-lg border border-line text-brand transition-colors hover:bg-tint [&::-webkit-details-marker]:hidden">
      <Icon name="bell" />
      {!!unread && <span aria-hidden="true" className="absolute -right-1 -top-1 rounded-full bg-brand px-1 text-[.6rem] font-semibold text-white">{unread > 99 ? "99+" : unread}</span>}
    </summary>
    <div className="page-enter absolute inset-x-3 top-full z-50 mt-2 rounded-xl border border-line bg-white p-3 shadow-sm [overflow-wrap:anywhere] sm:inset-x-auto sm:right-0 sm:w-72">
      <p className="font-semibold text-brand">Notifications</p>
      {recent.length ? <ul className="mt-2 grid gap-2">{recent.map((item) => <li key={item.id} className="border-b border-line pb-2 text-sm text-muted">
        {!item.read && <span className="mr-1 font-semibold text-brand">Unread</span>}{item.title}
      </li>)}</ul> : <p className="mt-2 text-sm text-muted">No recent notifications available.</p>}
      <Link href={communicationPaths.notifications} prefetch={false} className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline"
        onClick={() => { if (panel.current) panel.current.open = false; }}>View all</Link>
    </div>
  </details>;
}
