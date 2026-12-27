'use client';

import { formatDate, formatPrice, useAdminStore, type Customer, type DailyStat } from '@freshlyhub/core';
import { Button, Tabs, useToast } from '@freshlyhub/ui-web';
import { DownloadSimple } from '@phosphor-icons/react';
import { useState, type ReactNode } from 'react';
import { ColumnChart } from '@/components/charts/ColumnChart';
import { ChartFigure } from '@/components/charts/frame';
import { LineChart } from '@/components/charts/LineChart';
import { RankedBars } from '@/components/charts/RankedBars';
import { DataTable, PageHeader, Panel, StatCard, type Column } from '@/components/kit';
import { DELIVERY_PROMISE_MIN, categorySales, change, compactRupees, count, longDate, minutes, fullDays, onTimePct, percent, productSales, shortDate, totals, wholeRupees, zoneDeliveries, type ProductSales, type Totals, type ZoneDelivery } from './analytics';
import { downloadCsv } from './csv';
import { CustomerStatusBadge } from './status';
import { SegmentedControl } from './ui';

type ReportTab = 'sales' | 'products' | 'delivery' | 'customers';
type ReportRange = '7d' | '14d' | '30d';

const TABS: { value: ReportTab; label: string }[] = [
  { value: 'sales', label: 'Sales' },
  { value: 'products', label: 'Products' },
  { value: 'delivery', label: 'Delivery' },
  { value: 'customers', label: 'Customers' },
];
const RANGES: { value: ReportRange; label: string; days: number }[] = [
  { value: '7d', label: '7 days', days: 7 },
  { value: '14d', label: '14 days', days: 14 },
  { value: '30d', label: '30 days', days: 30 },
];

/** A table column that also knows how to write itself into the CSV export. */
type ReportColumn<T> = Column<T> & { csv: (row: T) => string | number };

interface Period {
  range: ReportRange;
  days: DailyStat[];
  current: Totals;
  previous: Totals;
  noun: string;
  compare: string;
}

function ReportTable<T>({ title, description, name, period, rows, columns, rowKey, initialSort, searchText, searchPlaceholder, empty }: { title: string; description: string; name: string; period: Period; rows: T[]; columns: ReportColumn<T>[]; rowKey: (row: T) => string; initialSort?: { key: string; direction: 'asc' | 'desc' }; searchText?: (row: T) => string; searchPlaceholder?: string; empty: string }) {
  const toast = useToast();
  const filename = `freshlyhub-${name}-${period.range}-${period.days[period.days.length - 1].date}.csv`;
  return (
    <Panel
      title={title}
      description={description}
      className="mt-4"
      flush
      actions={
        <Button
          size="sm"
          variant="secondary"
          disabled={rows.length === 0}
          icon={<DownloadSimple className="size-4" />}
          onClick={() => {
            downloadCsv(
              filename,
              columns.map((c) => c.header),
              rows.map((row) => columns.map((c) => c.csv(row))),
            );
            toast(`${rows.length} ${rows.length === 1 ? 'row' : 'rows'} exported to ${filename}`, { tone: 'success' });
          }}
        >
          Export CSV
        </Button>
      }
    >
      <DataTable label={title} rows={rows} columns={columns} rowKey={rowKey} initialSort={initialSort} searchText={searchText} searchPlaceholder={searchPlaceholder} pageSize={10} empty={empty} />
    </Panel>
  );
}

function ChartPair({ children }: { children: ReactNode }) {
  return <div className="mt-4 grid gap-4 lg:grid-cols-2">{children}</div>;
}

