'use client';

import { cn } from '@freshlyhub/ui-web';
import { useId, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';

/*
 * Dense form fields for the console: 40px tall with 14px text, where the shared customer-facing
 * fields are 48px with 16px text. Labels, hints and errors follow the same pattern.
 */

interface ShellProps {
  label: string;
  error?: string;
  hint?: ReactNode;
  /** Visually hide the label (it stays available to screen readers). */
  hideLabel?: boolean;
  className?: string;
  /** Shows "12 of 50" beside the label. */
  counter?: { used: number; max: number };
}

function FieldShell({ id, label, error, hint, hideLabel, className, counter, children }: ShellProps & { id: string; children: ReactNode }) {
  const over = counter ? counter.used > counter.max : false;
  return (
    <div className={className}>
      <div className={cn('mb-1.5 flex items-baseline justify-between gap-3', hideLabel && !counter && 'sr-only')}>
        <label htmlFor={id} className={cn('block text-caption text-body', hideLabel && 'sr-only')}>
          {label}
        </label>
        {counter ? (
          <span className={cn('tabular text-caption-sm', over ? 'text-error' : 'text-muted')}>
            {counter.used} of {counter.max}
            <span className="sr-only"> characters used</span>
          </span>
        ) : null}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-caption-sm text-error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-caption-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

const FIELD =
  'w-full rounded-sm border bg-canvas px-3 text-body-sm text-ink placeholder:text-muted-soft outline-none transition-shadow focus:border-ink focus:shadow-[0_0_0_1px_var(--fh-ink)] disabled:bg-surface-soft disabled:text-muted';
const fieldBorder = (error?: string) => (error ? 'border-error shadow-[0_0_0_1px_var(--fh-error)]' : 'border-border-strong');
const describedBy = (id: string, error?: string, hint?: ReactNode) => (error ? `${id}-error` : hint ? `${id}-hint` : undefined);

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix'>, ShellProps {
  inputClassName?: string;
  /** Short text inside the field on the left, such as the rupee sign. */
  prefix?: ReactNode;
  /** Short text inside the field on the right, such as "min" or "%". */
  suffix?: ReactNode;
  /** Marks the field as wrong without its own message, when one message covers a whole row. */
  invalid?: boolean;
}

export function TextField({ label, error, hint, hideLabel, className, counter, inputClassName, prefix, suffix, invalid, ...rest }: TextFieldProps) {
  const auto = useId();
  const id = rest.id ?? auto;
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} hideLabel={hideLabel} className={className} counter={counter}>
      <div className="relative">
        {prefix ? <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-body-sm text-muted">{prefix}</span> : null}
        <input id={id} aria-invalid={!!error || invalid || undefined} aria-describedby={describedBy(id, error, hint)} className={cn(FIELD, 'h-10', fieldBorder(error || (invalid ? 'invalid' : undefined)), prefix ? 'pl-8' : '', suffix ? 'pr-12' : '', inputClassName)} {...rest} />
        {suffix ? <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-caption text-muted">{suffix}</span> : null}
      </div>
    </FieldShell>
  );
}

export function TextAreaField({ label, error, hint, hideLabel, className, counter, rows = 4, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & ShellProps) {
  const auto = useId();
  const id = rest.id ?? auto;
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} hideLabel={hideLabel} className={className} counter={counter}>
      <textarea id={id} rows={rows} aria-invalid={!!error || undefined} aria-describedby={describedBy(id, error, hint)} className={cn(FIELD, 'block py-2.5 leading-normal', fieldBorder(error))} {...rest} />
    </FieldShell>
  );
}

export function SelectField({ label, error, hint, hideLabel, className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & ShellProps) {
  const auto = useId();
  const id = rest.id ?? auto;
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} hideLabel={hideLabel} className={className}>
      <select id={id} aria-invalid={!!error || undefined} aria-describedby={describedBy(id, error, hint)} className={cn(FIELD, 'h-10 pr-8', fieldBorder(error))} {...rest}>
        {children}
      </select>
    </FieldShell>
  );
}

