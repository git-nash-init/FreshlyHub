'use client';

import type { Faq } from '@freshlyhub/core';
import { Button, Input } from '@freshlyhub/ui-web';
import { MagnifyingGlass } from '@phosphor-icons/react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { FaqItem } from './FaqItem';
import { TEXT_LINK } from './ui';

const slug = (topic: string) => `faq-${topic.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

/** Questions grouped by topic, with a search box that filters on the question and the answer. */
export function FaqList({ faqs }: { faqs: Faq[] }) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const groups = useMemo(() => {
    const words = q.split(/\s+/).filter(Boolean);
    const matches = words.length ? faqs.filter((f) => words.every((w) => `${f.question} ${f.answer} ${f.topic}`.toLowerCase().includes(w))) : faqs;
    const byTopic = new Map<string, Faq[]>();
    for (const faq of matches) byTopic.set(faq.topic, [...(byTopic.get(faq.topic) ?? []), faq]);
    return [...byTopic.entries()];
  }, [faqs, q]);

  const topics = useMemo(() => [...new Set(faqs.map((f) => f.topic))], [faqs]);
  const count = groups.reduce((n, [, list]) => n + list.length, 0);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
      <div className="self-start lg:sticky lg:top-28">
        <form role="search" onSubmit={(e) => e.preventDefault()}>
          <Input
            label="Search the questions"
            type="search"
            name="q"
            enterKeyHint="search"
            placeholder="Try refund, wallet or cancel"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            prefix={<MagnifyingGlass className="size-5" aria-hidden="true" />}
          />
        </form>
        <p className="mt-2 text-caption text-muted" role="status" aria-live="polite">
          {q ? (count === 0 ? 'No questions match.' : count === 1 ? '1 question matches.' : `${count} questions match.`) : `${faqs.length} questions in ${topics.length} topics.`}
        </p>
        {!q ? (
          <nav aria-label="Topics" className="mt-5 max-lg:hidden">
            <ul className="border-t border-hairline">
              {topics.map((topic) => (
                <li key={topic} className="border-b border-hairline">
                  <a href={`#${slug(topic)}`} className="flex min-h-11 items-center text-title-sm text-ink hover:underline">
                    {topic}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>

      <div className="min-w-0">
        {groups.length === 0 ? (
          <div className="rounded-lg border border-hairline p-6">
            <h2 className="text-display-sm text-ink">Nothing matches &ldquo;{query.trim()}&rdquo;</h2>
            <p className="mt-1.5 max-w-[52ch] text-body-md text-body">
              Try a shorter word, or{' '}
              <Link href="/contact" className={TEXT_LINK}>
                ask us directly
              </Link>
              . A person replies within a few hours.
            </p>
            <Button variant="secondary" className="mt-4" onClick={() => setQuery('')}>
              Show all questions
            </Button>
          </div>
        ) : (
          groups.map(([topic, list]) => (
            <section key={topic} aria-labelledby={slug(topic)} className="mb-10 last:mb-0">
              <h2 id={slug(topic)} className="scroll-mt-28 border-b border-ink pb-3 text-display-lg text-ink">
                {topic}
              </h2>
              {list.map((faq) => (
                <FaqItem key={faq.id} question={faq.question} answer={faq.answer} />
              ))}
            </section>
          ))
        )}
      </div>
    </div>
  );
}