function SalesReport({ period }: { period: Period }) {
  const { days, current, previous, compare, noun } = period;
  const best = days.reduce((top, d) => (d.revenue > top.revenue ? d : top), days[0]);
  const columns: ReportColumn<DailyStat>[] = [
    { key: 'date', header: 'Date', sortValue: (d) => d.date, cell: (d) => <span className="tabular whitespace-nowrap">{longDate(d.date)}</span>, csv: (d) => d.date },
    { key: 'orders', header: 'Orders', align: 'right', sortValue: (d) => d.orders, cell: (d) => count(d.orders), csv: (d) => d.orders },
    { key: 'revenue', header: 'Revenue', align: 'right', sortValue: (d) => d.revenue, cell: (d) => wholeRupees(d.revenue), csv: (d) => d.revenue },
    { key: 'aov', header: 'Average order value', align: 'right', sortValue: (d) => d.revenue / d.orders, cell: (d) => wholeRupees(d.revenue / d.orders), csv: (d) => Math.round(d.revenue / d.orders) },
    { key: 'new', header: 'New customers', align: 'right', hideBelow: 'md', sortValue: (d) => d.newCustomers, cell: (d) => count(d.newCustomers), csv: (d) => d.newCustomers },
  ];
  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Revenue (GMV)" value={wholeRupees(current.revenue)} change={change(current.revenue, previous.revenue)} hint={compare} />
        <StatCard label="Orders" value={count(current.orders)} change={change(current.orders, previous.orders)} hint={compare} />
        <StatCard label="Average order value" value={wholeRupees(current.aov)} change={change(current.aov, previous.aov)} hint={compare} />
        <StatCard label="Best day" value={shortDate(best.date)} hint={`${wholeRupees(best.revenue)} from ${count(best.orders)} orders`} />
      </div>
      <ChartPair>
        <Panel title="Revenue" description={`Each day in ${noun}`}>
          <ChartFigure
            label="Revenue per day, in rupees"
            summary={`Revenue per day from ${longDate(days[0].date)} to ${longDate(days[days.length - 1].date)}, ${wholeRupees(current.revenue)} in total. The best day was ${longDate(best.date)} with ${wholeRupees(best.revenue)}.`}
            table={{ caption: 'Revenue per day', columns: ['Day', 'Revenue'], rows: days.map((d) => [longDate(d.date), wholeRupees(d.revenue)]) }}
          >
            <LineChart key={period.range} label="Revenue per day" seriesName="Revenue" points={days.map((d) => ({ label: shortDate(d.date), title: longDate(d.date), value: d.revenue }))} format={wholeRupees} axisFormat={compactRupees} area height={240} />
          </ChartFigure>
        </Panel>
        <Panel title="Orders" description={`Each day in ${noun}`}>
          <ChartFigure
            label="Orders per day"
            summary={`Orders per day, ${count(current.orders)} in total, an average of ${count(current.orders / days.length)} a day.`}
            table={{ caption: 'Orders per day', columns: ['Day', 'Orders'], rows: days.map((d) => [longDate(d.date), count(d.orders)]) }}
          >
            <ColumnChart key={period.range} label="Orders per day" seriesName="Orders" bars={days.map((d) => ({ label: shortDate(d.date), title: longDate(d.date), value: d.orders }))} format={count} height={240} />
          </ChartFigure>
        </Panel>
      </ChartPair>
      <ReportTable title="Daily sales" description="One row per full day in the period." name="sales" period={period} rows={days} columns={columns} rowKey={(d) => d.date} initialSort={{ key: 'date', direction: 'desc' }} empty="No sales in this period." />
    </>
  );
}

