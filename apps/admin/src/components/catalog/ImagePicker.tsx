'use client';

import { IMAGE_KEYS, hasImage } from '@freshlyhub/assets';
import { useAdminStore } from '@freshlyhub/core';
import { Badge, Button, Dialog, Notice, Photo, cn } from '@freshlyhub/ui-web';
import { ImageSquare, MagnifyingGlass } from '@phosphor-icons/react';
import { useState, type HTMLAttributes, type SyntheticEvent } from 'react';
import { TextField } from './fields';

const KEY_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/*
 * React lets a dialog's close event bubble to parent components, unlike the browser. Without this,
 * closing the picker would also run the onClose of a form dialog it sits inside and shut that too.
 */
const CONTAIN_CLOSE = { onClose: (event: SyntheticEvent) => event.stopPropagation() } as HTMLAttributes<HTMLDivElement>;

/** Every image key the console knows about: generated photo files first, then keys already used by records. */
export function useImageKeys(): string[] {
  const products = useAdminStore((s) => s.products);
  const categories = useAdminStore((s) => s.categories);
  const banners = useAdminStore((s) => s.banners);
  const stores = useAdminStore((s) => s.stores);
  const blog = useAdminStore((s) => s.blog);
  const used = [...categories, ...banners, ...stores, ...products, ...blog].map((record) => record.image).filter(Boolean);
  return [...new Set<string>([...(IMAGE_KEYS as readonly string[]), ...used])];
}

/** Small square photo used in table rows. Decorative: the row's text names the item. */
export function Thumb({ imageKey, categoryId, size = 'md', className }: { imageKey: string; categoryId?: string; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  return (
    <span aria-hidden="true" className={cn('block shrink-0', size === 'sm' ? 'size-8' : size === 'lg' ? 'size-16' : 'size-10', className)}>
      <Photo imageKey={imageKey} alt="" categoryId={categoryId} className="size-full rounded-sm" fallback={<ImageSquare className={size === 'lg' ? 'size-6' : 'size-4'} />} />
    </span>
  );
}

/**
 * Shows the chosen photo with a button that opens a grid of existing image keys.
 * Records store the key, not a file, so choosing here never uploads anything.
 */
export function ImageKeyField({ label, value, onChange, error, hint, categoryId, wide }: { label: string; value: string; onChange: (key: string) => void; error?: string; hint?: string; categoryId?: string; /** Preview as a wide banner crop instead of a square. */ wide?: boolean }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [custom, setCustom] = useState('');
  const [customError, setCustomError] = useState<string>();
  const keys = useImageKeys();
  const q = query.trim().toLowerCase();
  const shown = q ? keys.filter((key) => key.includes(q)) : keys;
  const generated = (IMAGE_KEYS as readonly string[]).length;

  const choose = (key: string) => {
    onChange(key);
    setOpen(false);
    setQuery('');
    setCustom('');
    setCustomError(undefined);
  };

  const applyCustom = () => {
    const key = custom.trim().toLowerCase();
    if (!KEY_PATTERN.test(key)) {
      setCustomError('Use lowercase letters, digits and hyphens, for example fv-tomato.');
      return;
    }
    choose(key);
  };

  return (
    <div>
      <p className="mb-1.5 text-caption text-body">{label}</p>
      <div className="flex items-center gap-3">
        <Photo imageKey={value} alt={value ? `Photo for key ${value}` : 'No photo chosen'} categoryId={categoryId} className={cn('shrink-0 rounded-sm border border-hairline', wide ? 'h-16 w-28' : 'size-16')} fallback={<ImageSquare className="size-6" aria-hidden="true" />} />
        <div className="min-w-0">
          <p className="tabular truncate text-body-sm text-ink">{value || 'No photo chosen'}</p>
          {value && !hasImage(value) ? <p className="text-caption-sm text-muted">No photo file exists for this key yet, so a plain tile is shown.</p> : null}
          <Button variant="secondary" size="sm" className="mt-1.5" onClick={() => setOpen(true)}>
            {value ? 'Change photo' : 'Choose photo'}
          </Button>
        </div>
      </div>
      {error ? (
        <p className="mt-1.5 text-caption-sm text-error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-caption-sm text-muted">{hint}</p>
      ) : null}

      <div {...CONTAIN_CLOSE}>
      <Dialog open={open} onClose={() => setOpen(false)} title="Choose a photo" description="Photos are picked by key from the shared photo set." size="lg">
        {generated === 0 ? (
          <Notice tone="info" className="mb-4">
            The photo files for this build have not been generated yet, so every tile is a plain placeholder. The key is still saved, and the photo appears once its file exists.
          </Notice>
        ) : null}
        <TextField
          className="mb-4"
          label="Search image keys"
          hideLabel
          type="search"
          placeholder="Search image keys"
          prefix={<MagnifyingGlass className="size-4" aria-hidden="true" />}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.preventDefault();
          }}
        />

        {shown.length === 0 ? (
          <p className="py-8 text-center text-body-sm text-muted">{keys.length === 0 ? 'No image keys exist yet. Enter one below.' : `No image key contains "${query}". Try a shorter search or enter a key below.`}</p>
        ) : (
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {shown.map((key) => {
              const selected = key === value;
              return (
                <li key={key}>
                  <button type="button" aria-pressed={selected} onClick={() => choose(key)} className={cn('group block w-full rounded-sm border p-1.5 text-left transition-colors', selected ? 'border-ink shadow-[0_0_0_1px_var(--fh-ink)]' : 'border-hairline hover:border-border-strong')}>
                    <span aria-hidden="true" className="block">
                      <Photo imageKey={key} alt="" className="aspect-square rounded-xs" fallback={<ImageSquare className="size-6" />} />
                    </span>
                    <span className="mt-1.5 block truncate text-caption-sm text-body" title={key}>
                      {key}
                    </span>
                    {selected ? <Badge tone="dark" className="mt-1">Selected</Badge> : null}
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <div className="mt-5 border-t border-hairline pt-4">
          <div className="flex items-end gap-2">
            <TextField
              className="flex-1"
              label="Or enter an image key"
              placeholder="fv-tomato"
              value={custom}
              error={customError}
              onChange={(e) => {
                setCustom(e.target.value);
                setCustomError(undefined);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  applyCustom();
                }
              }}
            />
            <Button variant="secondary" size="sm" className={cn('h-10', customError && 'mb-[26px]')} onClick={applyCustom}>
              Use this key
            </Button>
          </div>
        </div>
      </Dialog>
      </div>
    </div>
  );
}
