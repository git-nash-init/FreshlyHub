'use client';

import { formatDate, isActiveOrder, useAdminStore } from '@freshlyhub/core';
import { Badge, Photo, cn } from '@freshlyhub/ui-web';
import { ArrowUUpLeft, Basket, CaretRight, CheckCircle, ClockCountdown, CurrencyInr, Headset, IdentificationCard, Moped, Package, Receipt, Stack, Timer } from '@phosphor-icons/react';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { ColumnChart, type ColumnDatum } from '@/components/charts/ColumnChart';
import { ChartFigure } from '@/components/charts/frame';
import { LineChart } from '@/components/charts/LineChart';
import { RankedBars } from '@/components/charts/RankedBars';
import { PageHeader, Panel, StatCard } from '@/components/kit';
import { RANGE_COMPARE, RANGE_NOUN, RANGE_OPTIONS, categorySales, change, compactRupees, count, hourLabel, hourlyToday, longDate, minutes, percent, productSales, rangeDays, shortDate, totals, weekdayAverages, wholeRupees, type RangeKey } from './analytics';
import { OrderStatusBadge, VEHICLE_LABEL } from './status';
import { elapsedMs, formatElapsed, isLate, needsRider, useNow } from './time';
import { Person, SegmentedControl, SimpleTable, TextLink } from './ui';

interface TrendPoint {
  label: string;
  title: string;
  revenue: number | null;
  orders: number | null;
}

/** Revenue above orders on one shared x axis. Two plots, not two scales on one plot. */
function TrendPair({ points, cumulative }: { points: TrendPoint[]; cumulative: boolean }) {
  const [active, setActive] = useState<number | null>(null);
  const filled = points.filter((p) => p.revenue !== null);
  const lastPoint = filled[filled.length - 1];
  const best = filled.reduce<TrendPoint | undefined>((top, p) => (!top || (p.revenue ?? 0) > (top.revenue ?? 0) ? p : top), undefined);
  const summary = !lastPoint
    ? 'No figures for this period yet.'
    : cumulative
      ? `Running totals for today. By ${lastPoint.label}, revenue had reached ${wholeRupees(lastPoint.revenue ?? 0)} from ${count(lastPoint.orders ?? 0)} orders.`
      : `Daily revenue and orders from ${filled[0].title} to ${lastPoint.title}. The best day was ${best?.title}, with ${wholeRupees(best?.revenue ?? 0)} from ${count(best?.orders ?? 0)} orders.`;
  return (
    <ChartFigure
      label={cumulative ? 'Revenue so far today, in rupees' : 'Revenue per day, in rupees'}
      summary={summary}
      table={{
        caption: cumulative ? 'Running revenue and orders for today, by hour' : 'Revenue and orders per day',
        columns: [cumulative ? 'By' : 'Day', 'Revenue', 'Orders'],
        rows: filled.map((p) => [cumulative ? p.label : p.title, wholeRupees(p.revenue ?? 0), count(p.orders ?? 0)]),
      }}
    >
      <LineChart
        label={cumulative ? 'Revenue so far today' : 'Revenue per day'}
        seriesName="Revenue"
        points={points.map((p) => ({ label: p.label, title: p.title, value: p.revenue }))}
        format={wholeRupees}
        axisFormat={compactRupees}
        area
        showXAxis={false}
        height={168}
        activeIndex={active}
        onActiveIndexChange={setActive}
        extraRows={(i) => [{ name: 'Orders', value: count(points[i].orders ?? 0) }]}
      />
      <p className="mb-1 mt-3 text-caption text-muted">{cumulative ? 'Orders so far today' : 'Orders per day'}</p>
      <LineChart
        label={cumulative ? 'Orders so far today' : 'Orders per day'}
        seriesName="Orders"
        points={points.map((p) => ({ label: p.label, title: p.title, value: p.orders }))}
        format={count}
        area
        height={150}
        activeIndex={active}
        onActiveIndexChange={setActive}
        extraRows={(i) => [{ name: 'Revenue', value: wholeRupees(points[i].revenue ?? 0) }]}
      />
    </ChartFigure>
  );
}

