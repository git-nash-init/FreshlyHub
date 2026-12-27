import { formatPrice, pluralize, useRiderStore, type RiderJob } from '@freshlyhub/core';
import { Badge, Button, Icon, OtpInput, Row, Sheet, Tap, Text, haptic, radius, spacing, useTheme, useToast, type IconName } from '@freshlyhub/ui-native';
import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Platform, View } from 'react-native';
import { LiveMap, liveMapAvailable } from '@/components/LiveMap';
import { MiniMap, jobMapPoints, planJobRide } from '@/components/MiniMap';
import { PhotoActions } from '@/components/PhotoActions';
import { BigButton, CheckRow, ChoiceCard, Notice, Panel, TextLink, Thumb, TOUCH } from '@/components/ui';
import { callNumber, openDirections, type Destination } from '@/lib/links';
import { useLocalStore } from '@/store/local';
import { DeliveryScaffold, useRouteProgress, type StageProps } from './Scaffold';

// ---------- Shared pieces ----------

const MAPS_FAILED = 'Google Maps could not be opened. Copy the address and paste it into your maps app.';

/**
 * Starts Google Maps directions by itself when the partner begins a leg of the delivery: once per job and leg,
 * so coming back to this screen does not open them again. Off on the web, and when the partner switched it off in Account.
 */
function useAutoDirections(jobId: string, leg: 'store' | 'customer', destination: Destination) {
  const toast = useToast();
  const auto = useLocalStore((s) => s.autoDirections);
  const { address } = destination;
  const lat = destination.point?.lat;
  const lng = destination.point?.lng;
  useEffect(() => {
    if (!auto || Platform.OS === 'web') return;
    const key = `${jobId}:${leg}`;
    if (useLocalStore.getState().directionsOpened[key]) return;
    // A short pause, so the partner sees which screen they are on before Google Maps comes to the front.
    const timer = setTimeout(async () => {
      useLocalStore.getState().markDirectionsOpened(key);
      const ok = await openDirections({ address, point: lat !== undefined && lng !== undefined ? { lat, lng } : undefined });
      if (!ok) toast(MAPS_FAILED, { tone: 'error' });
    }, 900);
    return () => clearTimeout(timer);
  }, [auto, jobId, leg, address, lat, lng, toast]);
}

/** An address with the two things a partner does with it: get directions to it, or copy it. */
function AddressCard({ icon, label, name, address, destination }: { icon: IconName; label: string; name: string; address: string; destination: Destination }) {
  const toast = useToast();
  const navigate = async () => {
    const ok = await openDirections(destination);
    if (!ok) toast(MAPS_FAILED, { tone: 'error' });
  };
  const copy = async () => {
    try {
      await Clipboard.setStringAsync(address);
      toast('Address copied.', { tone: 'success' });
    } catch {
      toast('The address could not be copied. Read it from the screen.', { tone: 'error' });
    }
  };
  return (
    <Panel style={{ gap: spacing.md }}>
      <Row gap="md" align="flex-start">
        <Icon name={icon} size={28} />
        <View style={{ flex: 1 }}>
          <Text variant="caption" color="body">
            {label}
          </Text>
          <Text variant="displaySm" accessibilityRole="header">
            {name}
          </Text>
          <Text variant="bodyMd" style={{ marginTop: 2 }}>
            {address}
          </Text>
        </View>
      </Row>
      <Button title="Navigate" icon="NavigationArrow" variant="dark" onPress={navigate} />
      <Text variant="caption" color="body" style={{ textAlign: 'center' }}>
        Opens Google Maps with directions from where you are now.
      </Text>
      <TextLink title="Copy address" icon="Copy" onPress={copy} />
    </Panel>
  );
}

function CashNotice({ amount }: { amount: number }) {
  const { colors } = useTheme();
  if (amount <= 0) return null;
  return (
    <Row gap="md" style={{ borderRadius: radius.md, borderWidth: 2, borderColor: colors.ink, padding: spacing.base }} accessible accessibilityLabel={`Cash on delivery. Collect ${formatPrice(amount)} from the customer`}>
      <Icon name="Money" size={28} />
      <View style={{ flex: 1 }}>
        <Text variant="caption" color="body">
          Cash on delivery
        </Text>
        <Text variant="displayMd" style={{ fontVariant: ['tabular-nums'] }}>
          Collect {formatPrice(amount)}
        </Text>
      </View>
    </Row>
  );
}

