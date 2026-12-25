'use client';

import { formatDate, useAdminStore } from '@freshlyhub/core';
import { Badge, ButtonLink, ConfirmDialog, EmptyState, IconButton, useToast } from '@freshlyhub/ui-web';
import { Article, PencilSimple, Plus, Trash } from '@phosphor-icons/react';
import Link from 'next/link';
import { useState } from 'react';
import { isPostPublished, type AdminBlogPost } from '@/components/catalog/extras';
import { useBusy } from '@/components/catalog/hooks';
import { Thumb } from '@/components/catalog/ImagePicker';
import { DataTable, FilterSelect, PageHeader, Panel, type Column } from '@/components/kit';

type StatusFilter = 'all' | 'published' | 'draft';

export function BlogView() {
  const blog = useAdminStore((s) => s.blog) as AdminBlogPost[];
  const deleteBlog = useAdminStore((s) => s.deleteBlog);
  const toast = useToast();
  const [busy, run] = useBusy();
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [deleting, setDeleting] = useState<AdminBlogPost>();

  const rows = filter === 'all' ? blog : blog.filter((p) => isPostPublished(p) === (filter === 'published'));

  const columns: Column<AdminBlogPost>[] = [
    {
      key: 'title',
      header: 'Post',
      sortValue: (p) => p.title.toLowerCase(),
      cell: (p) => (
        <span className="flex items-center gap-3">
          <Thumb imageKey={p.image} />
          <span className="min-w-0">
            <span className="block max-w-[360px] truncate">{p.title}</span>
            <span className="block max-w-[360px] truncate text-caption-sm font-normal text-muted">/{p.slug}</span>
          </span>
        </span>
      ),
    },
    { key: 'date', header: 'Date', hideBelow: 'md', sortValue: (p) => p.date, cell: (p) => <span className="tabular whitespace-nowrap">{formatDate(p.date)}</span> },
    { key: 'read', header: 'Read time', align: 'right', hideBelow: 'md', sortValue: (p) => p.readMin, cell: (p) => `${p.readMin} min` },
    { key: 'status', header: 'Status', sortValue: (p) => (isPostPublished(p) ? 0 : 1), cell: (p) => <Badge tone={isPostPublished(p) ? 'success' : 'neutral'}>{isPostPublished(p) ? 'Published' : 'Draft'}</Badge> },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      cell: (p) => (
        <span className="relative z-10 inline-flex items-center gap-0.5">
          <Link href={`/content/blog/${p.id}`} aria-label={`Edit ${p.title}`} title={`Edit ${p.title}`} className="inline-flex size-8 items-center justify-center rounded-full text-ink hover:bg-surface-strong">
            <PencilSimple className="size-4" />
          </Link>
          <IconButton label={`Delete ${p.title}`} size="sm" onClick={() => setDeleting(p)}>
            <Trash className="size-4" />
          </IconButton>
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Blog"
        description="Stories about produce, growers and how FreshlyHub works. Published posts appear on the website."
        actions={
          <ButtonLink href="/content/blog/new" icon={<Plus className="size-4" weight="bold" />}>
            New post
          </ButtonLink>
        }
      />

      <Panel flush>
        {blog.length === 0 ? (
          <EmptyState icon={<Article />} title="No blog posts yet" body="Write the first post to give the website something to read beyond the shop." action={<ButtonLink href="/content/blog/new">New post</ButtonLink>} />
        ) : (
          <DataTable
            label="Blog posts"
            rows={rows}
            columns={columns}
            rowKey={(p) => p.id}
            rowHref={(p) => `/content/blog/${p.id}`}
            searchText={(p) => `${p.title} ${p.excerpt} ${p.slug}`}
            searchPlaceholder="Search posts"
            initialSort={{ key: 'date', direction: 'desc' }}
            toolbar={
              <FilterSelect<StatusFilter>
                label="Status"
                value={filter}
                onChange={setFilter}
                options={[
                  { value: 'all', label: 'All' },
                  { value: 'published', label: 'Published' },
                  { value: 'draft', label: 'Draft' },
                ]}
              />
            }
            empty={
              filter === 'all' ? (
                'No blog posts yet.'
              ) : (
                <span>
                  No posts are {filter === 'published' ? 'published' : 'in draft'}.{' '}
                  <button type="button" className="font-semibold text-ink underline underline-offset-2" onClick={() => setFilter('all')}>
                    Show all posts
                  </button>
                </span>
              )
            }
          />
        )}
      </Panel>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(undefined)}
        loading={busy}
        onConfirm={() => {
          const target = deleting;
          if (!target) return;
          void run(() => {
            deleteBlog(target.id);
            setDeleting(undefined);
            toast(`Blog post "${target.title}" deleted`, { tone: 'success' });
          });
        }}
        title={`Delete "${deleting?.title ?? ''}"?`}
        body="The post is removed from the website and its link stops working. To take it down for a while, edit it and switch Published off instead. Deleting cannot be undone."
        confirmLabel="Delete post"
        cancelLabel="Keep post"
        destructive
      />
    </>
  );
}
