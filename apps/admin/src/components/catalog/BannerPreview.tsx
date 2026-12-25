import type { Banner } from '@freshlyhub/core';
import { Photo, cn } from '@freshlyhub/ui-web';
import { ImageSquare } from '@phosphor-icons/react';

/** A home-screen banner drawn the way the customer apps lay it out: copy on the left, photo on the right. */
export function BannerPreview({ banner, className }: { banner: Pick<Banner, 'title' | 'subtitle' | 'cta' | 'image'>; className?: string }) {
  return (
    <div className={cn('flex min-h-[132px] overflow-hidden rounded-lg border border-hairline bg-primary-tint', className)}>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 p-4">
        <p className="line-clamp-2 text-title-md text-ink">{banner.title || 'Banner title'}</p>
        <p className="line-clamp-2 text-caption-sm text-body">{banner.subtitle || 'Subtitle'}</p>
        <span className="mt-2 inline-flex h-8 w-fit max-w-full items-center truncate rounded-sm bg-primary px-3 text-caption font-semibold text-on-primary">{banner.cta || 'Button label'}</span>
      </div>
      <div aria-hidden="true" className="flex w-2/5 shrink-0">
        <Photo imageKey={banner.image} alt="" className="flex-1" fallback={<ImageSquare className="size-7" />} />
      </div>
    </div>
  );
}