// ---------- 1. Go to store ----------

/** How long the bike on the map takes to reach the store in the demo. */
const TO_STORE_SECONDS = 30;

export function GoToStoreStage({ job, onLeaving }: StageProps) {
  const advanceJob = useRiderStore((s) => s.advanceJob);
  const { start, store, pin } = jobMapPoints(job.orderNumber);
  const [startedAt] = useState(() => Date.now());
  const plan = useMemo(() => planJobRide(start, store, TO_STORE_SECONDS), [start, store]);
  const destination: Destination = { point: job.storeLocation, address: `${job.storeName}, ${job.storeAddress}, Guwahati` };
  useAutoDirections(job.id, 'store', destination);
  return (
    <DeliveryScaffold
      job={job}
      onLeaving={onLeaving}
      action={
        <BigButton
          title="Arrived at store"
          onPress={() => {
            haptic('success');
            advanceJob();
          }}
        />
      }
    >
      {liveMapAvailable && job.storeLocation ? (
        <LiveMap destination={job.storeLocation} destinationTitle={job.storeName} label="Map with your location and the store" />
      ) : (
        <MiniMap height={190} store={store} pin={pin} ride={{ plan, startedAt }} label="Map of your route to the store" />
      )}
      <AddressCard icon="Storefront" label="Pick up from" name={job.storeName} address={job.storeAddress} destination={destination} />
      <Panel>
        <Row gap="lg" align="flex-start">
          <View style={{ flex: 1 }}>
            <Text variant="caption" color="body">
              Order
            </Text>
            <Text variant="displaySm" style={{ fontVariant: ['tabular-nums'] }}>
              {job.orderNumber}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="caption" color="body">
              To collect
            </Text>
            <Text variant="displaySm">{pluralize(job.itemCount, 'item')}</Text>
          </View>
        </Row>
        <Text variant="bodySm" color="body" style={{ marginTop: spacing.sm }}>
          Then {job.distanceKm} km to {job.dropArea}. You earn {formatPrice(job.payout + job.tip)} for this delivery.
        </Text>
      </Panel>
    </DeliveryScaffold>
  );
}

// ---------- 2. Pickup checklist ----------

function ItemRow({ name, detail, state, onToggle }: { name: string; detail: string; state: 'open' | 'checked' | 'missing'; onToggle: () => void }) {
  const { colors } = useTheme();
  const checked = state === 'checked';
  return (
    <Tap
      onPress={onToggle}
      hitSlop={0}
      haptics="select"
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled: state === 'missing' }}
      label={`${name}, ${detail}${state === 'missing' ? ', reported missing' : ''}`}
      disabled={state === 'missing'}
      style={{ minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.hairlineSoft }}
    >
      <View style={{ width: 32, height: 32, borderRadius: 8, borderWidth: checked ? 0 : 2, borderColor: state === 'missing' ? colors.hairline : colors.ink, backgroundColor: checked ? colors.primary : colors.canvas, alignItems: 'center', justifyContent: 'center' }}>
        {checked ? <Icon name="Check" size={20} color={colors.onPrimary} weight="bold" /> : state === 'missing' ? <Icon name="Minus" size={18} color={colors.muted} weight="bold" /> : null}
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="titleMd" strike={state === 'missing'}>
          {name}
        </Text>
        <Text variant="bodySm" color="body">
          {detail}
        </Text>
      </View>
      {state === 'missing' ? <Badge label="Reported missing" tone="warning" icon="WarningCircle" /> : null}
    </Tap>
  );
}

