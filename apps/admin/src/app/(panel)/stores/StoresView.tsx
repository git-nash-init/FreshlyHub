'use client';

import { pluralize, useAdminStore } from '@freshlyhub/core';
import { Badge, ButtonLink, Card, EmptyState, Photo, Rating, useToast } from '@freshlyhub/ui-web';
import { Storefront } from '@phosphor-icons/react';
import Link from 'next/link';
import { prepMinutes, type AdminStore } from '@/components/catalog/extras';
import { Switch } from '@/components/catalog/fields';
import { PageHeader, Panel } from '@/components/kit';

export function StoresView() {
  const stores = useAdminStore((s) => s.stores) as AdminStore[];
  const products = useAdminStore((s) => s.products);
  const saveStore = useAdminStore((s) => s.saveStore);
  const toast = useToast();

  const openCount = stores.filter((s) => s.isOpen).length;

  return (
    <>
      <PageHeader title="Stores and hubs" description={stores.length > 0 ? `${pluralize(stores.length, 'location')}, ${openCount} open for orders now. Hubs are run by FreshlyHub and partner stores prepare specialist items to order.` : 'The places orders are packed and collected from.'} />

      {stores.length === 0 ? (
        <Panel>
          <EmptyState icon={<Storefront />} title="No stores yet" body="There are no stores in this workspace. Resetting the demo data in Settings restores the sample stores." action={<ButtonLink href="/settings">Open settings</ButtonLink>} />
        </Panel>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {stores.map((store) => {
            const count = products.filter((p) => p.storeId === store.id).length;
            return (
              <Card as="li" key={store.id} className="flex flex-col overflow-hidden bg-canvas">
                <div aria-hidden="true">
                  <Photo imageKey={store.image} alt="" dimmed={!store.isOpen} className="aspect-[16/7]" fallback={<Storefront className="size-8" />} />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-title-md text-ink">
                      <Link href={`/stores/${store.id}`} className="hover:underline">
                        {store.name}
                      </Link>
                    </h2>
                    <Badge tone={store.kind === 'hub' ? 'dark' : 'neutral'}>{store.kind === 'hub' ? 'Hub' : 'Partner store'}</Badge>
                  </div>
                  <p className="mt-0.5 text-body-sm text-muted">{store.area}</p>
                  <p className="mt-2 line-clamp-2 text-body-sm text-body">{store.speciality}</p>

                  <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-body-sm">
                    <div>
                      <dt className="text-caption-sm text-muted">Hours</dt>
                      <dd className="tabular text-ink">
                        {store.opensAt} to {store.closesAt}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-caption-sm text-muted">Rating</dt>
                      <dd>
                        <Rating value={store.rating} count={store.ratingCount} />
                      </dd>
                    </div>
                    <div>
                      <dt className="text-caption-sm text-muted">Prep time</dt>
                      <dd className="tabular text-ink">{prepMinutes(store)} min</dd>
                    </div>
                    <div>
                      <dt className="text-caption-sm text-muted">Products</dt>
                      <dd className="tabular text-ink">{count}</dd>
                    </div>
                  </dl>

                  <div className="mt-auto pt-4">
                    <div className="border-t border-hairline pt-4">
                      <Switch
                        label="Taking orders"
                        description={store.isOpen ? 'Customers can order from here.' : 'Shown to customers as closed.'}
                        checked={store.isOpen}
                        onLabel="Open"
                        offLabel="Closed"
                        onChange={(next) => {
                          saveStore({ ...store, isOpen: next });
                          toast(`${store.name} marked ${next ? 'open' : 'closed'}`, { tone: 'success' });
                        }}
                      />
                      <ButtonLink href={`/stores/${store.id}`} variant="secondary" size="sm" className="mt-4">
                        Edit store
                      </ButtonLink>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </ul>
      )}
    </>
  );
}