/** On/off control. The state is always written out beside it, never shown by colour alone. */
export function Switch({ checked, onChange, label, description, disabled, hideLabel, onLabel = 'On', offLabel = 'Off', className }: { checked: boolean; onChange: (next: boolean) => void; label: string; description?: ReactNode; disabled?: boolean; hideLabel?: boolean; onLabel?: string; offLabel?: string; className?: string }) {
  const id = useId();
  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div className={cn('min-w-0', hideLabel && 'sr-only')}>
        <span id={`${id}-label`} className="block text-title-sm text-ink">
          {label}
        </span>
        {description ? (
          <span id={`${id}-desc`} className="mt-0.5 block text-caption-sm text-muted">
            {description}
          </span>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          aria-labelledby={`${id}-label`}
          aria-describedby={description ? `${id}-desc` : undefined}
          disabled={disabled}
          onClick={() => onChange(!checked)}
          className={cn("relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors before:absolute before:-inset-x-1 before:-inset-y-2.5 before:content-[''] disabled:opacity-50", checked ? 'bg-primary' : 'bg-border-strong')}
        >
          <span aria-hidden="true" className={cn('inline-block size-5 rounded-full bg-white shadow-float transition-transform', checked ? 'translate-x-[22px]' : 'translate-x-0.5')} />
        </button>
        <span aria-hidden="true" className="min-w-7 text-caption text-body">
          {checked ? onLabel : offLabel}
        </span>
      </div>
    </div>
  );
}

/**
 * Number edited in place inside a table row. Saves when the field loses focus or on Enter,
 * and Escape puts the old value back.
 */
export function InlineNumber({ value, onCommit, label, min = 0, max = 99999, allowBlank, placeholder, suffix, prefix, width = 'w-24' }: { value: number | undefined; onCommit: (next: number | undefined) => void; label: string; min?: number; max?: number; allowBlank?: boolean; placeholder?: string; suffix?: string; prefix?: string; width?: string }) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string>();
  const shown = draft ?? (value === undefined ? '' : String(value));

  const commit = () => {
    if (draft === null) return;
    const text = draft.trim();
    if (text === '' && allowBlank) {
      if (value !== undefined) onCommit(undefined);
    } else if (!/^\d+$/.test(text) || Number(text) < min || Number(text) > max) {
      setError(`Enter a whole number from ${min} to ${max}.`);
      return;
    } else if (Number(text) !== value) {
      onCommit(Number(text));
    }
    setDraft(null);
    setError(undefined);
  };

  return (
    <div className={cn('relative z-10 inline-block text-left', width)}>
      <div className="relative">
        {prefix ? <span className="pointer-events-none absolute inset-y-0 left-2.5 flex items-center text-caption text-muted">{prefix}</span> : null}
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          aria-label={label}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          placeholder={placeholder}
          value={shown}
          onChange={(e) => {
            setDraft(e.target.value);
            setError(undefined);
          }}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              commit();
            } else if (e.key === 'Escape' && draft !== null) {
              e.preventDefault();
              e.stopPropagation();
              setDraft(null);
              setError(undefined);
            }
          }}
          className={cn(FIELD, 'tabular h-9 text-right', fieldBorder(error), prefix ? 'pl-6' : '', suffix ? 'pr-10' : '')}
        />
        {suffix ? <span className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-caption-sm text-muted">{suffix}</span> : null}
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="-ml-24 mt-1 text-right text-caption-sm text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Button row pinned to the bottom of a Dialog whose form lives in the dialog body. */
export function DialogActions({ children }: { children: ReactNode }) {
  return <div className="sticky -bottom-4 -mx-5 -mb-4 mt-5 flex flex-col-reverse gap-2 border-t border-hairline bg-canvas px-5 py-4 sm:flex-row sm:justify-end">{children}</div>;
}

/** A labelled group of related controls (checkbox sets, toggles) with one shared error line. */
export function FieldGroup({ legend, hint, error, children, className }: { legend: string; hint?: ReactNode; error?: string; children: ReactNode; className?: string }) {
  return (
    <fieldset className={className}>
      <legend className="mb-1.5 text-caption text-body">{legend}</legend>
      {children}
      {error ? (
        <p className="mt-1.5 text-caption-sm text-error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-caption-sm text-muted">{hint}</p>
      ) : null}
    </fieldset>
  );
}
