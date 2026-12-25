'use client';

import { CheckCircle, Info, WarningCircle, X } from '@phosphor-icons/react';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Button, IconButton } from './primitives';
import { cn } from './cn';

// ---------- Dialogs (modal, side drawer, bottom sheet) ----------

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  /** `modal` centres on desktop and docks to the bottom on phones. `drawer` slides in from the right. */
  variant?: 'modal' | 'drawer';
  size?: 'sm' | 'md' | 'lg';
  footer?: ReactNode;
  children: ReactNode;
  /** Remove the default body padding (for lists that run edge to edge). */
  flush?: boolean;
}

const WIDTH = { sm: 'sm:max-w-md', md: 'sm:max-w-lg', lg: 'sm:max-w-2xl' };

/** Built on the native <dialog>, so focus trapping, Escape and the backdrop come from the browser. */
export function Dialog({ open, onClose, title, description, variant = 'modal', size = 'md', footer, children, flush }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={(e) => {
        // A nested dialog's close event bubbles through React; only react to our own.
        if (e.target === ref.current) onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={cn(
        'fh-dialog m-0 max-h-none max-w-none border-0 bg-canvas p-0 text-ink shadow-float backdrop:bg-black/45',
        variant === 'drawer'
          ? 'fh-drawer inset-y-0 left-auto right-0 h-dvh w-full sm:w-[420px]'
          : cn('fh-modal inset-x-0 bottom-0 top-auto w-full rounded-t-lg sm:inset-0 sm:m-auto sm:h-fit sm:rounded-lg', WIDTH[size]),
      )}
    >
      {open ? (
        <div className={cn('flex flex-col', variant === 'drawer' ? 'h-full' : 'max-h-[88dvh]')}>
          <header className="flex items-start gap-3 border-b border-hairline px-5 py-4">
            <div className="min-w-0 flex-1">
              <h2 className="text-display-sm text-ink">{title}</h2>
              {description ? <p className="mt-0.5 text-body-sm text-muted">{description}</p> : null}
            </div>
            <IconButton label="Close" size="sm" variant="soft" onClick={onClose}>
              <X className="size-4" weight="bold" />
            </IconButton>
          </header>
          <div className={cn('min-h-0 flex-1 overflow-y-auto', !flush && 'px-5 py-4')}>{children}</div>
          {footer ? <footer className="border-t border-hairline px-5 py-4">{footer}</footer> : null}
        </div>
      ) : null}
    </dialog>
  );
}

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  body: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
}

export function ConfirmDialog({ open, onClose, onConfirm, title, body, confirmLabel, cancelLabel = 'Keep it', destructive, loading }: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button variant={destructive ? 'danger' : 'primary'} loading={loading} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      }
    >
      <div className="text-body-sm text-body">{body}</div>
    </Dialog>
  );
}

// ---------- Toasts ----------

type ToastTone = 'default' | 'success' | 'error';
interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
  action?: { label: string; onPress: () => void };
}
type ShowToast = (message: string, options?: { tone?: ToastTone; action?: ToastItem['action'] }) => void;

const ToastContext = createContext<ShowToast>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const show = useCallback<ShowToast>((message, options) => {
    const id = nextId.current++;
    setItems((list) => [...list.slice(-2), { id, message, tone: options?.tone ?? 'default', action: options?.action }]);
    window.setTimeout(() => setItems((list) => list.filter((t) => t.id !== id)), options?.action ? 6000 : 3200);
  }, []);

  const value = useMemo(() => show, [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-20 z-[100] flex flex-col items-center gap-2 px-4 md:bottom-6">
        {items.map((t) => (
          <div key={t.id} className="fh-toast pointer-events-auto flex max-w-md items-center gap-2.5 rounded-md bg-ink px-4 py-3 text-body-sm text-canvas shadow-float">
            {t.tone === 'success' ? <CheckCircle weight="fill" className="size-5 shrink-0 text-[#34C27A]" aria-hidden="true" /> : t.tone === 'error' ? <WarningCircle weight="fill" className="size-5 shrink-0 text-[#FF8A80]" aria-hidden="true" /> : <Info weight="fill" className="size-5 shrink-0 opacity-70" aria-hidden="true" />}
            <span className="flex-1">{t.message}</span>
            {t.action ? (
              <button
                type="button"
                className="shrink-0 font-semibold underline underline-offset-2"
                onClick={() => {
                  t.action?.onPress();
                  setItems((list) => list.filter((x) => x.id !== t.id));
                }}
              >
                {t.action.label}
              </button>
            ) : null}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

// ---------- Tabs ----------

export function Tabs<T extends string>({ value, onChange, items, className, label }: { value: T; onChange: (value: T) => void; items: { value: T; label: string; count?: number }[]; className?: string; label: string }) {
  return (
    <div role="tablist" aria-label={label} className={cn('no-scrollbar flex gap-6 overflow-x-auto border-b border-hairline', className)}>
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button key={item.value} role="tab" type="button" aria-selected={active} onClick={() => onChange(item.value)} className={cn('-mb-px flex h-11 shrink-0 items-center gap-1.5 border-b-2 text-title-sm transition-colors', active ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink')}>
            {item.label}
            {item.count !== undefined ? <span className="tabular rounded-full bg-surface-strong px-1.5 py-px text-badge text-body">{item.count}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
