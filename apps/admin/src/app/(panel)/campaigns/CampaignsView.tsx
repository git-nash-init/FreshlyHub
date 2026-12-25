'use client';

import { SERVICE_AREAS, formatDateTime, makeId, useAdminStore, type PushCampaign } from '@freshlyhub/core';
import { Badge, Button, ConfirmDialog, EmptyState, IconButton, LogoMark, Notice, RadioRow, useToast } from '@freshlyhub/ui-web';
import { Megaphone, PaperPlaneTilt, PencilSimple } from '@phosphor-icons/react';
import { useState, type FormEvent } from 'react';
import { AUDIENCE_LABELS, type AdminCampaign } from '@/components/catalog/extras';
import { FieldGroup, SelectField, TextAreaField, TextField } from '@/components/catalog/fields';
import { useBusy } from '@/components/catalog/hooks';
import { DataTable, PageHeader, Panel, type Column } from '@/components/kit';

const MAX_TITLE = 50;
const MAX_BODY = 140;
const AREAS = [...new Set(SERVICE_AREAS.map((a) => a.area))];
const STATUS_LABELS: Record<PushCampaign['status'], string> = { draft: 'Draft', scheduled: 'Scheduled', sent: 'Sent' };
const STATUS_TONES: Record<PushCampaign['status'], 'neutral' | 'info' | 'success'> = { draft: 'neutral', scheduled: 'info', sent: 'success' };
/** The demo store reports a fixed reach: everyone, or a segment. */
const reach = (audience: PushCampaign['audience']) => (audience === 'all' ? 6240 : 1480);
const number = new Intl.NumberFormat('en-IN');

