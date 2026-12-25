'use client';

import { makeId, useAdminStore } from '@freshlyhub/core';
import { Badge, Button, ConfirmDialog, Dialog, EmptyState, IconButton, useToast } from '@freshlyhub/ui-web';
import { ArrowDown, ArrowUp, ImageSquare, PencilSimple, Plus, Trash } from '@phosphor-icons/react';
import { useState, type FormEvent } from 'react';
import { BannerPreview } from '@/components/catalog/BannerPreview';
import { isBannerActive, type AdminBanner } from '@/components/catalog/extras';
import { DialogActions, Switch, TextField } from '@/components/catalog/fields';
import { useBusy } from '@/components/catalog/hooks';
import { ImageKeyField } from '@/components/catalog/ImagePicker';
import { moveBanner } from '@/components/catalog/store-helpers';
import { PageHeader, Panel } from '@/components/kit';

const MAX_TITLE = 40;
const MAX_SUBTITLE = 80;
const MAX_CTA = 24;

function BannerForm({ banner, onDone }: { banner?: AdminBanner; onDone: () => void }) {
  const categories = useAdminStore((s) => s.categories);
  const saveBanner = useAdminStore((s) => s.saveBanner);
  const toast = useToast();
  const [busy, run] = useBusy();
  const [submitted, setSubmitted] = useState(false);
  const [title, setTitle] = useState(banner?.title ?? '');
  const [subtitle, setSubtitle] = useState(banner?.subtitle ?? '');
  const [cta, setCta] = useState(banner?.cta ?? '');
  const [href, setHref] = useState(banner?.href ?? '');
  const [image, setImage] = useState(banner?.image ?? '');
  const [active, setActive] = useState(banner ? isBannerActive(banner) : true);

  const errors: Record<string, string> = {};
  if (!title.trim()) errors.title = 'Enter the banner title.';
  else if (title.length > MAX_TITLE) errors.title = `Keep the title to ${MAX_TITLE} characters so it fits on a phone.`;
  if (!subtitle.trim()) errors.subtitle = 'Enter a subtitle that says what the banner offers.';
  else if (subtitle.length > MAX_SUBTITLE) errors.subtitle = `Keep the subtitle to ${MAX_SUBTITLE} characters.`;
  if (!cta.trim()) errors.cta = 'Enter the button label, for example Shop fresh.';
  else if (cta.length > MAX_CTA) errors.cta = `Keep the button label to ${MAX_CTA} characters.`;
  if (!href.trim()) errors.href = 'Enter where the banner leads, for example /deals.';
  else if (!/^\/[A-Za-z0-9\-_/?=&%]*$/.test(href.trim())) errors.href = 'Use an in-app path that starts with a slash, such as /category/tea-coffee.';
  if (!image) errors.image = 'Choose a photo. A banner without one is a plain coloured block.';
  const shown = submitted ? errors : {};

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length > 0) return;
    void run(() => {
      const next: AdminBanner = { id: banner?.id ?? makeId('b'), title: title.trim(), subtitle: subtitle.trim(), cta: cta.trim(), href: href.trim(), image, active };
      saveBanner(next);
      toast(banner ? `Banner "${next.title}" saved` : `Banner "${next.title}" added`, { tone: 'success' });
      onDone();
    });
  };

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      <div>
        <p className="mb-1.5 text-caption text-body">Preview</p>
        <BannerPreview banner={{ title, subtitle, cta, image }} />
      </div>
      <TextField label="Title" value={title} onChange={(e) => setTitle(e.target.value)} error={shown.title} counter={{ used: title.length, max: MAX_TITLE }} placeholder="Picked this morning" autoComplete="off" />
      <TextField label="Subtitle" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} error={shown.subtitle} counter={{ used: subtitle.length, max: MAX_SUBTITLE }} placeholder="Vegetables from Kamrup farms, at your door in minutes" autoComplete="off" />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Button label" value={cta} onChange={(e) => setCta(e.target.value)} error={shown.cta} counter={{ used: cta.length, max: MAX_CTA }} placeholder="Shop fresh" autoComplete="off" />
        <TextField label="Link" value={href} onChange={(e) => setHref(e.target.value)} error={shown.href} placeholder="/category/fruits-vegetables" list="banner-links" autoComplete="off" spellCheck={false} />
        <datalist id="banner-links">
          <option value="/deals" />
          {categories.map((c) => (
            <option key={c.id} value={`/category/${c.slug}`} />
          ))}
        </datalist>
      </div>
      <ImageKeyField label="Banner photo" value={image} onChange={setImage} error={shown.image} wide />
      <Switch label="Show this banner" description="Inactive banners stay in this list but are left out of the home screen carousel." checked={active} onChange={setActive} onLabel="Active" offLabel="Inactive" />
      <DialogActions>
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={busy}>
          {banner ? 'Save banner' : 'Add banner'}
        </Button>
      </DialogActions>
    </form>
  );
}

