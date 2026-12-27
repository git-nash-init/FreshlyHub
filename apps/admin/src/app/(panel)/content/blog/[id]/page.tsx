import type { Metadata } from 'next';
import { WithRouteId } from '@/components/RouteId';
import { exportedIds } from '@/lib/export';
import { BlogEditView } from './BlogEditView';

export const metadata: Metadata = { title: 'Edit blog post' };

export const generateStaticParams = exportedIds;

/** `/content/blog/new` writes a new post; any other id edits that post. */
export default async function BlogPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <WithRouteId key={id} id={decodeURIComponent(id)}>
      <BlogEditView id={decodeURIComponent(id)} />
    </WithRouteId>
  );
}
