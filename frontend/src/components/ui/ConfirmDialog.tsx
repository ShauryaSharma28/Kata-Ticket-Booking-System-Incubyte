import { AlertTriangle } from 'lucide-react';
import { useId, useRef, type ReactNode } from 'react';
import { Button } from './Button';
import { Modal } from './Modal';

interface ConfirmDialogProps {
  title: string;
  children: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  /** While true the action is running: buttons are locked and the dialog cannot be dismissed. */
  busy?: boolean;
}

/** Confirmation for destructive actions. Focus starts on the safe choice. */
export function ConfirmDialog({ title, children, confirmLabel, cancelLabel = 'Cancel', onConfirm, onCancel, busy = false }: ConfirmDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const safeButtonRef = useRef<HTMLButtonElement>(null);

  return (
    <Modal labelledBy={titleId} describedBy={descriptionId} onClose={onCancel} locked={busy} initialFocusRef={safeButtonRef}>
      <div className="p-6 sm:p-8">
        <span className="mb-5 grid size-12 place-items-center rounded-2xl bg-rose-500/15 text-rose-300 ring-1 ring-rose-400/20">
          <AlertTriangle className="size-6" aria-hidden />
        </span>
        <h2 id={titleId} className="text-2xl font-bold text-white">
          {title}
        </h2>
        <div id={descriptionId} className="mt-2 text-slate-400">
          {children}
        </div>
        <div className="mt-8 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button ref={safeButtonRef} variant="secondary" onClick={onCancel} disabled={busy}>
            {cancelLabel}
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={busy}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
