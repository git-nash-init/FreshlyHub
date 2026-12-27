'use client';

import { Button } from '@freshlyhub/ui-web';

/** Sticky bar at the foot of a page-level form. Place it as the last child of the <form>. */
export function SaveBar({ dirty, saving, saveLabel, onDiscard, alwaysSavable, note }: { dirty: boolean; saving: boolean; saveLabel: string; onDiscard: () => void; /** Allow saving a brand new record before anything has been typed. */ alwaysSavable?: boolean; note?: string }) {
  return (
    <div className="sticky bottom-[var(--fh-tabbar)] z-20 -mx-4 mt-6 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-hairline bg-canvas px-4 py-3 lg:-mx-8 lg:px-8">
      <p className="text-caption text-muted" aria-live="polite">
        {dirty ? 'You have unsaved changes.' : (note ?? 'No unsaved changes.')}
      </p>
      <div className="flex w-full items-center gap-2 max-sm:*:flex-1 sm:w-auto">
        <Button variant="ghost" disabled={!dirty || saving} onClick={onDiscard}>
          Discard changes
        </Button>
        <Button type="submit" loading={saving} disabled={!dirty && !alwaysSavable}>
          {saveLabel}
        </Button>
      </div>
    </div>
  );
}
