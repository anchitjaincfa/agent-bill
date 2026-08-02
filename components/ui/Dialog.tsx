"use client";

import { useEffect, useId, useRef, type DialogHTMLAttributes, type ReactNode } from "react";
import { Button } from "./Button";
import { cn } from "./cn";

export interface DialogProps extends Omit<DialogHTMLAttributes<HTMLDialogElement>, "open" | "title"> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  closeLabel?: string;
}

export function Dialog({
  open, onOpenChange, title, description, children, footer, closeLabel = "Close dialog", className, ...props
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onOpenChange(false);
      }}
      onClose={() => {
        if (open) onOpenChange(false);
      }}
      className={cn(
        "m-auto w-[min(92vw,38rem)] max-w-none rounded-2xl border border-slate-200 bg-white p-0 text-slate-950 shadow-2xl",
        "backdrop:bg-slate-950/60",
        className,
      )}
      {...props}
    >
      <div className="flex items-start justify-between gap-4 border-b border-slate-200 p-5 sm:p-6">
        <div className="space-y-1.5">
          <h2 id={titleId} className="text-xl font-bold tracking-tight">{title}</h2>
          {description ? <p id={descriptionId} className="text-sm leading-6 text-slate-600">{description}</p> : null}
        </div>
        <Button variant="quiet" size="sm" aria-label={closeLabel} onClick={() => onOpenChange(false)} className="-mr-2 -mt-2 text-xl">
          <span aria-hidden="true">×</span>
        </Button>
      </div>
      <div className="max-h-[65vh] overflow-y-auto p-5 sm:p-6">{children}</div>
      {footer ? <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 p-5 sm:p-6">{footer}</div> : null}
    </dialog>
  );
}
