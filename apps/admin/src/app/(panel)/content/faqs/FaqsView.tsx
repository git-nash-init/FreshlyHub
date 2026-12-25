'use client';

import { makeId, pluralize, useAdminStore, type Faq } from '@freshlyhub/core';
import { Button, ConfirmDialog, Dialog, EmptyState, IconButton, useToast } from '@freshlyhub/ui-web';
import { MagnifyingGlass, PencilSimple, Plus, Question, Trash } from '@phosphor-icons/react';
import { useState, type FormEvent } from 'react';
import { DialogActions, TextAreaField, TextField } from '@/components/catalog/fields';
import { useBusy } from '@/components/catalog/hooks';
import { PageHeader, Panel } from '@/components/kit';

const MAX_QUESTION = 120;
const MAX_ANSWER = 600;

function FaqForm({ faq, topics, onDone }: { faq?: Faq; topics: string[]; onDone: () => void }) {
  const faqs = useAdminStore((s) => s.faqs);
  const saveFaq = useAdminStore((s) => s.saveFaq);
  const toast = useToast();
  const [busy, run] = useBusy();
  const [submitted, setSubmitted] = useState(false);
  const [topic, setTopic] = useState(faq?.topic ?? topics[0] ?? '');
  const [question, setQuestion] = useState(faq?.question ?? '');
  const [answer, setAnswer] = useState(faq?.answer ?? '');

  const errors: Record<string, string> = {};
  if (!topic.trim()) errors.topic = 'Enter a category, for example Delivery.';
  if (!question.trim()) errors.question = 'Enter the question as a customer would ask it.';
  else if (question.length > MAX_QUESTION) errors.question = `Keep the question to ${MAX_QUESTION} characters.`;
  else if (faqs.some((f) => f.id !== faq?.id && f.question.trim().toLowerCase() === question.trim().toLowerCase())) errors.question = 'Another help article already asks this question.';
  if (!answer.trim()) errors.answer = 'Enter the answer.';
  else if (answer.length > MAX_ANSWER) errors.answer = `Keep the answer to ${MAX_ANSWER} characters. Shorter answers get read.`;
  const shown = submitted ? errors : {};

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length > 0) return;
    void run(() => {
      // Reuse the existing spelling of a category so "delivery" and "Delivery" stay one group.
      const existing = topics.find((t) => t.toLowerCase() === topic.trim().toLowerCase());
      saveFaq({ id: faq?.id ?? makeId('faq'), topic: existing ?? topic.trim(), question: question.trim(), answer: answer.trim() });
      toast(faq ? `Help article "${question.trim()}" saved` : `Help article "${question.trim()}" added`, { tone: 'success' });
      onDone();
    });
  };

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      <TextField label="Category" value={topic} onChange={(e) => setTopic(e.target.value)} error={shown.topic} list="faq-topics" placeholder="Delivery" hint="Pick an existing category or type a new one." autoComplete="off" />
      <datalist id="faq-topics">
        {topics.map((t) => (
          <option key={t} value={t} />
        ))}
      </datalist>
      <TextField label="Question" value={question} onChange={(e) => setQuestion(e.target.value)} error={shown.question} counter={{ used: question.length, max: MAX_QUESTION }} placeholder="How fast is delivery?" autoComplete="off" />
      <TextAreaField label="Answer" value={answer} onChange={(e) => setAnswer(e.target.value)} error={shown.answer} counter={{ used: answer.length, max: MAX_ANSWER }} rows={6} />
      <DialogActions>
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={busy}>
          {faq ? 'Save article' : 'Add article'}
        </Button>
      </DialogActions>
    </form>
  );
}