function AttentionRow({ href, icon, value, label, hint }: { href: string; icon: ReactNode; value: number; label: string; hint: string }) {
  const clear = value === 0;
  return (
    <li>
      <Link href={href} className="group flex items-center gap-3 border-b border-hairline-soft px-5 py-3 transition-colors hover:bg-surface-soft">
        <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-full [&>svg]:size-[18px]', clear ? 'bg-surface-soft text-muted' : 'bg-warning-tint text-warning')}>{icon}</span>
        <span className="min-w-0 flex-1">
          <span className={cn('block text-title-sm', clear ? 'text-body' : 'text-ink')}>{label}</span>
          <span className="block text-caption-sm font-normal text-muted">{clear ? 'Nothing waiting' : hint}</span>
        </span>
        <span className={cn('tabular text-display-sm', clear ? 'text-muted-soft' : 'text-ink')}>{value}</span>
        <CaretRight className="size-4 shrink-0 text-muted group-hover:text-ink" aria-hidden="true" />
      </Link>
    </li>
  );
}

export function DashboardView() {
  const orders = useAdminStore((s) => s.orders);
  const riders = useAdminStore((s) => s.riders);
  const tickets = useAdminStore((s) => s.tickets);
  const inventory = useAdminStore((s) => s.inventory);
  const products = useAdminStore((s) => s.products);
  const categories = useAdminStore((s) => s.categories);
  const now = useNow();
  const [range, setRange] = useState<RangeKey>('today');

  const { current, previous } = rangeDays(range);
  const cur = totals(current);
  const prev = totals(previous);
  const today = range === 'today';
  const compare = RANGE_COMPARE[range];

  const hours = hourlyToday();
  const trend: TrendPoint[] = today
    ? hours.reduce<TrendPoint[]>((list, h) => {
        const before = list[list.length - 1];
        list.push({
          label: hourLabel(h.hour + 1),
          title: `Today by ${hourLabel(h.hour + 1)}`,
          revenue: h.revenue === null ? null : (before?.revenue ?? 0) + h.revenue,
          orders: h.orders === null ? null : (before?.orders ?? 0) + h.orders,
        });
        return list;
      }, [])
    : current.map((d) => ({ label: shortDate(d.date), title: longDate(d.date), revenue: d.revenue, orders: d.orders }));

  const bars: ColumnDatum[] = today ? hours.map((h) => ({ label: hourLabel(h.hour), title: `${hourLabel(h.hour)} to ${hourLabel(h.hour + 1)}`, value: h.orders })) : weekdayAverages(current);
  const busiest = bars.reduce<ColumnDatum | undefined>((top, b) => (b.value !== null && (!top || b.value > (top.value ?? 0)) ? b : top), undefined);

  const sales = productSales(products, cur.revenue);
  const byCategory = categorySales(sales, categories);
  const topProducts = sales.slice(0, 6);

  const active = orders.filter((o) => isActiveOrder(o.status)).sort((a, b) => Date.parse(a.placedAt) - Date.parse(b.placedAt));
  const online = riders.filter((r) => r.isOnline && r.kycStatus === 'approved');
  const loadOf = (riderId: string) => active.filter((o) => o.riderId === riderId).length;
  const attention = {
    unassigned: orders.filter(needsRider).length,
    late: orders.filter((o) => isLate(o, now)).length,
    refunds: orders.filter((o) => o.refund?.status === 'requested').length,
    kyc: riders.filter((r) => r.kycStatus === 'in_review').length,
    lowStock: inventory.filter((r) => r.stock <= r.reorderLevel).length,
    tickets: tickets.filter((t) => (t.priority === 'urgent' || t.priority === 'high') && (t.status === 'open' || t.status === 'in_progress')).length,
  };
  const waiting = Object.values(attention).filter((n) => n > 0).length;

  return (
    <>
      <PageHeader title="Dashboard" description={`Orders, delivery and support across all stores. ${formatDate(new Date(now).toISOString())}.`} />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SegmentedControl label="Date range" value={range} onChange={setRange} options={RANGE_OPTIONS} />
        <p className="text-caption-sm text-muted">Figures below cover {RANGE_NOUN[range]}. Changes are shown {compare}.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Orders" value={count(cur.orders)} change={change(cur.orders, prev.orders)} hint={compare} icon={<Receipt className="size-4" />} />
        <StatCard label="Revenue (GMV)" value={wholeRupees(cur.revenue)} change={change(cur.revenue, prev.revenue)} hint={compare} icon={<CurrencyInr className="size-4" />} />
        <StatCard label="Average order value" value={wholeRupees(cur.aov)} change={change(cur.aov, prev.aov)} hint={compare} icon={<Basket className="size-4" />} />
        <StatCard label="Average delivery time" value={minutes(cur.avgDeliveryMin)} change={change(cur.avgDeliveryMin, prev.avgDeliveryMin, false)} hint={compare} icon={<Timer className="size-4" />} />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel title="Revenue and orders" description={today ? 'Running totals through the day' : `Each day in ${RANGE_NOUN[range]}`} className="xl:col-span-2">
          <TrendPair key={range} points={trend} cumulative={today} />
        </Panel>

        <Panel title="Needs attention" description={waiting === 0 ? 'All clear right now' : `${waiting} of 6 queues have something waiting`} flush>
          <ul className="[&>li:last-child>a]:border-0">
            <AttentionRow href="/orders?filter=unassigned" icon={<Moped />} value={attention.unassigned} label="Orders waiting for a rider" hint="Assign a delivery partner" />
            <AttentionRow href="/orders?filter=late" icon={<ClockCountdown />} value={attention.late} label="Late orders" hint="Past the promised time and still in flight" />
            <AttentionRow href="/refunds" icon={<ArrowUUpLeft />} value={attention.refunds} label="Pending refunds" hint="Approve or reject each request" />
            <AttentionRow href="/riders?kyc=in_review" icon={<IdentificationCard />} value={attention.kyc} label="KYC applications waiting" hint="Check the documents and decide" />
            <AttentionRow href="/inventory" icon={<Stack />} value={attention.lowStock} label="Low-stock items" hint="At or below the reorder level" />
            <AttentionRow href="/support?priority=urgent_high" icon={<Headset />} value={attention.tickets} label="Urgent and high-priority tickets" hint="Open or in progress" />
          </ul>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title={today ? 'Orders by hour' : 'Orders by weekday'} description={today ? 'Orders placed in each hour today' : `Average orders per day in ${RANGE_NOUN[range]}`}>
          <ChartFigure
            label={today ? 'Orders placed, by hour of the day' : 'Average orders, by day of the week'}
            summary={busiest ? `${today ? 'The busiest hour so far was' : 'The busiest weekday was'} ${busiest.title ?? busiest.label} with ${count(busiest.value ?? 0)} orders.` : 'No orders in this period yet.'}
            table={{ caption: today ? 'Orders by hour today' : 'Average orders by weekday', columns: [today ? 'Hour' : 'Weekday', 'Orders'], rows: bars.filter((b) => b.value !== null).map((b) => [b.title ?? b.label, count(b.value ?? 0)]) }}
          >
            <ColumnChart key={range} label={today ? 'Orders by hour today' : 'Average orders by weekday'} seriesName="Orders" bars={bars} format={count} height={236} />
          </ChartFigure>
        </Panel>

        <Panel title="Category share of sales" description={`Share of revenue in ${RANGE_NOUN[range]}`}>
          <ChartFigure
            label="Share of revenue, largest first"
            summary={byCategory.length ? `${byCategory[0].name} leads with ${percent(byCategory[0].share)} of revenue, followed by ${byCategory[1]?.name ?? 'no other category'}.` : 'No sales in this period yet.'}
            table={{ caption: 'Revenue by category', columns: ['Category', 'Share', 'Revenue'], rows: byCategory.map((c) => [c.name, percent(c.share), wholeRupees(c.revenue)]) }}
          >
            <RankedBars label="Category share of revenue" rows={byCategory.map((c) => ({ name: c.name, value: c.revenue, display: percent(c.share), detail: wholeRupees(c.revenue) }))} />
          </ChartFigure>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel title="Live orders" description={active.length ? `${active.length} in flight, oldest first` : 'Orders placed and not yet delivered'} actions={<TextLink href="/orders" className="text-caption">View all orders</TextLink>} className="xl:col-span-2" flush>
          <SimpleTable
            label="Orders in flight"
            rows={active}
            rowKey={(o) => o.id}
            minWidth={620}
            empty="No orders are in flight right now."
            columns={[
              { key: 'number', header: 'Order', cell: (o) => <TextLink href={`/orders/${o.id}`}>{o.number}</TextLink> },
              { key: 'customer', header: 'Customer', cell: (o) => <span className="block max-w-[11rem] truncate">{o.customerName}</span> },
              { key: 'area', header: 'Area', hideBelow: 'md', cell: (o) => o.address.area },
              {
                key: 'status',
                header: 'Status',
                cell: (o) => (
                  <span className="flex flex-wrap items-center gap-1.5">
                    <OrderStatusBadge status={o.status} />
                    {isLate(o, now) ? <Badge tone="error">Late</Badge> : null}
                  </span>
                ),
              },
              { key: 'rider', header: 'Rider', hideBelow: 'sm', cell: (o) => riders.find((r) => r.id === o.riderId)?.name ?? <span className="text-muted">Unassigned</span> },
              { key: 'elapsed', header: 'Elapsed', align: 'right', cell: (o) => formatElapsed(elapsedMs(o, now)) },
            ]}
          />
        </Panel>

        <Panel title="Delivery partners online" description={`${online.length} online now`} actions={<TextLink href="/riders/live" className="text-caption">Open live map</TextLink>} flush>
          {online.length === 0 ? (
            <p className="px-5 py-10 text-center text-body-sm text-muted">No delivery partners are online.</p>
          ) : (
            <ul>
              {online.map((rider) => {
                const load = loadOf(rider.id);
                return (
                  <li key={rider.id} className="flex items-center justify-between gap-3 border-b border-hairline-soft px-5 py-3 last:border-0">
                    <Person name={rider.name} color={rider.avatarColor} href={`/riders/${rider.id}`} sub={`${VEHICLE_LABEL[rider.vehicle]}, ${rider.zone}`} />
                    <Badge tone={load ? 'dark' : 'success'}>{load ? `${load} in hand` : 'Available'}</Badge>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title="Top products" description={`By revenue in ${RANGE_NOUN[range]}`} actions={<TextLink href="/reports" className="text-caption">Open reports</TextLink>} className="mt-4" flush>
        <SimpleTable
          label="Top products by revenue"
          rows={topProducts}
          rowKey={(row) => row.product.id}
          empty="No products have sold in this period."
          columns={[
            {
              key: 'product',
              header: 'Product',
              cell: (row) => (
                <span className="flex items-center gap-3">
                  <Photo imageKey={row.product.image} alt="" categoryId={row.product.categoryId} className="size-9 shrink-0 rounded-sm" fallback={<Package className="size-4" />} />
                  <span className="min-w-0">
                    <span className="block truncate text-title-sm text-ink">{row.product.name}</span>
                    <span className="block text-caption-sm text-muted">{row.product.variants[0]?.label}</span>
                  </span>
                </span>
              ),
            },
            { key: 'category', header: 'Category', hideBelow: 'md', cell: (row) => categories.find((c) => c.id === row.product.categoryId)?.name ?? 'Uncategorised' },
            { key: 'units', header: 'Units sold', align: 'right', cell: (row) => count(row.units) },
            { key: 'revenue', header: 'Revenue', align: 'right', cell: (row) => wholeRupees(row.revenue) },
          ]}
        />
      </Panel>

      {waiting === 0 ? (
        <p className="mt-4 flex items-center gap-2 text-caption text-muted">
          <CheckCircle className="size-4 text-primary" weight="fill" aria-hidden="true" />
          Every queue is clear. New items appear under Needs attention as they arrive.
        </p>
      ) : null}
    </>
  );
}
