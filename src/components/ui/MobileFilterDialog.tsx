"use client";

import { useRef, type ReactNode } from "react";
import Button from "@/components/ui/Button";

export default function MobileFilterDialog({ children, id }: { children: ReactNode; id: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <div className="md:hidden">
      <Button ref={trigger} variant="secondary" className="w-full" aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}>
        Filters and sorting
      </Button>
      <dialog ref={dialog} aria-labelledby={id} onClose={() => trigger.current?.focus()}
        className="marketplace-filter-dialog fixed inset-x-0 top-auto bottom-0 m-0 max-h-[85dvh] w-full max-w-none overflow-auto rounded-t-xl bg-surface ps-[max(1rem,env(safe-area-inset-left))] pe-[max(1rem,env(safe-area-inset-right))] pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-foreground backdrop:bg-brand/45">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id={id} className="font-semibold text-brand">Filters and sorting</h2>
          <Button variant="secondary" onClick={() => dialog.current?.close()}>Close</Button>
        </div>
        {children}
      </dialog>
    </div>
  );
}
