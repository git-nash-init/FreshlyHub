'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';

type Values = Record<string, string>;
export type Validators<T extends Values> = { [K in keyof T]?: (value: string, all: T) => string | undefined };
export type FormStatus = 'idle' | 'sending' | 'sent';

/**
 * State for the site's enquiry forms: values, inline errors (checked on blur and
 * again on submit), focus on the first problem, and a short simulated send.
 */
export function useSiteForm<T extends Values>(initial: T, validators: Validators<T>) {
  const [values, setValues] = useState<T>(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [status, setStatus] = useState<FormStatus>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const check = (name: keyof T, value: string, all: T) => validators[name]?.(value, all);

  function setValue(name: keyof T, value: string) {
    const next = { ...values, [name]: value };
    setValues(next);
    // Once a field has shown an error, re-check it as the person types so the message clears as soon as it is fixed.
    if (errors[name]) setErrors((e) => ({ ...e, [name]: check(name, value, next) }));
  }

  function touch(name: keyof T) {
    setErrors((e) => ({ ...e, [name]: check(name, values[name], values) }));
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;
    const next: Partial<Record<keyof T, string>> = {};
    for (const name of Object.keys(values) as (keyof T)[]) next[name] = check(name, values[name], values);
    setErrors(next);
    const firstBad = (Object.keys(values) as (keyof T)[]).find((name) => next[name]);
    if (firstBad) {
      const field = event.currentTarget.elements.namedItem(String(firstBad));
      if (field instanceof HTMLElement) field.focus();
      else if (field instanceof RadioNodeList && field[0] instanceof HTMLElement) field[0].focus();
      return;
    }
    setStatus('sending');
    timer.current = setTimeout(() => setStatus('sent'), 700);
  }

  function reset() {
    setValues(initial);
    setErrors({});
    setStatus('idle');
  }

  /** Props for the kit's Input, Textarea and Select. */
  function field(name: keyof T & string) {
    return {
      name,
      value: values[name],
      error: errors[name],
      onChange: (e: { target: { value: string } }) => setValue(name, e.target.value),
      onBlur: () => touch(name),
    };
  }

  const errorCount = Object.values(errors).filter(Boolean).length;

  return { values, errors, status, errorCount, setValue, touch, onSubmit, reset, field };
}

/** Keeps a phone field to at most ten digits. */
export const digitsOnly = (value: string, max = 10) => value.replace(/\D/g, '').slice(0, max);
