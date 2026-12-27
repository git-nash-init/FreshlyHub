'use client';

import { MARK_DOT, MARK_PATHS, MARK_VIEWBOX } from '@freshlyhub/assets';
import Link from 'next/link';
import { useId, type ButtonHTMLAttributes, type ComponentProps, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';

import { cn } from './cn';

// ---------- Brand ----------

export function LogoMark({ size = 32, className, leaf = 'var(--fh-primary)', dot = '#FFC83D' }: { size?: number; className?: string; leaf?: string; dot?: string }) {
  return (
    <svg width={size} height={size} viewBox={MARK_VIEWBOX} className={className} aria-hidden="true">
      <path d={MARK_PATHS.leftLeaf} fill={leaf} />
      <path d={MARK_PATHS.rightLeaf} fill={leaf} />
      <path d={MARK_PATHS.bud} fill={leaf} />
      <circle cx={MARK_DOT.cx} cy={MARK_DOT.cy} r={MARK_DOT.r} fill={dot} />
    </svg>
  );
}

export function Logo({ size = 30, suffix, className, tone = 'default' }: { size?: number; suffix?: string; className?: string; tone?: 'default' | 'inverse' }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5', className)} aria-label={suffix ? `FreshlyHub ${suffix}` : 'FreshlyHub'} role="img">
      <LogoMark size={size} leaf={tone === 'inverse' ? '#FFFFFF' : undefined} />
      <span className={cn('font-bold tracking-[-0.4px]', tone === 'inverse' ? 'text-white' : 'text-ink')} style={{ fontSize: size * 0.7, lineHeight: 1 }}>
        FreshlyHub
      </span>
      {suffix ? <span className={cn('text-caption font-semibold', tone === 'inverse' ? 'text-white/70' : 'text-muted')}>{suffix}</span> : null}
    </span>
  );
}

// ---------- Buttons ----------

type ButtonVariant = 'primary' | 'dark' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'lg' | 'md' | 'sm';

const BUTTON_BASE = 'inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap transition-[background-color,transform,border-color] duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:active:scale-100 select-none';
const BUTTON_VARIANT: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-on-primary hover:bg-primary-active disabled:bg-primary-disabled',
  dark: 'bg-ink text-canvas hover:opacity-90 disabled:bg-border-strong',
  secondary: 'bg-canvas text-ink border border-ink hover:bg-surface-soft disabled:border-hairline disabled:text-muted-soft',
  ghost: 'bg-transparent text-ink hover:bg-surface-soft disabled:text-muted-soft',
  danger: 'bg-canvas text-error border border-error hover:bg-error-tint disabled:opacity-50',
};
const BUTTON_SIZE: Record<ButtonSize, string> = {
  lg: 'h-[52px] px-6 rounded-md text-title-md',
  md: 'h-11 px-5 rounded-sm text-title-sm',
  sm: 'h-9 pointer-coarse:h-10 px-3.5 rounded-sm text-caption font-semibold',
};

export const buttonClass = (variant: ButtonVariant = 'primary', size: ButtonSize = 'md', block?: boolean, className?: string) =>
  cn(BUTTON_BASE, BUTTON_VARIANT[variant], BUTTON_SIZE[size], block && 'w-full', className);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  loading?: boolean;
  icon?: ReactNode;
}

export function Button({ variant, size, block, loading, icon, className, children, disabled, type = 'button', ...rest }: ButtonProps) {
  return (
    <button type={type} className={buttonClass(variant, size, block, className)} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading ? <Spinner /> : icon}
      {children}
    </button>
  );
}

export function ButtonLink({ variant, size, block, icon, className, children, ...rest }: ComponentProps<typeof Link> & { variant?: ButtonVariant; size?: ButtonSize; block?: boolean; icon?: ReactNode }) {
  return (
    <Link className={buttonClass(variant, size, block, className)} {...rest}>
      {icon}
      {children}
    </Link>
  );
}

export function Spinner({ className }: { className?: string }) {
  return <span className={cn('inline-block size-4 animate-spin rounded-full border-2 border-current border-r-transparent', className)} role="status" aria-label="Loading" />;
}

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** What the button does, read by screen readers and shown as a tooltip. */
  label: string;
  variant?: 'plain' | 'soft' | 'outline';
  size?: 'md' | 'sm';
  badge?: number;
}

