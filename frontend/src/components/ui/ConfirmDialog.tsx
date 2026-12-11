import { useEffect, useId, useRef } from 'react';
import { button } from './styles';

interface Props {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ open, title, body, confirmLabel, cancelLabel = 'Cancel', busy, onConfirm, onCancel }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    // showModal gives focus trapping and Escape; jsdom lacks it.
    if (dialog.showModal) dialog.showModal();
    else dialog.setAttribute('open', '');
    return () => dialog.close?.();
  }, [open]);

  if (!open) return null;
  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-labelledby={titleId}
      onCancel={onCancel}
      className="w-[calc(100%-32px)] max-w-md rounded-lg border border-border bg-surface p-lg backdrop:bg-on-surface/40"
    >
      <div className="flex flex-col gap-md">
        <h2 id={titleId} className="font-headline text-headline-md text-on-surface">{title}</h2>
        <p className="text-body-md text-text-secondary">{body}</p>
        <div className="flex flex-wrap items-center justify-end gap-sm pt-sm">
          <button type="button" className={button('secondary')} onClick={onCancel}>{cancelLabel}</button>
          <button type="button" className={button('destructive')} onClick={onConfirm} disabled={busy}>{confirmLabel}</button>
        </div>
      </div>
    </dialog>
  );
}