export function FaqsView() {
  const faqs = useAdminStore((s) => s.faqs);
  const deleteFaq = useAdminStore((s) => s.deleteFaq);
  const toast = useToast();
  const [busy, run] = useBusy();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Faq | 'new'>();
  const [deleting, setDeleting] = useState<Faq>();

  const topics = [...new Set(faqs.map((f) => f.topic))];
  const q = query.trim().toLowerCase();
  const matches = q ? faqs.filter((f) => `${f.question} ${f.answer} ${f.topic}`.toLowerCase().includes(q)) : faqs;
  const groups = topics.map((topic) => ({ topic, items: matches.filter((f) => f.topic === topic) })).filter((g) => g.items.length > 0);

  return (
    <>
      <PageHeader
        title="Help articles"
        description="Questions and answers shown in the app's help centre and on the website, grouped by category."
        actions={
          <Button icon={<Plus className="size-4" weight="bold" />} onClick={() => setEditing('new')}>
            Add article
          </Button>
        }
      />

      {faqs.length === 0 ? (
        <Panel>
          <EmptyState icon={<Question />} title="No help articles yet" body="Customers see an empty help centre. Start with the questions support hears most: delivery times, fees and refunds." action={<Button onClick={() => setEditing('new')}>Add article</Button>} />
        </Panel>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <TextField className="w-full max-w-xs" label="Search help articles" hideLabel type="search" placeholder="Search help articles" prefix={<MagnifyingGlass className="size-4" aria-hidden="true" />} value={query} onChange={(e) => setQuery(e.target.value)} />
            <span className="tabular text-caption text-muted" aria-live="polite">
              {q ? `${matches.length} of ${pluralize(faqs.length, 'article')}` : `${pluralize(faqs.length, 'article')} in ${pluralize(topics.length, 'category', 'categories')}`}
            </span>
          </div>

          {groups.length === 0 ? (
            <Panel>
              <div className="py-8 text-center text-body-sm text-muted">
                No help article matches &quot;{query.trim()}&quot;. Check the spelling, or{' '}
                <button type="button" className="font-semibold text-ink underline underline-offset-2" onClick={() => setQuery('')}>
                  clear the search
                </button>
                .
              </div>
            </Panel>
          ) : (
            <div className="grid gap-4">
              {groups.map((group) => (
                <Panel key={group.topic} title={group.topic} description={pluralize(group.items.length, 'article')} flush>
                  <ul className="divide-y divide-hairline-soft">
                    {group.items.map((faq) => (
                      <li key={faq.id} className="flex items-start gap-3 px-5 py-4">
                        <div className="min-w-0 flex-1">
                          <h3 className="text-title-sm text-ink">{faq.question}</h3>
                          <p className="mt-1 line-clamp-2 max-w-3xl text-body-sm text-body">{faq.answer}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-0.5">
                          <IconButton label={`Edit "${faq.question}"`} size="sm" onClick={() => setEditing(faq)}>
                            <PencilSimple className="size-4" />
                          </IconButton>
                          <IconButton label={`Delete "${faq.question}"`} size="sm" onClick={() => setDeleting(faq)}>
                            <Trash className="size-4" />
                          </IconButton>
                        </div>
                      </li>
                    ))}
                  </ul>
                </Panel>
              ))}
            </div>
          )}
        </>
      )}

      <Dialog open={!!editing} onClose={() => setEditing(undefined)} title={editing === 'new' ? 'Add help article' : 'Edit help article'} size="md">
        {editing ? <FaqForm key={editing === 'new' ? 'new' : editing.id} faq={editing === 'new' ? undefined : editing} topics={topics} onDone={() => setEditing(undefined)} /> : null}
      </Dialog>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(undefined)}
        loading={busy}
        onConfirm={() => {
          const target = deleting;
          if (!target) return;
          void run(() => {
            deleteFaq(target.id);
            setDeleting(undefined);
            toast(`Help article "${target.question}" deleted`, { tone: 'success' });
          });
        }}
        title="Delete this help article?"
        body={
          <>
            <p className="font-semibold text-ink">{deleting?.question}</p>
            <p className="mt-2">It is removed from the help centre in the app and on the website. This cannot be undone.</p>
          </>
        }
        confirmLabel="Delete article"
        cancelLabel="Keep article"
        destructive
      />
    </>
  );
}