export function IconButton({ label, variant = 'plain', size = 'md', badge, className, children, type = 'button', ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center rounded-full text-ink transition-colors disabled:opacity-40',
        size === 'md' ? 'size-10' : 'size-8 pointer-coarse:size-10',
        variant === 'soft' && 'bg-surface-soft hover:bg-surface-strong',
        variant === 'outline' && 'border border-hairline bg-canvas hover:border-ink',
        variant === 'plain' && 'hover:bg-surface-soft',
        className,
      )}
      {...rest}
    >
      {children}
      {badge ? (
        <span className="tabular absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-none text-on-primary ring-2 ring-canvas">
          {badge > 9 ? '9+' : badge}
        </span>
      ) : null}
    </button>
  );
}

// ---------- Small pieces ----------

type Tone = 'neutral' | 'success' | 'deal' | 'error' | 'warning' | 'info' | 'dark';
const TONE: Record<Tone, string> = {
  neutral: 'bg-surface-strong text-body',
  success: 'bg-primary-tint text-primary',
  deal: 'bg-deal text-deal-ink',
  error: 'bg-error-tint text-error',
  warning: 'bg-warning-tint text-warning',
  info: 'bg-info-tint text-info',
  dark: 'bg-ink text-canvas',
};

export function Badge({ tone = 'neutral', children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return <span className={cn('inline-flex items-center gap-1 rounded-[6px] px-1.5 py-[3px] text-badge whitespace-nowrap', TONE[tone], className)}>{children}</span>;
}

export function Chip({ selected, className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-caption transition-colors',
        selected ? 'border-ink bg-ink text-canvas' : 'border-hairline bg-canvas text-ink hover:border-ink',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Card({ className, children, as: Tag = 'div' }: { className?: string; children: ReactNode; as?: 'div' | 'section' | 'article' | 'li' }) {
  return <Tag className={cn('rounded-md border border-hairline bg-surface-card', className)}>{children}</Tag>;
}

export function Avatar({ name, color, size = 40 }: { name: string; color?: string; size?: number }) {
  const letters = name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('') || '?';
  return (
    <span aria-hidden="true" className={cn('inline-flex shrink-0 items-center justify-center rounded-full font-semibold', color ? 'text-white' : 'text-canvas')} style={{ width: size, height: size, fontSize: size * 0.38, background: color ?? 'var(--fh-ink)' }}>
      {letters}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('animate-pulse rounded-sm bg-surface-strong', className)} />;
}

export function ProgressBar({ value, className, label }: { value: number; className?: string; label?: string }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={label} className={cn('h-1.5 overflow-hidden rounded-full bg-surface-strong', className)}>
      <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function EmptyState({ icon, title, body, action, className }: { icon?: ReactNode; title: string; body?: string; action?: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-14 text-center', className)}>
      {icon ? <div className="mb-4 flex size-[72px] items-center justify-center rounded-full bg-surface-soft text-body [&>svg]:size-8">{icon}</div> : null}
      <h2 className="text-display-sm text-ink">{title}</h2>
      {body ? <p className="mt-1.5 max-w-sm text-body-sm text-muted">{body}</p> : null}
      {action ? <div className="mt-5 flex flex-wrap items-center justify-center gap-2">{action}</div> : null}
    </div>
  );
}

export function Notice({ tone = 'info', children, action, className }: { tone?: 'info' | 'warning' | 'error' | 'success'; children: ReactNode; action?: ReactNode; className?: string }) {
  const map = { info: 'bg-info-tint text-info', warning: 'bg-warning-tint text-warning', error: 'bg-error-tint text-error', success: 'bg-primary-tint text-primary' };
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cn('flex items-start gap-3 rounded-sm px-3.5 py-2.5 text-caption', map[tone], className)}>
      <div className="flex-1">{children}</div>
      {action}
    </div>
  );
}

// ---------- Form fields ----------

interface FieldShellProps {
  label: string;
  error?: string;
  hint?: string;
  /** Visually hide the label (it stays available to screen readers). */
  hideLabel?: boolean;
  className?: string;
}

function FieldShell({ id, label, error, hint, hideLabel, className, children }: FieldShellProps & { id: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className={cn('mb-1.5 block text-caption text-body', hideLabel && 'sr-only')}>
        {label}
      </label>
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

const FIELD = 'w-full rounded-sm border bg-canvas px-3.5 text-body-md text-ink placeholder:text-muted-soft outline-none transition-shadow focus:border-ink focus:shadow-[0_0_0_1px_var(--fh-ink)] disabled:bg-surface-soft disabled:text-muted';
const fieldBorder = (error?: string) => (error ? 'border-error shadow-[0_0_0_1px_var(--fh-error)]' : 'border-border-strong');

export function Input({ label, error, hint, hideLabel, className, inputClassName, prefix, ...rest }: Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix'> & FieldShellProps & { inputClassName?: string; prefix?: ReactNode }) {
  const auto = useId();
  const id = rest.id ?? auto;
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} hideLabel={hideLabel} className={className}>
      <div className="relative">
        {prefix ? <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-body-md text-muted">{prefix}</span> : null}
        <input id={id} aria-invalid={!!error || undefined} aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined} className={cn(FIELD, 'h-12', fieldBorder(error), prefix ? 'pl-12' : '', inputClassName)} {...rest} />
      </div>
    </FieldShell>
  );
}

export function Textarea({ label, error, hint, hideLabel, className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & FieldShellProps) {
  const auto = useId();
  const id = rest.id ?? auto;
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} hideLabel={hideLabel} className={className}>
      <textarea id={id} rows={4} aria-invalid={!!error || undefined} aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined} className={cn(FIELD, 'py-3', fieldBorder(error))} {...rest} />
    </FieldShell>
  );
}