function toLocalInput(iso: string | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const audienceText = (campaign: AdminCampaign) => (campaign.audience === 'area' && campaign.area ? `Customers in ${campaign.area}` : AUDIENCE_LABELS[campaign.audience]);

function PhonePreview({ title, body }: { title: string; body: string }) {
  return (
    <figure className="mx-auto w-full max-w-[280px]">
      <div className="rounded-xl border border-border-strong bg-surface-strong p-3 pb-10">
        <div className="mx-auto mb-4 h-1.5 w-16 rounded-full bg-border-strong" aria-hidden="true" />
        <p className="tabular mb-4 text-center text-[32px] font-semibold leading-none text-ink" aria-hidden="true">
          9:41
        </p>
        <div className="rounded-md bg-canvas p-3 shadow-float">
          <div className="flex items-center gap-1.5 text-caption-sm text-muted">
            <span className="flex size-5 items-center justify-center rounded-[6px] bg-primary">
              <LogoMark size={14} leaf="var(--fh-on-primary)" />
            </span>
            <span className="font-semibold text-body">FreshlyHub</span>
            <span className="ml-auto">now</span>
          </div>
          <p className="mt-1.5 line-clamp-1 break-words text-title-sm text-ink">{title.trim() || 'Notification title'}</p>
          <p className="mt-0.5 line-clamp-3 break-words text-caption font-normal text-body">{body.trim() || 'Your message appears here as you type.'}</p>
        </div>
      </div>
      <figcaption className="mt-2 text-center text-caption-sm text-muted">Preview of the lock screen. Phones cut the title to one line and the message to about three.</figcaption>
    </figure>
  );
}

function Composer({ campaign, onDone }: { campaign?: AdminCampaign; onDone: () => void }) {
  const saveCampaign = useAdminStore((s) => s.saveCampaign);
  const sendCampaign = useAdminStore((s) => s.sendCampaign);
  const toast = useToast();
  const [busy, run] = useBusy();
  const [submitted, setSubmitted] = useState(false);
  const [confirmSend, setConfirmSend] = useState(false);

  const [title, setTitle] = useState(campaign?.title ?? '');
  const [body, setBody] = useState(campaign?.body ?? '');
  const [audience, setAudience] = useState<PushCampaign['audience']>(campaign?.audience ?? 'all');
  const [area, setArea] = useState(campaign?.area ?? AREAS[0] ?? '');
  const [href, setHref] = useState(campaign?.href ?? '');
  const [when, setWhen] = useState<'now' | 'later'>(campaign?.status === 'scheduled' ? 'later' : 'now');
  const [scheduledAt, setScheduledAt] = useState(() => toLocalInput(campaign?.scheduledAt));

  const errors: Record<string, string> = {};
  if (!title.trim()) errors.title = 'Enter a title. It is the first thing customers read.';
  else if (title.length > MAX_TITLE) errors.title = `The title is ${title.length - MAX_TITLE} characters too long. Phones cut it off after about ${MAX_TITLE}.`;
  if (!body.trim()) errors.body = 'Enter the message.';
  else if (body.length > MAX_BODY) errors.body = `The message is ${body.length - MAX_BODY} characters too long. Keep it to ${MAX_BODY}.`;
  if (audience === 'area' && !area) errors.area = 'Choose the area to send to.';
  if (href.trim() && !/^\/[A-Za-z0-9\-_/?=&%]*$/.test(href.trim())) errors.href = 'Use an in-app path that starts with a slash, such as /deals. Leave blank to open the home screen.';
  const shown = submitted ? errors : {};
  const contentOk = Object.keys(errors).length === 0;

  const build = (status: PushCampaign['status']): AdminCampaign => ({
    ...campaign,
    id: campaign?.id ?? makeId('camp'),
    title: title.trim(),
    body: body.trim(),
    audience,
    area: audience === 'area' ? area : undefined,
    href: href.trim() || undefined,
    status,
    scheduledAt: status === 'scheduled' ? new Date(scheduledAt).toISOString() : undefined,
  });

  const saveDraft = () => {
    setSubmitted(true);
    if (!contentOk) return;
    void run(() => {
      const next = build('draft');
      saveCampaign(next);
      toast(`Campaign "${next.title}" saved as a draft`, { tone: 'success' });
      onDone();
    });
  };

  const [scheduleError, setScheduleError] = useState<string>();
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    setScheduleError(undefined);
    if (!contentOk) return;
    if (when === 'now') {
      setConfirmSend(true);
      return;
    }
    const time = scheduledAt ? new Date(scheduledAt).getTime() : NaN;
    if (Number.isNaN(time)) {
      setScheduleError('Choose the date and time to send.');
      return;
    }
    if (time <= Date.now()) {
      setScheduleError('Choose a time in the future, or pick Send now.');
      return;
    }
    void run(() => {
      const next = build('scheduled');
      saveCampaign(next);
      toast(`Campaign "${next.title}" scheduled for ${formatDateTime(next.scheduledAt ?? '')}`, { tone: 'success' });
      onDone();
    });
  };

  const sendNow = () => {
    void run(() => {
      const next: AdminCampaign = { ...build('draft'), sentAt: new Date().toISOString() };
      saveCampaign(next);
      sendCampaign(next.id);
      setConfirmSend(false);
      toast(`Campaign "${next.title}" marked as sent to ${number.format(reach(next.audience))} customers`, { tone: 'success' });
      onDone();
    });
  };

  return (
    <Panel title={campaign ? `Edit campaign "${campaign.title}"` : 'New campaign'} description="Write the notification, choose who gets it and when.">
      <form onSubmit={onSubmit} noValidate className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="grid content-start gap-4">
          <TextField label="Title" value={title} onChange={(e) => setTitle(e.target.value)} error={shown.title} counter={{ used: title.length, max: MAX_TITLE }} placeholder="Magh Bihu is near" autoComplete="off" />
          <TextAreaField label="Message" value={body} onChange={(e) => setBody(e.target.value)} error={shown.body} counter={{ used: body.length, max: MAX_BODY }} rows={3} placeholder="Til pitha and narikol laru, made this morning." />
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField label="Audience" value={audience} onChange={(e) => setAudience(e.target.value as PushCampaign['audience'])} hint={`About ${number.format(reach(audience))} customers in this demo.`}>
              {(Object.keys(AUDIENCE_LABELS) as PushCampaign['audience'][]).map((a) => (
                <option key={a} value={a}>
                  {AUDIENCE_LABELS[a]}
                </option>
              ))}
            </SelectField>
            {audience === 'area' ? (
              <SelectField label="Area" value={area} onChange={(e) => setArea(e.target.value)} error={shown.area}>
                {AREAS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </SelectField>
            ) : null}
          </div>
          <TextField label="Opens in the app at" value={href} onChange={(e) => setHref(e.target.value)} error={shown.href} placeholder="/deals" hint="The screen the notification opens. Leave blank for the home screen." list="campaign-links" autoComplete="off" spellCheck={false} />
          <datalist id="campaign-links">
            <option value="/deals" />
            <option value="/orders" />
            <option value="/wallet" />
            <option value="/category/assam-specials" />
          </datalist>

          <FieldGroup legend="When to send" error={scheduleError}>
            <div className="grid gap-2 sm:grid-cols-2">
              <RadioRow name="campaign-when" label="Send now" description="Goes out as soon as you confirm." checked={when === 'now'} onChange={() => setWhen('now')} className="p-3" />
              <RadioRow name="campaign-when" label="Send later" description="Goes out at the time you choose." checked={when === 'later'} onChange={() => setWhen('later')} className="p-3" />
            </div>
            {when === 'later' ? (
              <TextField
                className="mt-3 max-w-xs"
                label="Send at"
                type="datetime-local"
                value={scheduledAt}
                invalid={!!scheduleError}
                onChange={(e) => {
                  setScheduledAt(e.target.value);
                  setScheduleError(undefined);
                }}
                inputClassName="tabular"
              />
            ) : null}
          </FieldGroup>

          <Notice tone="info">No real notification is sent in this demo. Sending marks the campaign as sent and records a sample reach figure, so the list and reports can be tried out.</Notice>

          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" loading={busy && !confirmSend} icon={<PaperPlaneTilt className="size-4" />}>
              {when === 'now' ? 'Send campaign' : 'Schedule campaign'}
            </Button>
            <Button variant="secondary" disabled={busy} onClick={saveDraft}>
              Save draft
            </Button>
            <Button variant="ghost" disabled={busy} onClick={onDone}>
              {campaign ? 'Cancel editing' : 'Clear form'}
            </Button>
          </div>
        </div>

        <div className="lg:border-l lg:border-hairline lg:pl-6">
          <PhonePreview title={title} body={body} />
        </div>
      </form>

      <ConfirmDialog
        open={confirmSend}
        onClose={() => setConfirmSend(false)}
        onConfirm={sendNow}
        loading={busy}
        title={`Send "${title.trim()}" now?`}
        body={
          <>
            <p>
              This marks the campaign as sent to about {number.format(reach(audience))} customers ({audience === 'area' ? `customers in ${area}` : AUDIENCE_LABELS[audience].toLowerCase()}). A sent campaign cannot be edited or recalled.
            </p>
            <p className="mt-2">No real notification is sent in this demo.</p>
          </>
        }
        confirmLabel="Send campaign"
        cancelLabel="Not yet"
      />
    </Panel>
  );
}

export function CampaignsView() {
  const campaigns = useAdminStore((s) => s.campaigns) as AdminCampaign[];
  const saveCampaign = useAdminStore((s) => s.saveCampaign);
  const sendCampaign = useAdminStore((s) => s.sendCampaign);
  const toast = useToast();
  const [busy, run] = useBusy();
  const [editing, setEditing] = useState<AdminCampaign>();
  const [composerKey, setComposerKey] = useState(0);
  const [sending, setSending] = useState<AdminCampaign>();

  const resetComposer = () => {
    setEditing(undefined);
    setComposerKey((k) => k + 1);
  };

  const columns: Column<AdminCampaign>[] = [
    {
      key: 'title',
      header: 'Campaign',
      sortValue: (c) => c.title.toLowerCase(),
      cell: (c) => (
        <span>
          <span className="block font-semibold text-ink">{c.title}</span>
          <span className="block max-w-[340px] truncate text-caption-sm text-muted">{c.body}</span>
        </span>
      ),
    },
    { key: 'audience', header: 'Audience', hideBelow: 'md', sortValue: (c) => audienceText(c), cell: (c) => audienceText(c) },
    { key: 'status', header: 'Status', sortValue: (c) => c.status, cell: (c) => <Badge tone={STATUS_TONES[c.status]}>{STATUS_LABELS[c.status]}</Badge> },
    {
      key: 'when',
      header: 'Scheduled or sent',
      hideBelow: 'md',
      sortValue: (c) => c.scheduledAt ?? c.sentAt ?? '',
      cell: (c) => <span className="tabular whitespace-nowrap">{c.status === 'scheduled' && c.scheduledAt ? `Sends ${formatDateTime(c.scheduledAt)}` : c.status === 'sent' ? (c.sentAt ? `Sent ${formatDateTime(c.sentAt)}` : 'Sent, time not recorded') : 'Not scheduled'}</span>,
    },
    { key: 'sent', header: 'Sent to', align: 'right', sortValue: (c) => c.sentTo ?? 0, cell: (c) => (c.sentTo !== undefined ? number.format(c.sentTo) : <span className="text-muted">None yet</span>) },
    {
      key: 'opened',
      header: 'Opened',
      align: 'right',
      sortValue: (c) => c.opened ?? 0,
      cell: (c) =>
        c.sentTo && c.opened !== undefined ? (
          <span className="whitespace-nowrap">
            {number.format(c.opened)} <span className="text-caption-sm text-muted">({Math.round((c.opened / c.sentTo) * 100)}%)</span>
          </span>
        ) : (
          <span className="text-muted">None yet</span>
        ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      cell: (c) =>
        c.status === 'sent' ? (
          <span className="text-caption-sm text-muted">Sent, locked</span>
        ) : (
          <span className="inline-flex items-center gap-0.5">
            <IconButton
              label={`Edit campaign ${c.title}`}
              size="sm"
              onClick={() => {
                setEditing(c);
                setComposerKey((k) => k + 1);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              <PencilSimple className="size-4" />
            </IconButton>
            <IconButton label={`Send campaign ${c.title} now`} size="sm" onClick={() => setSending(c)}>
              <PaperPlaneTilt className="size-4" />
            </IconButton>
          </span>
        ),
    },
  ];

  return (
    <>
      <PageHeader title="Push campaigns" description="Notifications sent to customers' phones. Write one below, then send it now or schedule it." />

      <div className="grid gap-6">
        <Composer key={composerKey} campaign={editing} onDone={resetComposer} />

        <Panel title="Campaigns" flush>
          {campaigns.length === 0 ? (
            <EmptyState icon={<Megaphone />} title="No campaigns yet" body="Write the first notification in the form above. Drafts, scheduled and sent campaigns are listed here." />
          ) : (
            <DataTable label="Push campaigns" rows={campaigns} columns={columns} rowKey={(c) => c.id} searchText={(c) => `${c.title} ${c.body}`} searchPlaceholder="Search campaigns" />
          )}
        </Panel>
      </div>

      <ConfirmDialog
        open={!!sending}
        onClose={() => setSending(undefined)}
        loading={busy}
        onConfirm={() => {
          const target = sending;
          if (!target) return;
          void run(() => {
            const stamped: AdminCampaign = { ...target, sentAt: new Date().toISOString() };
            saveCampaign(stamped);
            sendCampaign(target.id);
            setSending(undefined);
            if (editing?.id === target.id) resetComposer();
            toast(`Campaign "${target.title}" marked as sent to ${number.format(reach(target.audience))} customers`, { tone: 'success' });
          });
        }}
        title={`Send "${sending?.title ?? ''}" now?`}
        body={
          <>
            <p>
              This marks the campaign as sent to about {number.format(reach(sending?.audience ?? 'all'))} customers{sending?.status === 'scheduled' ? ', ahead of its scheduled time' : ''}. A sent campaign cannot be edited or recalled.
            </p>
            <p className="mt-2">No real notification is sent in this demo.</p>
          </>
        }
        confirmLabel="Send campaign"
        cancelLabel="Not yet"
      />
    </>
  );
}
