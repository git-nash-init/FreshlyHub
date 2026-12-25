'use client';

import { formatDate, makeId, useAdminStore } from '@freshlyhub/core';
import { ButtonLink, ConfirmDialog, EmptyState, useToast } from '@freshlyhub/ui-web';
import { Article } from '@phosphor-icons/react';
import { useRouter } from 'next/navigation';
import { useRef, useState, type FormEvent } from 'react';
import { isPostPublished, type AdminBlogPost } from '@/components/catalog/extras';
import { Switch, TextAreaField, TextField } from '@/components/catalog/fields';
import { slugify, todayIso, useBusy } from '@/components/catalog/hooks';
import { ImageKeyField } from '@/components/catalog/ImagePicker';
import { Markdown, toParagraphs, wordCount } from '@/components/catalog/markdown';
import { SaveBar } from '@/components/catalog/SaveBar';
import { useUnsavedGuard } from '@/components/catalog/useUnsavedGuard';
import { FormSection, PageHeader, Panel } from '@/components/kit';

interface Draft {
  title: string;
  slug: string;
  /** False while the slug still follows the title automatically. */
  slugEdited: boolean;
  excerpt: string;
  body: string;
  image: string;
  published: boolean;
}

const MAX_TITLE = 90;
const MAX_EXCERPT = 160;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const toDraft = (post?: AdminBlogPost): Draft =>
  post
    ? { title: post.title, slug: post.slug, slugEdited: true, excerpt: post.excerpt, body: post.body.join('\n\n'), image: post.image, published: isPostPublished(post) }
    : { title: '', slug: '', slugEdited: false, excerpt: '', body: '', image: '', published: false };

const readMinutes = (text: string) => Math.max(1, Math.round(wordCount(text) / 200));