function ProductsReport({ period }: { period: Period }) {
  const products = useAdminStore((s) => s.products);
  const categories = useAdminStore((s) => s.categories);
  const sales = productSales(products, period.current.revenue);
  const byCategory = categorySales(sales, categories);
  const units = sales.reduce((s, row) => s + row.units, 0);
  const top = sales.slice(0, 8);
  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? 'Uncategorised';
  const columns: ReportColumn<ProductSales>[] = [
    { key: 'product', header: 'Product', sortValue: (r) => r.product.name, cell: (r) => <span className="text-title-sm text-ink">{r.product.name}</span>, csv: (r) => r.product.name },
    { key: 'category', header: 'Category', hideBelow: 'md', sortValue: (r) => categoryName(r.product.categoryId), cell: (r) => categoryName(r.product.categoryId), csv: (r) => categoryName(r.product.categoryId) },
    { key: 'units', header: 'Units sold', align: 'right', sortValue: (r) => r.units, cell: (r) => count(r.units), csv: (r) => r.units },
    { key: 'revenue', header: 'Revenue', align: 'right', sortValue: (r) => r.revenue, cell: (r) => wholeRupees(r.revenue), csv: (r) => r.revenue },
    { key: 'share', header: 'Share of sales', align: 'right', hideBelow: 'md', sortValue: (r) => r.share, cell: (r) => percent(r.share), csv: (r) => Number((r.share * 100).toFixed(2)) },
  ];
  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Units sold" value={count(units)} hint={`In ${period.noun}`} />
        <StatCard label="Products sold" value={count(sales.length)} hint="Products with at least one sale" />
        <StatCard label="Top product" value={sales[0]?.product.name ?? 'None yet'} hint={sales[0] ? `${wholeRupees(sales[0].revenue)} from ${count(sales[0].units)} units` : undefined} />
        <StatCard label="Top category" value={byCategory[0]?.name ?? 'None yet'} hint={byCategory[0] ? `${percent(byCategory[0].share)} of revenue` : undefined} />
      </div>
      <ChartPair>
        <Panel title="Category share of sales" description={`Share of revenue in ${period.noun}`}>
          <ChartFigure
            label="Share of revenue, largest first"
            summary={byCategory.length ? `${byCategory[0].name} leads with ${percent(byCategory[0].share)} of revenue. ${byCategory.length} categories sold in this period.` : 'No sales in this period.'}
            table={{ caption: 'Revenue by category', columns: ['Category', 'Share', 'Revenue', 'Units'], rows: byCategory.map((c) => [c.name, percent(c.share), wholeRupees(c.revenue), count(c.units)]) }}
          >
            <RankedBars label="Category share of revenue" rows={byCategory.map((c) => ({ name: c.name, value: c.revenue, display: percent(c.share), detail: wholeRupees(c.revenue) }))} />
          </ChartFigure>
        </Panel>
        <Panel title="Top products" description="The eight products that earned the most">
          <ChartFigure
            label="Revenue in rupees, largest first"
            summary={top.length ? `${top[0].product.name} earned the most, ${wholeRupees(top[0].revenue)} from ${count(top[0].units)} units.` : 'No sales in this period.'}
            table={{ caption: 'Top products by revenue', columns: ['Product', 'Revenue', 'Units'], rows: top.map((r) => [r.product.name, wholeRupees(r.revenue), count(r.units)]) }}
          >
            <RankedBars label="Top products by revenue" rows={top.map((r) => ({ name: r.product.name, value: r.revenue, display: compactRupees(r.revenue), detail: `${wholeRupees(r.revenue)} from ${count(r.units)} units` }))} />
          </ChartFigure>
        </Panel>
      </ChartPair>
      <ReportTable title="Sales by product" description="Every product in the catalogue with its sales in the period." name="products" period={period} rows={sales} columns={columns} rowKey={(r) => r.product.id} initialSort={{ key: 'revenue', direction: 'desc' }} searchText={(r) => `${r.product.name} ${categoryName(r.product.categoryId)}`} searchPlaceholder="Search by product or category" empty="No products sold in this period." />
    </>
  );
}

