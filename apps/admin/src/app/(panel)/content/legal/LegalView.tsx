'use client';

import { formatDate, makeId, pluralize, useAdminStore, type LegalDoc } from '@freshlyhub/core';
import { Button, ConfirmDialog, EmptyState, IconButton, cn, useToast } from '@freshlyhub/ui-web';
import { ArrowDown, ArrowUp, FileText, Plus, Trash } from '@phosphor-icons/react';
import { useRef, useState, type FormEvent } from 'react';
import { TextAreaField, TextField } from '@/components/catalog/fields';
import { moveItem, todayIso, useBusy } from '@/components/catalog/hooks';
import { SaveBar } from '@/components/catalog/SaveBar';
import { useUnsavedGuard } from '@/components/catalog/useUnsavedGuard';
import { PageHeader, Panel } from '@/components/kit';

interface SectionDraft {
  key: string;
  heading: string;
  body: string;
}

interface Draft {
  title: string;
  sections: SectionDraft[];
}

const toDraft = (doc: LegalDoc): Draft => ({ title: doc.title, sections: doc.sections.map((s, i) => ({ key: `s${i}`, heading: s.heading, body: s.body })) });

function validate(draft: Draft): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!draft.title.trim()) errors.title = 'Enter the document title.';
  if (draft.sections.length === 0) errors.sections = 'Add at least one section. An empty document cannot be published.';
  for (const section of draft.sections) {
    if (!section.heading.trim()) errors[`${section.key}-heading`] = 'Enter a heading for this section.';
    if (!section.body.trim()) errors[`${section.key}-body`] = 'Enter the text of this section, or remove it.';
  }
  return errors;
}

