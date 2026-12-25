'use client';

import {
  SERVICE_AREAS, STORES, findServiceArea, pluralize, useAddressStore, useAppStore, useAuthStore, type Address, type ServiceArea,
} from '@freshlyhub/core';
import { Badge, Button, Dialog, EmptyState, EtaPill, Input, Notice, Spinner, useToast } from '@freshlyhub/ui-web';
import { Briefcase, CheckCircle, Crosshair, House, MagnifyingGlass, MapPin, Plus } from '@phosphor-icons/react';
import { useState, type ReactNode } from 'react';
import { AddressFormDialog } from './AddressFormDialog';

const addressTitle = (a: Address) => (a.label === 'home' ? 'Home' : a.label === 'work' ? 'Work' : a.area);

/** Straight-line distance in km. Good enough to pick the closest hub. */
function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** The seeded service area closest to a position: the nearest store that has a delivery area, then its home area. */
function nearestArea(lat: number, lng: number): { area: ServiceArea; km: number } {
  let best: { area: ServiceArea; km: number } | undefined;
  for (const store of STORES) {
    const area = SERVICE_AREAS.find((a) => a.storeId === store.id && a.area === store.area) ?? SERVICE_AREAS.find((a) => a.storeId === store.id);
    if (!area) continue;
    const km = distanceKm(lat, lng, store.lat, store.lng);
    if (!best || km < best.km) best = { area, km };
  }
  return best ?? { area: SERVICE_AREAS[0]!, km: 0 };
}

type GeoState = { status: 'idle' | 'locating' } | { status: 'failed'; message: string };

/** Pick where to deliver: current location, a saved address, or an area or pincode we serve. */
export function LocationDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} title="Delivery location" description="We deliver across Guwahati. Choose where this order should go." size="md" flush>
      <LocationPicker onClose={onClose} />
    </Dialog>
  );
}