function DeliveryReport({ period }: { period: Period }) {
  const { days, current, previous, compare, noun } = period;
  const zones = zoneDeliveries(current.orders, current.avgDeliveryMin);
  const fastest = zones.reduce((top, z) => (z.avgMin < top.avgMin ? z : top), zones[0]);
  const slowDays = days.filter((d) => d.avgDeliveryMin > DELIVERY_PROMISE_MIN).length;
  const columns: ReportColumn<ZoneDelivery>[] = [
    { key: 'zone', header: 'Zone', sortValue: (z) => z.area, cell: (z) => <span className="text-title-sm text-ink">{z.area}</span>, csv: (z) => z.area },
    { key: 'pincode', header: 'Pincode', hideBelow: 'md', cell: (z) => <span className="tabular">{z.pincode}</span>, csv: (z) => z.pincode },
    { key: 'deliveries', header: 'Deliveries', align: 'right', sortValue: (z) => z.deliveries, cell: (z) => count(z.deliveries), csv: (z) => z.deliveries },
    { key: 'avg', header: 'Average time', align: 'right', sortValue: (z) => z.avgMin, cell: (z) => minutes(z.avgMin), csv: (z) => z.avgMin },
    { key: 'ontime', header: 'On time', align: 'right', sortValue: (z) => z.onTimePct, cell: (z) => `${z.onTimePct}%`, csv: (z) => z.onTimePct },
  ];
  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Average delivery time" value={minutes(current.avgDeliveryMin)} change={change(current.avgDeliveryMin, previous.avgDeliveryMin, false)} hint={compare} />
        <StatCard label="Delivered on time" value={`${onTimePct(current.avgDeliveryMin)}%`} change={change(onTimePct(current.avgDeliveryMin), onTimePct(previous.avgDeliveryMin))} hint={compare} />
        <StatCard label="Deliveries" value={count(current.orders)} change={change(current.orders, previous.orders)} hint={compare} />
        <StatCard label="Fastest zone" value={fastest.area} hint={`${minutes(fastest.avgMin)} on average`} />
      </div>
      <ChartPair>
        <Panel title="Delivery time" description={`Average minutes from order to doorstep, each day in ${noun}`}>
          <ChartFigure
            label="Average delivery time per day, in minutes"
            summary={`Average delivery time per day against the ${DELIVERY_PROMISE_MIN} minute promise. The average for the period is ${minutes(current.avgDeliveryMin)}. ${slowDays === 0 ? 'No day' : `${slowDays} ${slowDays === 1 ? 'day' : 'days'}`} averaged above the promise.`}
            table={{ caption: 'Average delivery time per day', columns: ['Day', 'Average time'], rows: days.map((d) => [longDate(d.date), minutes(d.avgDeliveryMin)]) }}
          >
            <LineChart key={period.range} label="Average delivery time per day" seriesName="Average time" points={days.map((d) => ({ label: shortDate(d.date), title: longDate(d.date), value: d.avgDeliveryMin }))} format={minutes} axisFormat={(v) => `${v} min`} zeroBased={false} reference={{ value: DELIVERY_PROMISE_MIN, label: `Promise, ${DELIVERY_PROMISE_MIN} min` }} height={240} />
          </ChartFigure>
        </Panel>
        <Panel title="Deliveries by zone" description={`Share of deliveries in ${noun}`}>
          <ChartFigure
            label="Share of deliveries, largest first"
            summary={`${zones[0].area} took the most deliveries, ${percent(zones[0].share)} of the total.`}
            table={{ caption: 'Deliveries by zone', columns: ['Zone', 'Share', 'Deliveries'], rows: zones.map((z) => [z.area, percent(z.share), count(z.deliveries)]) }}
          >
            <RankedBars label="Deliveries by zone" rows={zones.map((z) => ({ name: z.area, value: z.deliveries, display: percent(z.share), detail: `${count(z.deliveries)} deliveries` }))} />
          </ChartFigure>
        </Panel>
      </ChartPair>
      <ReportTable title="Delivery by zone" description="Volume and speed for each service zone." name="delivery" period={period} rows={zones} columns={columns} rowKey={(z) => z.pincode} initialSort={{ key: 'deliveries', direction: 'desc' }} empty="No deliveries in this period." />
    </>
  );
}