export function PickupStage({ job, onLeaving }: StageProps) {
  const toast = useToast();
  const advanceJob = useRiderStore((s) => s.advanceJob);
  const saved = useLocalStore((s) => (s.pickup?.jobId === job.id ? s.pickup : undefined));
  const setPickup = useLocalStore((s) => s.setPickup);
  const [reporting, setReporting] = useState(false);
  const [choice, setChoice] = useState<number>();

  const checked = saved?.checked ?? [];
  const missing = saved?.missing ?? [];
  const open = job.items.map((_, i) => i).filter((i) => !checked.includes(i) && !missing.includes(i));
  const ready = open.length === 0;

  const toggle = (i: number) => setPickup({ jobId: job.id, missing, checked: checked.includes(i) ? checked.filter((c) => c !== i) : [...checked, i] });

  return (
    <DeliveryScaffold
      job={job}
      onLeaving={onLeaving}
      note={ready ? undefined : `Tick ${pluralize(open.length, 'more item')} to continue.`}
      action={
        <BigButton
          title="Picked up"
          disabled={!ready}
          onPress={() => {
            haptic('success');
            advanceJob();
          }}
        />
      }
    >
      <Panel>
        <Text variant="caption" color="body">
          Show this order number at the counter
        </Text>
        <Text variant="etaDisplay" accessibilityLabel={`Order number ${job.orderNumber.split('').join(' ')}`}>
          {job.orderNumber}
        </Text>
        <Text variant="bodySm" color="body" style={{ marginTop: 2 }}>
          {job.storeName}
        </Text>
      </Panel>

      <View>
        <Row justify="space-between" align="flex-end">
          <Text variant="displaySm" accessibilityRole="header">
            Check every item
          </Text>
          <Text variant="titleSm" accessibilityLiveRegion="polite" style={{ fontVariant: ['tabular-nums'] }}>
            {job.items.length - open.length} of {job.items.length} done
          </Text>
        </Row>
        <View style={{ marginTop: spacing.sm }}>
          {job.items.map((item, i) => (
            <ItemRow
              key={`${item.name}-${i}`}
              name={item.name}
              detail={`${item.variantLabel}, quantity ${item.qty}`}
              state={missing.includes(i) ? 'missing' : checked.includes(i) ? 'checked' : 'open'}
              onToggle={() => toggle(i)}
            />
          ))}
        </View>
      </View>

      <CashNotice amount={job.cashToCollect} />

      <Button
        title="Report a missing item"
        icon="WarningCircle"
        variant="secondary"
        disabled={open.length === 0}
        onPress={() => {
          setChoice(undefined);
          setReporting(true);
        }}
      />

      <Sheet
        visible={reporting}
        onClose={() => setReporting(false)}
        title="Which item is missing?"
        footer={
          <Button
            title="Report as missing"
            variant="dark"
            disabled={choice === undefined}
            onPress={() => {
              if (choice === undefined) return;
              setPickup({ jobId: job.id, checked, missing: [...missing, choice] });
              setReporting(false);
              toast(`${job.items[choice].name} reported missing. The customer is refunded for it.`);
            }}
          />
        }
      >
        <Text variant="bodySm" color="body" style={{ marginBottom: spacing.md }}>
          Ask the store staff first. If they do not have it, report it here and carry on with the rest of the order.
        </Text>
        <View accessibilityRole="radiogroup" style={{ gap: spacing.sm }}>
          {open.map((i) => (
            <ChoiceCard key={i} title={job.items[i].name} detail={`${job.items[i].variantLabel}, quantity ${job.items[i].qty}`} selected={choice === i} onPress={() => setChoice(i)} />
          ))}
        </View>
      </Sheet>
    </DeliveryScaffold>
  );
}

// ---------- 3. Go to customer ----------

const QUICK_MESSAGES = ['I am on the way with your order.', 'I am about 5 minutes away.', 'I have reached your address.', 'I am at the gate. Please come down.', 'I cannot find your address. Please call me.'];

const INSTRUCTION_ICON: Record<string, IconName> = {
  'Leave at the door': 'HouseLine',
  'Do not ring the bell': 'BellSlash',
  'Call before arriving': 'PhoneCall',
  'Hand to security': 'ShieldCheck',
};

function ContactActions({ job }: { job: RiderJob }) {
  const toast = useToast();
  const { colors } = useTheme();
  const [messaging, setMessaging] = useState(false);
  const firstName = job.customerName.split(' ')[0];
  const call = async () => {
    const ok = await callNumber(job.customerPhone);
    if (!ok) toast('This device cannot place calls. Use the message option instead.', { tone: 'error' });
  };
  return (
    <>
      <Row gap="sm">
        <Button title="Call" icon="Phone" variant="secondary" onPress={call} style={{ flex: 1 }} />
        <Button title="Message" icon="ChatText" variant="secondary" onPress={() => setMessaging(true)} style={{ flex: 1 }} />
      </Row>
      <Sheet visible={messaging} onClose={() => setMessaging(false)} title={`Message ${firstName}`}>
        <View style={{ gap: spacing.sm }}>
          {QUICK_MESSAGES.map((m) => (
            <Tap
              key={m}
              hitSlop={0}
              onPress={() => {
                setMessaging(false);
                toast(`Sent to ${firstName}: "${m}"`, { tone: 'success' });
              }}
              style={{ minHeight: TOUCH + 8, borderRadius: radius.md, borderWidth: 1, borderColor: colors.borderStrong, paddingHorizontal: spacing.base, paddingVertical: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.md }}
            >
              <Text variant="bodyMd" style={{ flex: 1 }}>
                {m}
              </Text>
              <Icon name="PaperPlaneRight" size={20} />
            </Tap>
          ))}
          <Notice tone="info" text="Demo build: messages are shown here but not delivered to anyone." />
        </View>
      </Sheet>
    </>
  );
}