function LocationPicker({ onClose }: { onClose: () => void }) {
  const toast = useToast();
  const user = useAuthStore((s) => s.user);
  const addresses = useAddressStore((s) => s.addresses);
  const selectedId = useAddressStore((s) => s.selectedId);
  const browsing = useAddressStore((s) => s.browsingArea);
  const selectAddress = useAddressStore((s) => s.select);
  const setBrowsingArea = useAddressStore((s) => s.setBrowsingArea);
  const setPermission = useAppStore((s) => s.setLocationPermission);
  const [query, setQuery] = useState('');
  const [geo, setGeo] = useState<GeoState>({ status: 'idle' });
  const [notified, setNotified] = useState<string[]>([]);
  const [adding, setAdding] = useState(false);

  const q = query.trim().toLowerCase();
  const isPincode = /^\d{6}$/.test(q);
  const matches = q ? SERVICE_AREAS.filter((a) => a.area.toLowerCase().includes(q) || a.pincode.startsWith(q)) : SERVICE_AREAS;
  const notServiceable = isPincode && !findServiceArea(q);
  const currentAddress = addresses.find((a) => a.id === selectedId) ?? addresses.find((a) => a.isDefault);
  const currentPincode = currentAddress?.pincode ?? browsing?.pincode;

  const chooseArea = (area: { area: string; pincode: string }, message?: string) => {
    setBrowsingArea({ area: area.area, pincode: area.pincode });
    const match = addresses.find((a) => a.pincode === area.pincode);
    if (match) selectAddress(match.id);
    else if (addresses.length > 0) {
      // Someone with saved addresses always delivers to one of them, so a new area needs an address in it.
      // The form opens with this area already chosen.
      setAdding(true);
      return;
    }
    onClose();
    toast(message ?? `Delivering to ${area.area}.`, { tone: 'success' });
  };

  const useCurrent = () => {
    if (geo.status === 'locating') return;
    if (!('geolocation' in navigator)) {
      setGeo({ status: 'failed', message: 'This browser cannot share your location. Pick an area from the list below.' });
      return;
    }
    setGeo({ status: 'locating' });
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setPermission('granted');
        setGeo({ status: 'idle' });
        const { area, km } = nearestArea(position.coords.latitude, position.coords.longitude);
        chooseArea(area, km > 25 ? `You seem to be outside Guwahati, so this demo picked the nearest area we serve: ${area.area}.` : `Delivering to ${area.area}, the area nearest to you.`);
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          setPermission('denied');
          setGeo({ status: 'failed', message: 'Location access is turned off for this site. Allow it in your browser settings, or pick an area from the list below.' });
        } else {
          setGeo({ status: 'failed', message: 'We could not read your location. Check that location is on, or pick an area from the list below.' });
        }
      },
      { timeout: 8000, maximumAge: 300000 },
    );
  };

  return (
    <div className="pb-2">
      <div className="px-5 pt-4">
        <Input
          label="Search by area or 6-digit pincode"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          placeholder="For example Beltola or 781028"
          prefix={<MagnifyingGlass className="size-5" aria-hidden="true" />}
        />
      </div>

      {notServiceable ? (
        <EmptyState
          className="py-10"
          icon={<MapPin aria-hidden="true" />}
          title={`We do not deliver to ${q} yet`}
          body="FreshlyHub serves ten areas of Guwahati for now. Leave a request and we will tell you when your pincode opens."
          action={
            <>
              {notified.includes(q) ? (
                <Notice tone="success" className="w-full text-left">
                  <span className="flex items-center gap-2">
                    <CheckCircle className="size-4 shrink-0" weight="fill" aria-hidden="true" />
                    Request saved. We will message you when {q} opens.
                  </span>
                </Notice>
              ) : (
                <Button onClick={() => setNotified((list) => [...list, q])}>Notify me when you deliver here</Button>
              )}
              <Button variant="ghost" onClick={() => setQuery('')}>
                Try another area
              </Button>
            </>
          }
        />
      ) : (
        <>
          {q ? null : (
            <>
              <div className="px-2 pt-2">
                <Row
                  icon={geo.status === 'locating' ? <Spinner className="text-primary" /> : <Crosshair className="size-5 text-primary" aria-hidden="true" />}
                  title="Use my current location"
                  subtitle={geo.status === 'locating' ? 'Finding where you are' : 'Your browser will ask for permission'}
                  onClick={useCurrent}
                  disabled={geo.status === 'locating'}
                />
              </div>
              {geo.status === 'failed' ? (
                <Notice tone="warning" className="mx-5 mt-1">
                  {geo.message}
                </Notice>
              ) : null}

              {user && addresses.length > 0 ? (
                <section aria-labelledby="loc-saved" className="px-2 pt-4">
                  <h3 id="loc-saved" className="px-3 pb-1 text-title-sm text-muted">
                    Saved addresses
                  </h3>
                  <ul>
                    {addresses.map((a) => (
                      <li key={a.id}>
                        <Row
                          icon={a.label === 'home' ? <House className="size-5" aria-hidden="true" /> : a.label === 'work' ? <Briefcase className="size-5" aria-hidden="true" /> : <MapPin className="size-5" aria-hidden="true" />}
                          title={addressTitle(a)}
                          subtitle={`${a.line1}, ${a.area}, ${a.pincode}`}
                          trailing={a.id === currentAddress?.id ? <Badge tone="success">Delivering here</Badge> : undefined}
                          onClick={() => {
                            selectAddress(a.id);
                            onClose();
                            toast(`Delivering to ${addressTitle(a)}, ${a.area}.`, { tone: 'success' });
                          }}
                        />
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
              {user ? (
                <div className="px-2">
                  <Row icon={<Plus className="size-5" aria-hidden="true" />} title="Add a new address" onClick={() => setAdding(true)} />
                </div>
              ) : null}
            </>
          )}

          <section aria-labelledby="loc-areas" className="px-2 pt-4">
            <h3 id="loc-areas" className="px-3 pb-1 text-title-sm text-muted" aria-live="polite">
              {q ? `${pluralize(matches.length, 'area')} found` : 'Areas we deliver to'}
            </h3>
            {matches.length === 0 ? (
              <EmptyState
                className="py-8"
                title={`No area matches "${query.trim()}"`}
                body="Check the spelling, or search by 6-digit pincode."
                action={
                  <Button variant="secondary" onClick={() => setQuery('')}>
                    Clear search
                  </Button>
                }
              />
            ) : (
              <ul>
                {matches.map((a) => (
                  <li key={a.pincode}>
                    <Row
                      icon={<MapPin className="size-5" aria-hidden="true" />}
                      title={a.area}
                      subtitle={`Guwahati ${a.pincode}`}
                      trailing={
                        <span className="flex items-center gap-2">
                          {!currentAddress && a.pincode === currentPincode ? <Badge tone="success">Selected</Badge> : null}
                          <EtaPill minutes={a.etaMin} />
                        </span>
                      }
                      onClick={() => chooseArea(a)}
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      <AddressFormDialog
        open={adding}
        onClose={() => setAdding(false)}
        onSaved={(saved) => {
          onClose();
          toast(`Saved. Delivering to ${saved.area}.`, { tone: 'success' });
        }}
      />
    </div>
  );
}

function Row({ icon, title, subtitle, trailing, onClick, disabled }: { icon: ReactNode; title: string; subtitle?: string; trailing?: ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className="flex min-h-14 w-full items-center gap-3 rounded-sm px-3 py-2 text-left transition-colors hover:bg-surface-soft disabled:opacity-60">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-strong text-ink">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-title-sm text-ink">{title}</span>
        {subtitle ? <span className="block truncate text-caption-sm text-muted">{subtitle}</span> : null}
      </span>
      {trailing}
    </button>
  );
}
