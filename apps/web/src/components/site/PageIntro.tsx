import type { ReactNode } from 'react';
import { CONTAINER, H1_PAGE, LEAD, cx } from './ui';

/** Opening block for inner pages: title, a lead paragraph, optional actions, and an optional visual on the right. */
export function PageIntro({ title, lead, children, aside, tight }: { title: string; lead?: ReactNode; children?: ReactNode; aside?: ReactNode; /** Less space below, for pages whose content starts straight away. */ tight?: boolean }) {
  return (
    <div className={cx(CONTAINER, 'pt-10 sm:pt-14 lg:pt-20', tight ? 'pb-8 lg:pb-12' : 'pb-10 lg:pb-16', aside ? 'grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:gap-16' : null)}>
      <div className="min-w-0 max-w-[720px]">
        <h1 className={H1_PAGE}>{title}</h1>
        {lead ? <p className={cx(LEAD, 'mt-4 max-w-[60ch]')}>{lead}</p> : null}
        {children ? <div className="mt-6">{children}</div> : null}
      </div>
      {aside}
    </div>
  );
}