export function GoToCustomerStage({ job, onLeaving }: StageProps) {
  const advanceJob = useRiderStore((s) => s.advanceJob);
  const seconds = Math.max(30, job.etaMin * 4);
  const progress = useRouteProgress(seconds);
  const { store, pin } = jobMapPoints(job.orderNumber);
  const [startedAt] = useState(() => Date.now());
  // The bike sets off just clear of the store marker.
  const plan = useMemo(() => planJobRide(store, pin, seconds, 16), [store, pin, seconds]);
  // The pin the customer set for their address; the written address is the fallback.
  const destination: Destination = { point: job.dropLocation, address: `${job.dropAddress}, ${job.dropArea}, Guwahati` };
  useAutoDirections(job.id, 'customer', destination);
  const minutesLeft = Math.max(1, Math.round(job.etaMin * (1 - progress)));
  return (
    <DeliveryScaffold
      job={job}
      onLeaving={onLeaving}
      action={
        <BigButton
          title="Arrived"
          onPress={() => {
            haptic('success');
            advanceJob();
          }}
        />
      }
    >
      {liveMapAvailable && job.dropLocation ? (
        <LiveMap destination={job.dropLocation} destinationTitle={job.customerName} label="Map with your location and the customer's pin" />
      ) : (
        <MiniMap height={190} store={store} pin={pin} ride={{ plan, startedAt }} label="Map of your route to the customer" />
      )}
      <Row gap="lg" align="flex-start">
        <View>
          <Text variant="caption" color="body">
            About
          </Text>
          <Text variant="displayXl" accessibilityLabel={`About ${minutesLeft} minutes away`} style={{ fontVariant: ['tabular-nums'] }}>
            {minutesLeft} min
          </Text>
        </View>
        <View>
          <Text variant="caption" color="body">
            Distance
          </Text>
          <Text variant="displayXl" style={{ fontVariant: ['tabular-nums'] }}>
            {job.distanceKm} km
          </Text>
        </View>
      </Row>
      <AddressCard icon="MapPin" label="Deliver to" name={job.customerName} address={job.dropAddress} destination={destination} />
      <ContactActions job={job} />
      <Panel style={{ gap: spacing.sm }}>
        <Text variant="titleMd" accessibilityRole="header">
          Delivery instructions
        </Text>
        {job.instructions.length === 0 ? (
          <Text variant="bodyMd" color="body">
            None. Hand the order to the customer and ask for the delivery code.
          </Text>
        ) : (
          job.instructions.map((line) => (
            <Row key={line} gap="md">
              <Icon name={INSTRUCTION_ICON[line] ?? 'Info'} size={22} />
              <Text variant="bodyMd" style={{ flex: 1 }}>
                {line}
              </Text>
            </Row>
          ))
        )}
      </Panel>
      <CashNotice amount={job.cashToCollect} />
    </DeliveryScaffold>
  );
}

// ---------- 4. Handover ----------

