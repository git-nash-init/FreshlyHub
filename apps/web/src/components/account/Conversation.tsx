'use client';

import { formatDateTime, type ChatMessage } from '@freshlyhub/core';
import { Button, cn } from '@freshlyhub/ui-web';
import { PaperPlaneRight } from '@phosphor-icons/react';
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';

/**
 * A scrolling message log that stays pinned to the newest message. Bubbles differ by side, fill and a
 * spoken sender name, so who said what never depends on colour.
 */
export function MessageList({ messages, themName, typing, empty, className }: { messages: ChatMessage[]; themName: string; typing?: boolean; empty?: ReactNode; className?: string }) {
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length, typing]);

  return (
    <div ref={scroller} role="log" aria-live="polite" aria-label={`Conversation with ${themName}`} tabIndex={0} className={cn('flex flex-col gap-3 overflow-y-auto px-4 py-4', className)}>
      {messages.length === 0 && empty ? <div className="m-auto max-w-xs text-center text-body-sm text-muted">{empty}</div> : null}
      {messages.map((m) => {
        const mine = m.from === 'me';
        return (
          <div key={m.id} className={cn('flex max-w-[85%] flex-col sm:max-w-[70%]', mine ? 'items-end self-end' : 'items-start self-start')}>
            <p className={cn('whitespace-pre-wrap break-words rounded-lg px-3.5 py-2.5 text-body-sm', mine ? 'rounded-br-xs bg-ink text-canvas' : 'rounded-bl-xs bg-surface-strong text-ink')}>
              <span className="sr-only">{mine ? 'You: ' : `${themName}: `}</span>
              {m.text}
            </p>
            <span className="tabular mt-1 px-1 text-caption-sm text-muted">{formatDateTime(m.at)}</span>
          </div>
        );
      })}
      {typing ? <p className="self-start rounded-lg rounded-bl-xs bg-surface-strong px-3.5 py-2.5 text-body-sm text-muted">{themName} is typing</p> : null}
    </div>
  );
}

/** One-line composer. Enter or the button sends; an empty message cannot be sent. */
export function Composer({ onSend, label, placeholder, disabledReason }: { onSend: (text: string) => void; label: string; placeholder: string; disabledReason?: string }) {
  const id = useId();
  const [text, setText] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const value = text.trim();
    if (!value || disabledReason) return;
    onSend(value);
    setText('');
  };
  if (disabledReason) return <p className="border-t border-hairline px-4 py-3.5 text-body-sm text-muted">{disabledReason}</p>;
  return (
    <form onSubmit={submit} className="flex items-center gap-2 border-t border-hairline p-3">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        value={text}
        maxLength={500}
        autoComplete="off"
        enterKeyHint="send"
        placeholder={placeholder}
        onChange={(e) => setText(e.target.value)}
        className="h-11 min-w-0 flex-1 rounded-full border border-border-strong bg-canvas px-4 text-body-md text-ink outline-none placeholder:text-muted-soft focus:border-ink focus:shadow-[0_0_0_1px_var(--fh-ink)]"
      />
      <Button type="submit" disabled={!text.trim()} icon={<PaperPlaneRight weight="fill" className="size-4" aria-hidden="true" />}>
        Send
      </Button>
    </form>
  );
}
