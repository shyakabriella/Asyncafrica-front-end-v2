"use client";

import { useEffect, useId, useRef } from "react";
import { usePathname } from "next/navigation";
import Icon from "@/components/ui/Icon";
import Logo from "../header/Logo";
import DashboardNavigation, { type DashboardLinks } from "./DashboardNavigation";
import DashboardSidebarProfile, { type DashboardProfile } from "./DashboardSidebarProfile";
import NavigationDisclosure from "../NavigationDisclosure";

export default function DashboardMobileMenu({ links, admin, profile }: {
  links: DashboardLinks; admin: boolean; profile?: DashboardProfile;
}) {
  const pathname = usePathname();
  if (admin) return <AdminDrawer pathname={pathname} links={links} profile={profile} />;
  return <NavigationDisclosure key={pathname} label="dashboard navigation" panel={DashboardNavigationPanel} panelProps={{ links }} />;
}

function DashboardNavigationPanel({ close, links }: { close: () => void; links: DashboardLinks }) {
  return <div className="site-container py-4"><DashboardNavigation onNavigate={close} links={links} /></div>;
}

function AdminDrawer({ links, profile, pathname }: { links: DashboardLinks; profile?: DashboardProfile; pathname: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const scroll = useRef<string | null>(null);
  const id = useId();

  useEffect(() => {
    const large = window.matchMedia("(min-width: 64rem)");
    function onResize() { if (large.matches) dialog.current?.close(); }
    large.addEventListener("change", onResize);
    return () => {
      large.removeEventListener("change", onResize);
      if (scroll.current !== null) document.body.style.overflow = scroll.current;
    };
  }, []);

  useEffect(() => { dialog.current?.close(); }, [pathname]);

  function open() {
    const panel = dialog.current;
    if (!panel || panel.open) return;
    panel.showModal();
    scroll.current = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }

  function close() { dialog.current?.close(); }

  return <div className="lg:hidden">
    <button ref={trigger} type="button" aria-label="Open dashboard navigation" aria-haspopup="dialog" aria-controls={id}
      className="ui-button ui-button-secondary size-11! p-0!" onClick={open}><Icon name="menu" /></button>
    <dialog ref={dialog} id={id} aria-label="Dashboard navigation drawer"
      className="dashboard-drawer fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(18rem,90vw)] max-w-none border-r border-line bg-white"
      onClick={(event) => { if (event.target === event.currentTarget) close(); }}
      onClose={() => {
        if (scroll.current !== null) document.body.style.overflow = scroll.current;
        scroll.current = null;
        trigger.current?.focus();
      }}>
      <div className="flex h-full min-h-0 flex-col">
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line px-4 py-3">
          <Logo compact />
          <button type="button" autoFocus aria-label="Close dashboard navigation" className="ui-button ui-button-secondary size-11! p-0!"
            onClick={close}><Icon name="close" /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4">
          <DashboardNavigation links={links} admin onNavigate={close} />
        </div>
        <DashboardSidebarProfile profile={profile} onNavigate={close} />
      </div>
    </dialog>
  </div>;
}