export function HandoverStage({ job, onLeaving }: StageProps) {
  const router = useRouter();
  const verifyDeliveryOtp = useRiderStore((s) => s.verifyDeliveryOtp);
  const completeJob = useRiderStore((s) => s.completeJob);
  const proof = useLocalStore((s) => s.proof[job.id]);
  const setProof = useLocalStore((s) => s.setProof);
  const [mode, setMode] = useState<'code' | 'photo'>(proof ? 'photo' : 'code');
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string>();
  const [verified, setVerified] = useState(false);
  const [cashTaken, setCashTaken] = useState(false);
  const [finishing, setFinishing] = useState(false);

  const cod = job.cashToCollect > 0;
  const handedOver = mode === 'code' ? verified : !!proof;
  const ready = handedOver && (!cod || cashTaken);
  const firstName = job.customerName.split(' ')[0];

  const check = (value: string) => {
    const problem = verifyDeliveryOtp(value);
    if (problem) {
      haptic('error');
      setCodeError(problem);
      setVerified(false);
      setCode('');
      return;
    }
    haptic('success');
    setCodeError(undefined);
    setVerified(true);
  };

  const note = ready
    ? undefined
    : !handedOver
      ? mode === 'code'
        ? 'Enter the delivery code to continue.'
        : 'Add a photo of the delivered order to continue.'
      : `Tick the box once you have collected ${formatPrice(job.cashToCollect)}.`;

  const complete = () => {
    setFinishing(true);
    onLeaving();
    haptic('success');
    const done = completeJob();
    if (done) router.replace(`/delivery/completed?id=${done.id}`);
    else router.replace('/(tabs)');
  };

  return (
    <DeliveryScaffold job={job} onLeaving={onLeaving} note={note} action={<BigButton title="Complete delivery" disabled={!ready} loading={finishing} onPress={complete} />}>
      <Panel>
        <Row gap="md" align="flex-start">
          <Icon name="MapPin" size={26} />
          <View style={{ flex: 1 }}>
            <Text variant="displaySm">{job.customerName}</Text>
            <Text variant="bodySm" color="body">
              {job.dropAddress}
            </Text>
          </View>
        </Row>
      </Panel>

      {mode === 'code' ? (
        <View style={{ gap: spacing.md }}>
          <View>
            <Text variant="displaySm" accessibilityRole="header">
              Ask {firstName} for the delivery code
            </Text>
            <Text variant="bodyMd" color="body" style={{ marginTop: 2 }}>
              The 4-digit code is in their FreshlyHub app. Hand over the order only after it matches.
            </Text>
          </View>
          {verified ? (
            <View accessibilityLiveRegion="polite">
              <Notice tone="success" text={`Code ${code} matches. You can hand over the order.`} />
            </View>
          ) : (
            <>
              <OtpInput
                value={code}
                onChange={(v) => {
                  setCode(v);
                  if (codeError) setCodeError(undefined);
                }}
                error={!!codeError}
                autoFocus={false}
                onComplete={check}
              />
              {codeError ? (
                <Text variant="bodyMd" color="error" accessibilityLiveRegion="polite">
                  {codeError}
                </Text>
              ) : (
                <Text variant="bodySm" color="body">
                  Demo build: any 4 digits match. 0000 shows the wrong-code message.
                </Text>
              )}
            </>
          )}
          {verified ? null : <TextLink title="Customer has no code" align="left" onPress={() => setMode('photo')} />}
        </View>
      ) : (
        <View style={{ gap: spacing.md }}>
          <View>
            <Text variant="displaySm" accessibilityRole="header">
              Take a photo as proof
            </Text>
            <Text variant="bodyMd" color="body" style={{ marginTop: 2 }}>
              Photograph the order at the door or in the hands of the person receiving it. Avoid faces where you can.
            </Text>
          </View>
          {proof ? (
            <Row gap="md">
              <Thumb uri={proof} size={88} alt="Your photo of the delivered order" />
              <View style={{ flex: 1 }} accessibilityLiveRegion="polite">
                <Badge label="Photo added" tone="success" icon="CheckCircle" />
                <Text variant="bodySm" color="body" style={{ marginTop: spacing.xs }}>
                  Demo build: the photo stays on this phone.
                </Text>
              </View>
            </Row>
          ) : null}
          <PhotoActions what="the delivered order" hasPhoto={!!proof} onPicked={(uri) => setProof(job.id, uri)} />
          <TextLink title="Enter the delivery code instead" align="left" onPress={() => setMode('code')} />
        </View>
      )}

      {cod ? (
        <View style={{ gap: spacing.sm }}>
          <CashNotice amount={job.cashToCollect} />
          <CheckRow checked={cashTaken} onChange={setCashTaken} label={`Cash collected: I have received ${formatPrice(job.cashToCollect)} from the customer.`} />
        </View>
      ) : (
        <Notice tone="info" icon="CheckCircle" text="This order is paid online. Do not collect any money." />
      )}
    </DeliveryScaffold>
  );
}