function BlogForm({ post }: { post?: AdminBlogPost }) {
  const isNew = !post;
  const blog = useAdminStore((s) => s.blog);
  const saveBlog = useAdminStore((s) => s.saveBlog);
  const router = useRouter();
  const toast = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  const [baseline, setBaseline] = useState<Draft>(() => toDraft(post));
  const [draft, setDraft] = useState<Draft>(baseline);
  const [submitted, setSubmitted] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [saving, run] = useBusy();

  const dirty = JSON.stringify(draft) !== JSON.stringify(baseline);
  const { dialog: leaveDialog } = useUnsavedGuard(dirty && !saving, isNew ? 'this new post' : `"${post?.title}"`);
  const patch = (changes: Partial<Draft>) => setDraft((d) => ({ ...d, ...changes }));

  const allErrors: Record<string, string> = {};
  if (!draft.title.trim()) allErrors.title = 'Enter the post title.';
  else if (draft.title.length > MAX_TITLE) allErrors.title = `Keep the title to ${MAX_TITLE} characters.`;
  if (!draft.slug) allErrors.slug = 'Enter the last part of the web address, for example a-short-guide-to-assam-tea.';
  else if (!SLUG.test(draft.slug)) allErrors.slug = 'Use lowercase letters and digits separated by single hyphens.';
  else if (blog.some((p) => p.id !== post?.id && p.slug === draft.slug)) allErrors.slug = 'Another post already uses this address. Change a word to make it different.';
  if (!draft.excerpt.trim()) allErrors.excerpt = 'Enter a one or two sentence summary for the blog list.';
  else if (draft.excerpt.length > MAX_EXCERPT) allErrors.excerpt = `Keep the excerpt to ${MAX_EXCERPT} characters.`;
  if (!draft.body.trim()) allErrors.body = 'Write the post.';
  if (!draft.image) allErrors.image = 'Choose a cover photo.';
  const errors = submitted ? allErrors : {};

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(allErrors).length > 0) {
      toast('Fix the highlighted fields before saving this post.', { tone: 'error' });
      window.requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    const snapshot = draft;
    void run(() => {
      const next: AdminBlogPost = {
        id: post?.id ?? makeId('blog'),
        slug: snapshot.slug,
        title: snapshot.title.trim(),
        excerpt: snapshot.excerpt.trim(),
        image: snapshot.image,
        date: post?.date ?? todayIso(),
        readMin: readMinutes(snapshot.body),
        body: toParagraphs(snapshot.body),
        published: snapshot.published,
      };
      saveBlog(next);
      const state = next.published ? 'published' : 'saved as a draft';
      if (isNew) {
        toast(`Blog post "${next.title}" ${state}`, { tone: 'success' });
        router.replace(`/content/blog/${next.id}`);
      } else {
        toast(`Blog post "${next.title}" ${next.published ? 'saved and published' : 'saved as a draft'}`, { tone: 'success' });
        setBaseline(snapshot);
        setSubmitted(false);
      }
    });
  };

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
        <Panel>
          <FormSection title="Post" description="The title, web address and the summary shown in the blog list.">
            <TextField
              label="Title"
              value={draft.title}
              onChange={(e) => patch(draft.slugEdited ? { title: e.target.value } : { title: e.target.value, slug: slugify(e.target.value).slice(0, 70) })}
              error={errors.title}
              counter={{ used: draft.title.length, max: MAX_TITLE }}
              placeholder="A short guide to Assam tea"
              autoComplete="off"
            />
            <TextField
              label="Web address"
              prefix="/"
              value={draft.slug}
              onChange={(e) => patch({ slug: e.target.value.toLowerCase().replace(/\s+/g, '-'), slugEdited: true })}
              error={errors.slug}
              hint={draft.slugEdited ? 'Changing the address of a published post breaks links people have already shared.' : 'Filled in from the title. Edit it if you want something shorter.'}
              autoComplete="off"
              spellCheck={false}
            />
            <TextAreaField label="Excerpt" value={draft.excerpt} onChange={(e) => patch({ excerpt: e.target.value })} error={errors.excerpt} counter={{ used: draft.excerpt.length, max: MAX_EXCERPT }} rows={2} />
            <ImageKeyField label="Cover photo" value={draft.image} onChange={(image) => patch({ image })} error={errors.image} wide />
          </FormSection>

          <FormSection title="Body" description="Plain text with simple markdown. Leave a blank line between paragraphs.">
            <TextAreaField
              label="Post body"
              value={draft.body}
              onChange={(e) => patch({ body: e.target.value })}
              error={errors.body}
              rows={16}
              hint={
                <>
                  Start a line with <code># </code> or <code>## </code> for a heading and <code>- </code> for a list item. Wrap words in <code>**two asterisks**</code> for bold or <code>*one*</code> for italic. {wordCount(draft.body)} words, about {readMinutes(draft.body)} min to read.
                </>
              }
            />
          </FormSection>

          <FormSection title="Visibility" description="Drafts are saved here but stay off the website.">
            <Switch label="Published" description={draft.published ? 'The post is listed on the website blog.' : 'Only people with access to this console can see the post.'} checked={draft.published} onChange={(published) => patch({ published })} onLabel="Published" offLabel="Draft" />
          </FormSection>
        </Panel>

        <aside aria-label="Post preview" className="xl:sticky xl:top-24 xl:self-start">
          <Panel title="Preview" description="The body as it is rendered on the website.">
            <article>
              <p className="text-caption-sm text-muted">
                {post ? formatDate(post.date) : 'Not saved yet'}, {readMinutes(draft.body)} min read
              </p>
              <h2 className="mt-1 text-display-sm text-ink">{draft.title.trim() || 'Post title'}</h2>
              {draft.excerpt.trim() ? <p className="mt-2 text-body-sm text-muted">{draft.excerpt.trim()}</p> : null}
              <div className="mt-4 border-t border-hairline pt-4">{draft.body.trim() ? <Markdown text={draft.body} /> : <p className="text-body-sm text-muted">The post body appears here as you write.</p>}</div>
            </article>
          </Panel>
        </aside>
      </div>

      <SaveBar dirty={dirty} saving={saving} saveLabel={draft.published ? 'Save and publish' : 'Save draft'} alwaysSavable={isNew} onDiscard={() => setConfirmDiscard(true)} note={isNew ? 'Nothing written yet.' : undefined} />

      <ConfirmDialog
        open={confirmDiscard}
        onClose={() => setConfirmDiscard(false)}
        onConfirm={() => {
          setDraft(baseline);
          setSubmitted(false);
          setConfirmDiscard(false);
          toast(isNew ? 'New post cleared' : `Changes to "${post?.title}" discarded`);
        }}
        title="Discard your changes?"
        body={isNew ? 'Everything written in this form is cleared. Nothing has been saved yet.' : 'The form goes back to the last saved version of this post. This cannot be undone.'}
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        destructive
      />
      {leaveDialog}
    </form>
  );
}

export function BlogEditView({ id }: { id: string }) {
  const post = useAdminStore((s) => s.blog.find((p) => p.id === id)) as AdminBlogPost | undefined;

  if (id === 'new') {
    return (
      <>
        <PageHeader title="New blog post" description="Save it as a draft first if it is not ready to go on the website." back={{ href: '/content/blog', label: 'Blog' }} />
        <BlogForm />
      </>
    );
  }

  if (!post) {
    return (
      <>
        <PageHeader title="Post not found" back={{ href: '/content/blog', label: 'Blog' }} />
        <Panel>
          <EmptyState icon={<Article />} title="There is no blog post with this address" body={`No post has the id "${id}". It may have been deleted, or the link may be mistyped.`} action={<ButtonLink href="/content/blog">Back to the blog</ButtonLink>} />
        </Panel>
      </>
    );
  }

  return (
    <>
      <PageHeader title={post.title} description={`First saved on ${formatDate(post.date)}.`} back={{ href: '/content/blog', label: 'Blog' }} />
      <BlogForm key={post.id} post={post} />
    </>
  );
}
