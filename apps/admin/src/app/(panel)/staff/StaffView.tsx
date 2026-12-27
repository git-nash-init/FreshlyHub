'use client';

import { makeId, timeAgo, useAdminStaff, useAdminStore, validateEmail, type AdminRole, type StaffMember } from '@freshlyhub/core';
import { Avatar, Badge, Button, ConfirmDialog, Dialog, EmptyState, IconButton, Notice, useToast } from '@freshlyhub/ui-web';
import { Check, Eye, Minus, PencilSimple, Plus, Prohibit, ShieldCheck, Trash, UserCheck } from '@phosphor-icons/react';
import { useState, type FormEvent } from 'react';
import { ROLE_LABELS } from '@/components/catalog/extras';
import { DialogActions, SelectField, TextField } from '@/components/catalog/fields';
import { useBusy } from '@/components/catalog/hooks';
import { DataTable, FilterSelect, PageHeader, Panel, type Column } from '@/components/kit';

const ROLES: AdminRole[] = ['owner', 'manager', 'catalogue', 'support', 'finance'];

const ROLE_SUMMARY: Record<AdminRole, string> = {
  owner: 'Full access, including staff, settings and demo data.',
  manager: 'Runs daily operations. Cannot manage staff.',
  catalogue: 'Looks after products, stock and content.',
  support: 'Handles customers, tickets, reviews and refunds.',
  finance: 'Handles refunds, payouts and reports.',
};

type Access = 'manage' | 'read' | 'none';
const ACCESS_LABELS: Record<Access, string> = { manage: 'Manage', read: 'Read', none: 'No access' };

/** Intended access by role. Order of values: owner, manager, catalogue, support, finance. */
const MATRIX: { area: string; access: [Access, Access, Access, Access, Access] }[] = [
  { area: 'Dashboard and reports', access: ['manage', 'manage', 'read', 'read', 'manage'] },
  { area: 'Orders', access: ['manage', 'manage', 'read', 'manage', 'read'] },
  { area: 'Refunds', access: ['manage', 'manage', 'none', 'manage', 'manage'] },
  { area: 'Products, categories and brands', access: ['manage', 'manage', 'manage', 'read', 'none'] },
  { area: 'Inventory', access: ['manage', 'manage', 'manage', 'read', 'none'] },
  { area: 'Delivery partners and live map', access: ['manage', 'manage', 'none', 'read', 'read'] },
  { area: 'Payouts', access: ['manage', 'read', 'none', 'none', 'manage'] },
  { area: 'Stores and service zones', access: ['manage', 'manage', 'read', 'read', 'none'] },
  { area: 'Customers', access: ['manage', 'manage', 'none', 'manage', 'read'] },
  { area: 'Support tickets and reviews', access: ['manage', 'manage', 'none', 'manage', 'none'] },
  { area: 'Banners, coupons and deals', access: ['manage', 'manage', 'manage', 'read', 'read'] },
  { area: 'Push campaigns', access: ['manage', 'manage', 'none', 'none', 'none'] },
  { area: 'Wallet and rewards', access: ['manage', 'read', 'none', 'read', 'manage'] },
  { area: 'Help articles, blog and legal pages', access: ['manage', 'manage', 'manage', 'read', 'none'] },
  { area: 'Settings', access: ['manage', 'read', 'none', 'none', 'read'] },
  { area: 'Staff and roles', access: ['manage', 'read', 'none', 'none', 'none'] },
];

function AccessMark({ access }: { access: Access }) {
  const Icon = access === 'manage' ? Check : access === 'read' ? Eye : Minus;
  return (
    <span className={access === 'none' ? 'inline-flex items-center gap-1 text-muted-soft' : 'inline-flex items-center gap-1 text-ink'}>
      <Icon className="size-3.5 shrink-0" weight={access === 'manage' ? 'bold' : 'regular'} aria-hidden="true" />
      <span className={access === 'manage' ? 'font-semibold' : undefined}>{ACCESS_LABELS[access]}</span>
    </span>
  );
}

const activeOwners = (staff: StaffMember[]) => staff.filter((m) => m.role === 'owner' && m.active);