function CustomersReport({ period }: { period: Period }) {
  const customers = useAdminStore((s) => s.customers);
  const { days, current, previous, compare, noun } = period;
  const repeat = customers.filter((c) => c.orders > 1).length;
  const spend = customers.reduce((s, c) => s + c.spend, 0);
  const areas = [...customers.reduce((map, c) => map.set(c.area, (map.get(c.area) ?? 0) + c.spend), new Map<string, number>())].map(([area, value]) => ({ area, value })).sort((a, b) => b.value - a.value);
  const columns: ReportColumn<Customer>[] = [
    { key: 'name', header: 'Customer', sortValue: (c) => c.name, cell: (c) => <span className="text-title-sm text-ink">{c.name}</span>, csv: (c) => c.name },
    { key: 'area', header: 'Area', hideBelow: 'md', sortValue: (c) => c.area, cell: (c) => c.area, csv: (c) => c.area },
    { key: 'orders', header: 'Orders', align: 'right', sortValue: (c) => c.orders, cell: (c) => c.orders, csv: (c) => c.orders },
    { key: 'spend', header: 'Total spent', align: 'right', sortValue: (c) => c.spend, cell: (c) => formatPrice(c.spend), csv: (c) => c.spend },
    { key: 'aov', header: 'Average order value', align: 'right', hideBelow: 'lg', sortValue: (c) => (c.orders ? c.spend / c.orders : 0), cell: (c) => wholeRupees(c.orders ? c.spend / c.orders : 0), csv: (c) => (c.orders ? Math.round(c.spend / c.orders) : 0) },
    { key: 'joined', header: 'Joined', hideBelow: 'lg', sortValue: (c) => Date.parse(c.joinedAt), cell: (c) => <span className="tabular whitespace-nowrap">{formatDate(c.joinedAt)}</span>, csv: (c) => c.joinedAt.slice(0, 10) },
    { key: 'status', header: 'Status', cell: (c) => <CustomerStatusBadge status={c.status} />, csv: (c) => (c.status === 'active' ? 'Active' : 'Blocked') },
  ];
  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="New customers" value={count(current.newCustomers)} change={change(current.newCustomers, previous.newCustomers)} hint={compare} />
        <StatCard label="New customers per day" value={count(current.newCustomers / days.length)} hint={`Average in ${noun}`} />
        <StatCard label="Repeat customers" value={customers.length ? percent(repeat / customers.length) : 'None yet'} hint={`${repeat} of ${customers.length} profiles have ordered more than once`} />
        <StatCard label="Average lifetime spend" value={customers.length ? wholeRupees(spend / customers.length) : formatPrice(0)} hint="Per customer profile" />
      </div>
      <ChartPair>
        <Panel title="New customers" description={`First orders each day in ${noun}`}>
          <ChartFigure
            label="New customers per day"
            summary={`${count(current.newCustomers)} customers placed a first order in ${noun}, about ${count(current.newCustomers / days.length)} a day.`}
            table={{ caption: 'New customers per day', columns: ['Day', 'New customers'], rows: days.map((d) => [longDate(d.date), count(d.newCustomers)]) }}
          >
            <ColumnChart key={period.range} label="New customers per day" seriesName="New customers" bars={days.map((d) => ({ label: shortDate(d.date), title: longDate(d.date), value: d.newCustomers }))} format={count} height={240} />
          </ChartFigure>
        </Panel>
        <Panel title="Lifetime spend by area" description="From the customer profiles on record, all time">
          <ChartFigure
            label="Total spent in rupees, largest first"
            summary={areas.length ? `Customers in ${areas[0].area} have spent the most, ${wholeRupees(areas[0].value)} in total.` : 'No customer profiles yet.'}
            table={{ caption: 'Lifetime spend by area', columns: ['Area', 'Total spent'], rows: areas.map((a) => [a.area, wholeRupees(a.value)]) }}
          >
            <RankedBars label="Lifetime spend by area" emptyText="No customer profiles yet." rows={areas.map((a) => ({ name: a.area, value: a.value, display: compactRupees(a.value), detail: wholeRupees(a.value) }))} />
          </ChartFigure>
        </Panel>
      </ChartPair>
      <ReportTable title="Customers by lifetime spend" description="Lifetime figures for each profile. This table is not limited to the date range." name="customers" period={period} rows={customers} columns={columns} rowKey={(c) => c.id} initialSort={{ key: 'spend', direction: 'desc' }} searchText={(c) => `${c.name} ${c.area}`} searchPlaceholder="Search by name or area" empty="No customer profiles yet." />
    </>
  );
}

export function ReportsView() {
  const [tab, setTab] = useState<ReportTab>('sales');
  const [range, setRange] = useState<ReportRange>('7d');
  const n = RANGES.find((r) => r.value === range)?.days ?? 7;
  const { current: days, previous } = fullDays(n);
  const period: Period = { range, days, current: totals(days), previous: totals(previous), noun: `the last ${n} full days`, compare: `vs previous ${n} days` };

  return (
    <>
      <PageHeader title="Reports" description="Sales, products, delivery and customers over a period you choose. Each table can be exported as a CSV file." />
      <Tabs label="Report" value={tab} onChange={setTab} items={TABS} className="mb-4" />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SegmentedControl label="Date range" value={range} onChange={setRange} options={RANGES} />
        <p className="tabular text-caption-sm text-muted">
          {longDate(days[0].date)} to {longDate(days[days.length - 1].date)}. Today is left out because the day is still in progress.
        </p>
      </div>
      <div role="tabpanel" aria-label={TABS.find((t) => t.value === tab)?.label}>
        {tab === 'sales' ? <SalesReport period={period} /> : tab === 'products' ? <ProductsReport period={period} /> : tab === 'delivery' ? <DeliveryReport period={period} /> : <CustomersReport period={period} />}
      </div>
    </>
  );
}
