import type { Metadata } from 'next';
import { BlogEditView } from './BlogEditView';

export const metadata: Metadata = { title: 'Edit blog post' };

/** `/content/blog/new` writes a new post; any other id edits that post. */
export default async function BlogPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BlogEditView id={decodeURIComponent(id)} />;
}