export function BannersView() {
  const banners = useAdminStore((s) => s.banners) as AdminBanner[];
  const saveBanner = useAdminStore((s) => s.saveBanner);
  const deleteBanner = useAdminStore((s) => s.deleteBanner);
  const toast = useToast();
  const [busy, run] = useBusy();
  const [editing, setEditing] = useState<AdminBanner | 'new'>();
  const [deleting, setDeleting] = useState<AdminBanner>();

  const activeCount = banners.filter(isBannerActive).length;

  const move = (index: number, delta: number) => {
    const banner = banners[index];
    if (!banner) return;
    moveBanner(index, delta);
    toast(`Banner "${banner.title}" moved to position ${index + delta + 1} of ${banners.length}`, { tone: 'success' });
  };

  return (
    <>
      <PageHeader
        title="Banners"
        description={banners.length > 0 ? `The carousel at the top of the home screen. ${activeCount} of ${banners.length} are active, shown in this order.` : 'The carousel at the top of the home screen.'}
        actions={
          <Button icon={<Plus className="size-4" weight="bold" />} onClick={() => setEditing('new')}>
            Add banner
          </Button>
        }
      />

      {banners.length === 0 ? (
        <Panel>
          <EmptyState icon={<ImageSquare />} title="No banners yet" body="Without banners the home screen opens straight on the category strip. Add one to feature a category or an offer." action={<Button onClick={() => setEditing('new')}>Add banner</Button>} />
        </Panel>
      ) : (
        <ol className="grid gap-4">
          {banners.map((banner, index) => {
            const active = isBannerActive(banner);
            return (
              <li key={banner.id}>
                <Panel>
                  <div className="grid gap-5 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)_auto] lg:items-center">
                    <BannerPreview banner={banner} className={active ? undefined : 'opacity-60'} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="tabular text-caption text-muted">Position {index + 1}</span>
                        <Badge tone={active ? 'success' : 'neutral'}>{active ? 'Active' : 'Inactive'}</Badge>
                      </div>
                      <h2 className="mt-1 text-title-md text-ink">{banner.title}</h2>
                      <dl className="mt-2 grid gap-1 text-body-sm">
                        <div className="flex gap-2">
                          <dt className="w-20 shrink-0 text-muted">Leads to</dt>
                          <dd className="min-w-0 break-all text-body">{banner.href}</dd>
                        </div>
                        <div className="flex gap-2">
                          <dt className="w-20 shrink-0 text-muted">Photo key</dt>
                          <dd className="min-w-0 break-all text-body">{banner.image}</dd>
                        </div>
                      </dl>
                      <div className="mt-3 max-w-xs">
                        <Switch
                          label={`Show banner "${banner.title}"`}
                          hideLabel
                          checked={active}
                          onLabel="Active"
                          offLabel="Inactive"
                          onChange={(next) => {
                            const updated: AdminBanner = { ...banner, active: next };
                            saveBanner(updated);
                            toast(`Banner "${banner.title}" ${next ? 'activated' : 'deactivated'}`, { tone: 'success' });
                          }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-1 lg:flex-col">
                      <IconButton label={`Move "${banner.title}" up`} variant="outline" size="sm" disabled={index === 0} onClick={() => move(index, -1)}>
                        <ArrowUp className="size-4" />
                      </IconButton>
                      <IconButton label={`Move "${banner.title}" down`} variant="outline" size="sm" disabled={index === banners.length - 1} onClick={() => move(index, 1)}>
                        <ArrowDown className="size-4" />
                      </IconButton>
                      <IconButton label={`Edit "${banner.title}"`} variant="outline" size="sm" onClick={() => setEditing(banner)}>
                        <PencilSimple className="size-4" />
                      </IconButton>
                      <IconButton label={`Delete "${banner.title}"`} variant="outline" size="sm" onClick={() => setDeleting(banner)}>
                        <Trash className="size-4" />
                      </IconButton>
                    </div>
                  </div>
                </Panel>
              </li>
            );
          })}
        </ol>
      )}

      <Dialog open={!!editing} onClose={() => setEditing(undefined)} title={editing === 'new' ? 'Add banner' : 'Edit banner'} size="md">
        {editing ? <BannerForm key={editing === 'new' ? 'new' : editing.id} banner={editing === 'new' ? undefined : editing} onDone={() => setEditing(undefined)} /> : null}
      </Dialog>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(undefined)}
        loading={busy}
        onConfirm={() => {
          const target = deleting;
          if (!target) return;
          void run(() => {
            deleteBanner(target.id);
            setDeleting(undefined);
            toast(`Banner "${target.title}" deleted`, { tone: 'success' });
          });
        }}
        title={`Delete the banner "${deleting?.title ?? ''}"?`}
        body="It is removed from the home screen carousel. To hide it for a while, make it inactive instead. Deleting cannot be undone."
        confirmLabel="Delete banner"
        cancelLabel="Keep banner"
        destructive
      />
    </>
  );
}