export function LegalView() {
  const legal = useAdminStore((s) => s.legal);
  const saveLegal = useAdminStore((s) => s.saveLegal);
  const toast = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  const [slug, setSlug] = useState<LegalDoc['slug'] | undefined>(legal[0]?.slug);
  const doc = legal.find((d) => d.slug === slug) ?? legal[0];
  const [baseline, setBaseline] = useState<Draft>(() => (doc ? toDraft(doc) : { title: '', sections: [] }));
  const [draft, setDraft] = useState<Draft>(baseline);
  const [submitted, setSubmitted] = useState(false);
  const [switchTo, setSwitchTo] = useState<LegalDoc>();
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [saving, run] = useBusy();

  const dirty = JSON.stringify(draft) !== JSON.stringify(baseline);
  const { dialog: leaveDialog } = useUnsavedGuard(dirty && !saving, doc ? `"${doc.title}"` : 'this document');
  const allErrors = validate(draft);
  const errors = submitted ? allErrors : {};

  const open = (next: LegalDoc) => {
    const fresh = toDraft(next);
    setSlug(next.slug);
    setBaseline(fresh);
    setDraft(fresh);
    setSubmitted(false);
    setSwitchTo(undefined);
  };

  const patchSection = (key: string, changes: Partial<SectionDraft>) => setDraft((d) => ({ ...d, sections: d.sections.map((s) => (s.key === key ? { ...s, ...changes } : s)) }));
  const addSection = () => {
    const key = makeId('sec');
    setDraft((d) => ({ ...d, sections: [...d.sections, { key, heading: '', body: '' }] }));
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!doc) return;
    setSubmitted(true);
    if (Object.keys(allErrors).length > 0) {
      toast('Fix the highlighted fields before saving this document.', { tone: 'error' });
      window.requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    const snapshot = draft;
    void run(() => {
      const updatedAt = todayIso();
      saveLegal({ slug: doc.slug, title: snapshot.title.trim(), updatedAt, sections: snapshot.sections.map((s) => ({ heading: s.heading.trim(), body: s.body.trim() })) });
      setBaseline(snapshot);
      setSubmitted(false);
      toast(`${snapshot.title.trim()} saved, last updated ${formatDate(updatedAt)}`, { tone: 'success' });
    });
  };

  if (!doc) {
    return (
      <>
        <PageHeader title="Legal pages" description="Terms, policies and the about page shown in the app and on the website." />
        <Panel>
          <EmptyState icon={<FileText />} title="No legal documents" body="This workspace has no legal documents to edit. Resetting the demo data in Settings restores the standard set." />
        </Panel>
      </>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate>
      <PageHeader title="Legal pages" description="Terms, policies and the about page shown in the app and on the website. Saving a document stamps it with today's date." />

      <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <nav aria-label="Legal documents" className="self-start">
          <Panel flush>
            <ul className="p-2">
              {legal.map((item) => {
                const current = item.slug === doc.slug;
                return (
                  <li key={item.slug}>
                    <button type="button" aria-current={current ? 'true' : undefined} onClick={() => (current ? undefined : dirty ? setSwitchTo(item) : open(item))} className={cn('block w-full rounded-sm px-3 py-2 text-left transition-colors', current ? 'bg-surface-strong' : 'hover:bg-surface-soft')}>
                      <span className={cn('block text-body-sm', current ? 'font-semibold text-ink' : 'text-body')}>{item.title}</span>
                      <span className="tabular block text-caption-sm text-muted">Updated {formatDate(item.updatedAt)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </nav>

        <Panel
          title={doc.title}
          description={`Last updated ${formatDate(doc.updatedAt)}. ${pluralize(draft.sections.length, 'section')}.`}
          actions={
            <Button variant="secondary" size="sm" icon={<Plus className="size-4" />} onClick={addSection}>
              Add section
            </Button>
          }
        >
          <div className="grid gap-5">
            <TextField className="max-w-md" label="Document title" value={draft.title} onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))} error={errors.title} autoComplete="off" />

            {errors.sections ? (
              <p className="text-caption-sm text-error" role="alert">
                {errors.sections}
              </p>
            ) : null}

            <ol className="grid gap-4">
              {draft.sections.map((section, index) => (
                <li key={section.key} className="rounded-sm border border-hairline p-4">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <span className="tabular text-caption text-muted">
                      Section {index + 1} of {draft.sections.length}
                    </span>
                    <span className="flex items-center gap-0.5">
                      <IconButton label={`Move section ${index + 1} up`} size="sm" disabled={index === 0} onClick={() => setDraft((d) => ({ ...d, sections: moveItem(d.sections, index, -1) }))}>
                        <ArrowUp className="size-4" />
                      </IconButton>
                      <IconButton label={`Move section ${index + 1} down`} size="sm" disabled={index === draft.sections.length - 1} onClick={() => setDraft((d) => ({ ...d, sections: moveItem(d.sections, index, 1) }))}>
                        <ArrowDown className="size-4" />
                      </IconButton>
                      <IconButton label={`Remove section ${index + 1}${section.heading.trim() ? `, ${section.heading.trim()}` : ''}`} size="sm" onClick={() => setDraft((d) => ({ ...d, sections: d.sections.filter((s) => s.key !== section.key) }))}>
                        <Trash className="size-4" />
                      </IconButton>
                    </span>
                  </div>
                  <div className="grid gap-3">
                    <TextField label="Heading" value={section.heading} onChange={(e) => patchSection(section.key, { heading: e.target.value })} error={errors[`${section.key}-heading`]} autoComplete="off" />
                    <TextAreaField label="Text" value={section.body} onChange={(e) => patchSection(section.key, { body: e.target.value })} error={errors[`${section.key}-body`]} rows={4} />
                  </div>
                </li>
              ))}
            </ol>

            {draft.sections.length > 0 ? (
              <div>
                <Button variant="secondary" size="sm" icon={<Plus className="size-4" />} onClick={addSection}>
                  Add section
                </Button>
              </div>
            ) : null}
          </div>
        </Panel>
      </div>

      <SaveBar dirty={dirty} saving={saving} saveLabel="Save document" onDiscard={() => setConfirmDiscard(true)} />

      <ConfirmDialog
        open={!!switchTo}
        onClose={() => setSwitchTo(undefined)}
        onConfirm={() => {
          if (switchTo) open(switchTo);
        }}
        title="Open another document without saving?"
        body={`Your changes to "${doc.title}" have not been saved. If you open "${switchTo?.title ?? 'another document'}" now they are lost.`}
        confirmLabel="Discard and open"
        cancelLabel="Keep editing"
        destructive
      />
      <ConfirmDialog
        open={confirmDiscard}
        onClose={() => setConfirmDiscard(false)}
        onConfirm={() => {
          setDraft(baseline);
          setSubmitted(false);
          setConfirmDiscard(false);
          toast(`Changes to "${doc.title}" discarded`);
        }}
        title="Discard your changes?"
        body="The document goes back to its last saved version. Sections you removed come back. This cannot be undone."
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        destructive
      />
      {leaveDialog}
    </form>
  );
}