export function Select({ label, error, hint, hideLabel, className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & FieldShellProps) {
  const auto = useId();
  const id = rest.id ?? auto;
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} hideLabel={hideLabel} className={className}>
      <select id={id} aria-invalid={!!error || undefined} className={cn(FIELD, 'h-12 appearance-none bg-[length:16px] bg-[right_12px_center] bg-no-repeat pr-10', fieldBorder(error))} style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 256 256'%3E%3Cpath fill='%236B716D' d='M213.7 101.7l-80 80a8 8 0 0 1-11.4 0l-80-80a8 8 0 0 1 11.4-11.4L128 164.7l74.3-74.4a8 8 0 0 1 11.4 11.4Z'/%3E%3C/svg%3E\")" }} {...rest}>
        {children}
      </select>
    </FieldShell>
  );
}

export function Checkbox({ label, className, ...rest }: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { label: ReactNode }) {
  return (
    <label className={cn('flex min-h-11 cursor-pointer items-center gap-3 text-body-sm text-body', className)}>
      <input type="checkbox" className="size-5 shrink-0 rounded-[6px] accent-[var(--fh-primary)]" {...rest} />
      <span className="flex-1">{label}</span>
    </label>
  );
}

export function RadioRow({ label, description, className, ...rest }: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { label: ReactNode; description?: ReactNode }) {
  return (
    <label className={cn('flex cursor-pointer items-start gap-3 rounded-md border border-hairline p-4 transition-colors has-[:checked]:border-ink has-[:checked]:shadow-[0_0_0_1px_var(--fh-ink)] hover:border-border-strong', className)}>
      <input type="radio" className="mt-0.5 size-5 shrink-0 accent-[var(--fh-primary)]" {...rest} />
      <span className="flex-1">
        <span className="block text-title-sm text-ink">{label}</span>
        {description ? <span className="mt-0.5 block text-caption-sm font-normal text-muted">{description}</span> : null}
      </span>
    </label>
  );
}

/** Label on the left, value on the right: bill lines, order facts. */
export function KeyValue({ label, value, bold, tone, className }: { label: ReactNode; value: ReactNode; bold?: boolean; tone?: 'success' | 'muted'; className?: string }) {
  return (
    <div className={cn('flex items-start justify-between gap-4 py-1.5', bold ? 'text-title-md text-ink' : 'text-body-sm text-body', className)}>
      <span>{label}</span>
      <span className={cn('tabular text-right', tone === 'success' ? 'text-primary' : tone === 'muted' ? 'text-muted' : 'text-ink')}>{value}</span>
    </div>
  );
}
