'use client';

import { cn } from '@freshlyhub/ui-web';
import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react';

export interface OtpInputProps {
  /** Digits typed so far. */
  value: string;
  onChange: (value: string) => void;
  /** Called once every box is filled. */
  onComplete?: (value: string) => void;
  length?: number;
  invalid?: boolean;
  disabled?: boolean;
  /** Id of the element that describes the field (error or hint). */
  describedBy?: string;
  autoFocus?: boolean;
}

/** One box per digit: typing moves forward, Backspace moves back, and a pasted code fills every box. */
export function OtpInput({ value, onChange, onComplete, length = 4, invalid, disabled, describedBy, autoFocus }: OtpInputProps) {
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const focusBox = (i: number) => boxes.current[Math.max(0, Math.min(length - 1, i))]?.focus();

  const commit = (next: string, focusIndex: number) => {
    const clean = next.replace(/\D/g, '').slice(0, length);
    onChange(clean);
    focusBox(focusIndex);
    if (clean.length === length) onComplete?.(clean);
  };

  const onInput = (i: number, raw: string) => {
    let digits = raw.replace(/\D/g, '');
    if (!digits) return;
    // A second character typed into a filled box (without selecting it first) replaces the old digit.
    const current = value[i];
    if (current && digits.length === 2) digits = digits.replace(current, '') || current;
    // Typing over a filled box replaces that digit; autofill may deliver the whole code into one box.
    const next = digits.length > 1 ? digits : value.slice(0, i) + digits + value.slice(i + 1);
    commit(next, digits.length > 1 ? digits.length - 1 : i + 1);
  };

  const onKeyDown = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (value[i]) onChange(value.slice(0, i) + value.slice(i + 1));
      else if (i > 0) {
        onChange(value.slice(0, i - 1) + value.slice(i));
        focusBox(i - 1);
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      focusBox(i - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      focusBox(i + 1);
    }
  };

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const digits = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    if (digits) commit(digits, digits.length - 1);
  };

  return (
    <div role="group" aria-label={`${length}-digit verification code`} aria-describedby={describedBy} className="flex gap-3">
      {Array.from({ length }, (_, i) => (
        <input
          key={i}
          ref={(el) => {
            boxes.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          autoFocus={autoFocus && i === 0}
          aria-label={`Digit ${i + 1} of ${length}`}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          value={value[i] ?? ''}
          onChange={(e) => onInput(i, e.target.value)}
          onKeyDown={(e) => onKeyDown(i, e)}
          onPaste={onPaste}
          onFocus={(e) => e.target.select()}
          className={cn(
            'tabular h-14 w-12 rounded-md border bg-canvas text-center text-display-lg text-ink outline-none transition-shadow focus:border-ink focus:shadow-[0_0_0_1px_var(--fh-ink)] disabled:bg-surface-soft disabled:text-muted',
            invalid ? 'border-error shadow-[0_0_0_1px_var(--fh-error)]' : 'border-border-strong',
          )}
        />
      ))}
    </div>
  );
}