function StaffForm({ member, selfId, onDone }: { member?: StaffMember; selfId?: string; onDone: () => void }) {
  const staff = useAdminStore((s) => s.staff);
  const saveStaff = useAdminStore((s) => s.saveStaff);
  const toast = useToast();
  const [busy, run] = useBusy();
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState(member?.name ?? '');
  const [email, setEmail] = useState(member?.email ?? '');
  const [role, setRole] = useState<AdminRole>(member?.role ?? 'support');

  const lastOwner = !!member && member.role === 'owner' && member.active && activeOwners(staff).length === 1;

  const errors: Record<string, string> = {};
  if (!name.trim()) errors.name = 'Enter their full name.';
  if (!email.trim()) errors.email = 'Enter their work email address.';
  else if (validateEmail(email)) errors.email = 'Enter a full email address, for example trishna@freshlyhub.example.';
  else if (staff.some((m) => m.id !== member?.id && m.email.toLowerCase() === email.trim().toLowerCase())) errors.email = 'Someone on the team already uses this email address.';
  if (lastOwner && role !== 'owner') errors.role = member?.id === selfId ? 'You are the only active owner. Make someone else an owner before changing your own role.' : `${member?.name} is the only active owner. Make someone else an owner first.`;
  const shown = submitted ? errors : {};

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length > 0) return;
    void run(() => {
      // An empty lastSeen means the person has been invited but has not signed in yet.
      saveStaff({ id: member?.id ?? makeId('staff'), name: name.trim(), email: email.trim().toLowerCase(), role, active: member?.active ?? true, lastSeen: member?.lastSeen ?? '' });
      toast(member ? `${name.trim()} saved as ${ROLE_LABELS[role]}` : `${name.trim()} invited as ${ROLE_LABELS[role]}`, { tone: 'success' });
      onDone();
    });
  };

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      <TextField label="Full name" value={name} onChange={(e) => setName(e.target.value)} error={shown.name} autoComplete="off" />
      <TextField label="Work email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={shown.email} hint="They sign in to the console with this address." autoComplete="off" spellCheck={false} />
      <SelectField label="Role" value={role} onChange={(e) => setRole(e.target.value as AdminRole)} error={shown.role ?? (lastOwner && role !== 'owner' ? errors.role : undefined)} hint={ROLE_SUMMARY[role]}>
        {ROLES.map((r) => (
          <option key={r} value={r}>
            {ROLE_LABELS[r]}
          </option>
        ))}
      </SelectField>
      {member ? null : <Notice tone="info">No invitation email is sent in this demo. The person is added to the team list straight away and can sign in with the demo password.</Notice>}
      <DialogActions>
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={busy}>
          {member ? 'Save changes' : 'Invite to team'}
        </Button>
      </DialogActions>
    </form>
  );
}

type StatusFilter = 'all' | 'active' | 'inactive';
type Pending = { kind: 'deactivate' | 'reactivate' | 'remove'; member: StaffMember };

