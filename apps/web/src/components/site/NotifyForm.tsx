'use client';

import { formatPhone, validatePhone } from '@freshlyhub/core';
import { Button, Input } from '@freshlyhub/ui-web';
import { CheckCircle } from '@phosphor-icons/react';
import { useState, type FormEvent } from 'react';
import { digitsOnly } from './forms/useSiteForm';

/**
 * "Text me when…": one phone field, validated, with the confirmation shown in place.
 * `success` is the confirmation sentence; `{phone}` in it is replaced with the number entered.
 */
export function NotifyForm({ success, idPrefix = 'notify', buttonLabel = 'Notify me' }: { success: string; idPrefix?: string; buttonLabel?: string }) {
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string>();
  const [sentTo, setSentTo] = useState<string>();

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const problem = validatePhone(phone);
    setError(problem);
    if (!problem) setSentTo(phone);
  }

  if (sentTo) {
    return (
      <p role="status" className="flex items-start gap-2 text-body-sm text-ink">
        <CheckCircle weight="fill" className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
        <span>{success.replace('{phone}', formatPhone(sentTo))}</span>
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <Input
        id={`${idPrefix}-phone`}
        label="Mobile number"
        name="phone"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        prefix="+91"
        placeholder="98640 12345"
        value={phone}
        error={error}
        onChange={(e) => {
          const next = digitsOnly(e.target.value);
          setPhone(next);
          if (error) setError(validatePhone(next));
        }}
        className="flex-1"
      />
      <Button type="submit" variant="secondary" className="h-12! sm:mt-[23px]">
        {buttonLabel}
      </Button>
    </form>
  );
}