export function StaffView() {
  const staff = useAdminStore((s) => s.staff);
  const saveStaff = useAdminStore((s) => s.saveStaff);
  const removeStaff = useAdminStore((s) => s.removeStaff);
  const me = useAdminStaff();
  const toast = useToast();
  const [busy, run] = useBusy();
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [editing, setEditing] = useState<StaffMember | 'new'>();
  const [pending, setPending] = useState<Pending>();
  const [blocked, setBlocked] = useState<{ title: string; reason: string }>();

  const rows = filter === 'all' ? staff : staff.filter((m) => m.active === (filter === 'active'));

  /** Why this person cannot be deactivated or removed, if they cannot. */
  const guard = (member: StaffMember, action: 'deactivate' | 'remove'): string | undefined => {
    const verb = action === 'remove' ? 'remove' : 'deactivate';
    if (member.id === me?.id) return `You cannot ${verb} your own account, because you would lose access to the console straight away. Ask another owner to do it.`;
    if (member.role === 'owner' && member.active && activeOwners(staff).length === 1) return `${member.name} is the only active owner. Without an owner nobody could manage staff or settings. Make someone else an owner first.`;
    return undefined;
  };

  const request = (member: StaffMember, kind: Pending['kind']) => {
    if (kind !== 'reactivate') {
      const reason = guard(member, kind);
      if (reason) {
        setBlocked({ title: `${member.name} cannot be ${kind === 'remove' ? 'removed' : 'deactivated'}`, reason });
        return;
      }
    }
    setPending({ kind, member });
  };

  const columns: Column<StaffMember>[] = [
    {
      key: 'name',
      header: 'Name',
      sortValue: (m) => m.name.toLowerCase(),
      cell: (m) => (
        <span className="flex items-center gap-3">
          <Avatar name={m.name} size={32} />
          <span className="font-semibold text-ink">{m.name}</span>
          {m.id === me?.id ? <Badge tone="dark">You</Badge> : null}
        </span>
      ),
    },
    { key: 'email', header: 'Email', hideBelow: 'md', sortValue: (m) => m.email, cell: (m) => <span className="break-all">{m.email}</span> },
    { key: 'role', header: 'Role', sortValue: (m) => ROLES.indexOf(m.role), cell: (m) => <Badge tone={m.role === 'owner' ? 'info' : 'neutral'}>{ROLE_LABELS[m.role]}</Badge> },
    { key: 'status', header: 'Status', sortValue: (m) => (m.active ? 0 : 1), cell: (m) => <Badge tone={m.active ? 'success' : 'error'}>{m.active ? 'Active' : 'Deactivated'}</Badge> },
    { key: 'seen', header: 'Last seen', hideBelow: 'md', sortValue: (m) => (m.lastSeen ? -new Date(m.lastSeen).getTime() : 0), cell: (m) => <span className="whitespace-nowrap">{m.lastSeen ? timeAgo(m.lastSeen) : 'Invited, not signed in yet'}</span> },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      cell: (m) => (
        <span className="inline-flex items-center gap-0.5">
          <IconButton label={`Edit ${m.name}`} size="sm" onClick={() => setEditing(m)}>
            <PencilSimple className="size-4" />
          </IconButton>
          {m.active ? (
            <IconButton label={`Deactivate ${m.name}`} size="sm" onClick={() => request(m, 'deactivate')}>
              <Prohibit className="size-4" />
            </IconButton>
          ) : (
            <IconButton label={`Reactivate ${m.name}`} size="sm" onClick={() => request(m, 'reactivate')}>
              <UserCheck className="size-4" />
            </IconButton>
          )}
          <IconButton label={`Remove ${m.name}`} size="sm" onClick={() => request(m, 'remove')}>
            <Trash className="size-4" />
          </IconButton>
        </span>
      ),
    },
  ];

  const confirmCopy = pending
    ? pending.kind === 'remove'
      ? { title: `Remove ${pending.member.name} from the team?`, body: `${pending.member.name} loses access to the console and disappears from this list. To block access but keep the record, deactivate them instead. Removing cannot be undone.`, confirm: 'Remove from team', cancel: 'Keep on team', destructive: true }
      : pending.kind === 'deactivate'
        ? { title: `Deactivate ${pending.member.name}?`, body: `${pending.member.name} can no longer sign in to the console. Their record stays here and you can reactivate them at any time.`, confirm: 'Deactivate account', cancel: 'Keep active', destructive: true }
        : { title: `Reactivate ${pending.member.name}?`, body: `${pending.member.name} will be able to sign in again with the ${ROLE_LABELS[pending.member.role]} role.`, confirm: 'Reactivate account', cancel: 'Leave deactivated', destructive: false }
    : undefined;

  return (
    <>
      <PageHeader
        title="Staff and roles"
        description="Who can sign in to this console and what their role is meant to cover."
        actions={
          <Button icon={<Plus className="size-4" weight="bold" />} onClick={() => setEditing('new')}>
            Invite staff
          </Button>
        }
      />

      <div className="grid gap-6">
        <Panel flush>
          {staff.length === 0 ? (
            <EmptyState icon={<ShieldCheck />} title="No staff yet" body="Invite the first team member so someone can sign in to the console." action={<Button onClick={() => setEditing('new')}>Invite staff</Button>} />
          ) : (
            <DataTable
              label="Staff"
              rows={rows}
              columns={columns}
              rowKey={(m) => m.id}
              searchText={(m) => `${m.name} ${m.email} ${ROLE_LABELS[m.role]}`}
              searchPlaceholder="Search staff"
              initialSort={{ key: 'role', direction: 'asc' }}
              toolbar={
                <FilterSelect<StatusFilter>
                  label="Status"
                  value={filter}
                  onChange={setFilter}
                  options={[
                    { value: 'all', label: 'All' },
                    { value: 'active', label: 'Active' },
                    { value: 'inactive', label: 'Deactivated' },
                  ]}
                />
              }
              empty={
                filter === 'all' ? (
                  'No staff yet.'
                ) : (
                  <span>
                    Nobody on the team is {filter === 'active' ? 'active' : 'deactivated'}.{' '}
                    <button type="button" className="font-semibold text-ink underline underline-offset-2" onClick={() => setFilter('all')}>
                      Show everyone
                    </button>
                  </span>
                )
              }
            />
          )}
        </Panel>

        <Panel title="Roles and permissions" description="What each role is meant to see and change, by area of the console." flush>
          <div className="px-4 pt-4 md:px-5">
            <Notice tone="info">Permissions are fixed for each role in this build, and the console does not enforce them yet: every signed-in member can open every page. The table shows the access each role will have once enforcement is added.</Notice>
          </div>
          <div className="overflow-x-auto">
            <table className="fh-stack w-full min-w-[760px] border-collapse text-left text-body-sm">
              <caption className="sr-only">Access to each area of the console by role. Each cell says Manage, Read or No access.</caption>
              <thead>
                <tr className="border-b border-hairline text-caption text-muted">
                  <th scope="col" className="px-5 py-3 font-medium">
                    Area
                  </th>
                  {ROLES.map((role) => (
                    <th key={role} scope="col" className="px-3 py-3 font-medium">
                      <span className="block text-ink">{ROLE_LABELS[role]}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MATRIX.map((row) => (
                  <tr key={row.area} className="border-b border-hairline-soft last:border-0">
                    <th scope="row" data-cell="title" className="px-5 py-2.5 text-left font-normal text-body max-md:font-semibold max-md:text-ink">
                      {row.area}
                    </th>
                    {row.access.map((access, i) => (
                      <td key={ROLES[i]} data-label={ROLE_LABELS[ROLES[i]!]} className="whitespace-nowrap px-3 py-2.5 text-caption">
                        <AccessMark access={access} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <dl className="grid gap-x-6 gap-y-2 border-t border-hairline px-5 py-4 text-caption-sm sm:grid-cols-2 xl:grid-cols-3">
            {ROLES.map((role) => (
              <div key={role}>
                <dt className="font-semibold text-ink">{ROLE_LABELS[role]}</dt>
                <dd className="text-muted">{ROLE_SUMMARY[role]}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      </div>

      <Dialog open={!!editing} onClose={() => setEditing(undefined)} title={editing === 'new' ? 'Invite staff' : `Edit ${editing?.name ?? 'staff member'}`} size="sm">
        {editing ? <StaffForm key={editing === 'new' ? 'new' : editing.id} member={editing === 'new' ? undefined : editing} selfId={me?.id} onDone={() => setEditing(undefined)} /> : null}
      </Dialog>

      <Dialog
        open={!!blocked}
        onClose={() => setBlocked(undefined)}
        title={blocked?.title ?? 'This action is blocked'}
        size="sm"
        footer={
          <div className="flex justify-end">
            <Button onClick={() => setBlocked(undefined)}>Close</Button>
          </div>
        }
      >
        <Notice tone="warning">{blocked?.reason}</Notice>
      </Dialog>

      <ConfirmDialog
        open={!!pending}
        onClose={() => setPending(undefined)}
        loading={busy}
        onConfirm={() => {
          const target = pending;
          if (!target) return;
          void run(() => {
            if (target.kind === 'remove') {
              removeStaff(target.member.id);
              toast(`${target.member.name} removed from the team`, { tone: 'success' });
            } else {
              saveStaff({ ...target.member, active: target.kind === 'reactivate' });
              toast(`${target.member.name} ${target.kind === 'reactivate' ? 'reactivated' : 'deactivated'}`, { tone: 'success' });
            }
            setPending(undefined);
          });
        }}
        title={confirmCopy?.title ?? ''}
        body={confirmCopy?.body ?? ''}
        confirmLabel={confirmCopy?.confirm ?? 'Confirm'}
        cancelLabel={confirmCopy?.cancel}
        destructive={confirmCopy?.destructive}
      />
    </>
  );
}
