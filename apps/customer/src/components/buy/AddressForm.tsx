import {
  SERVICE_AREAS, findServiceArea, useAddressStore, useAuthStore, validatePhone, validatePincode, type Address, type AddressLabel,
} from '@freshlyhub/core';
import {
  Button, Checkbox, Chip, ConfirmSheet, Icon, InlineNotice, Input, Row, Screen, Sheet, StepDots, Tap, Text, haptic, layout, radius, spacing,
  useTheme, useToast,
} from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { MiniMap, type MapPoint } from '@/components/MiniMap';
import { ADDRESS_LABELS } from './address';
import { DEFAULT_PIN, latLngFromPoint, pointFromLatLng } from './geo';
import { FieldError, OptionRow, fieldRef, type FieldHandle } from './parts';
import { PinMap } from './PinMap';

interface Values {
  label: AddressLabel;
  name: string;
  phone: string;
  line1: string;
  line2: string;
  landmark: string;
  area: string;
  pincode: string;
  isDefault: boolean;
}

type Field = 'name' | 'phone' | 'line1' | 'line2' | 'area' | 'pincode';
type Errors = Partial<Record<Field, string>>;

function check(v: Values): Errors {
  const pincodeShape = validatePincode(v.pincode);
  return {
    name: v.name.trim() ? undefined : 'Enter the name of the person receiving the order.',
    phone: validatePhone(v.phone),
    line1: v.line1.trim() ? undefined : 'Enter the flat, house or building.',
    line2: v.line2.trim() ? undefined : 'Enter the street or locality.',
    area: v.area ? undefined : 'Choose your area.',
    pincode: pincodeShape ?? (findServiceArea(v.pincode) ? undefined : `We do not deliver to ${v.pincode} yet. Choose one of the areas we serve.`),
  };
}

/**
 * Add or edit a delivery address. New addresses start on the map step, then the
 * details; editing opens on the details with the pin one tap away.
 */
export function AddressForm({ existing }: { existing?: Address }) {
  const { colors } = useTheme();
  const router = useRouter();
  const toast = useToast();
  const user = useAuthStore((s) => s.user);
  const savedCount = useAddressStore((s) => s.addresses.length);
  const add = useAddressStore((s) => s.add);
  const update = useAddressStore((s) => s.update);
  const remove = useAddressStore((s) => s.remove);
  const select = useAddressStore((s) => s.select);
  const setDefault = useAddressStore((s) => s.setDefault);

  const [step, setStep] = useState<0 | 1>(existing ? 1 : 0);
  const [pin, setPin] = useState<MapPoint>(() => (existing ? pointFromLatLng(existing.lat, existing.lng) : DEFAULT_PIN));
  const [values, setValues] = useState<Values>(() => {
    if (existing) {
      return {
        label: existing.label, name: existing.name, phone: existing.phone, line1: existing.line1, line2: existing.line2 ?? '',
        landmark: existing.landmark ?? '', area: existing.area, pincode: existing.pincode, isDefault: existing.isDefault,
      };
    }
    const browsing = useAddressStore.getState().browsingArea;
    const area = browsing ? findServiceArea(browsing.pincode) : undefined;
    return { label: 'home', name: user?.name ?? '', phone: user?.phone ?? '', line1: '', line2: '', landmark: '', area: area?.area ?? '', pincode: area?.pincode ?? '', isDefault: false };
  });
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [areaSheet, setAreaSheet] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const phoneRef = useRef<FieldHandle | null>(null);
  const line1Ref = useRef<FieldHandle | null>(null);
  const line2Ref = useRef<FieldHandle | null>(null);
  const landmarkRef = useRef<FieldHandle | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const leave = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  };

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (key in errors) setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const blur = (field: Field) => setErrors((e) => ({ ...e, [field]: check(values)[field] }));

  const changePincode = (text: string) => {
    const pincode = text.replace(/\D/g, '').slice(0, 6);
    const match = pincode.length === 6 ? findServiceArea(pincode) : undefined;
    // The area follows the pincode: a pincode we serve fills it in, any other clears a stale choice.
    setValues((v) => ({ ...v, pincode, area: match ? match.area : v.area && findServiceArea(v.pincode)?.area === v.area && pincode !== v.pincode ? '' : v.area }));
    setErrors((e) => ({
      ...e,
      area: match ? undefined : e.area,
      pincode: pincode.length === 6 && !match ? `We do not deliver to ${pincode} yet. Choose one of the areas we serve.` : undefined,
    }));
  };

  const chooseArea = (area: { area: string; pincode: string }) => {
    setValues((v) => ({ ...v, area: area.area, pincode: area.pincode }));
    setErrors((e) => ({ ...e, area: undefined, pincode: undefined }));
    setAreaSheet(false);
  };

  const save = () => {
    if (saving) return;
    const found = check(values);
    setErrors(found);
    if (Object.values(found).some(Boolean)) {
      haptic('error');
      return;
    }
    setSaving(true);
    const { lat, lng } = latLngFromPoint(pin);
    const data = {
      label: values.label, name: values.name.trim(), phone: values.phone.replace(/\D/g, '').slice(-10), line1: values.line1.trim(),
      line2: values.line2.trim() || undefined, landmark: values.landmark.trim() || undefined, area: values.area, city: 'Guwahati',
      pincode: values.pincode, lat, lng,
    };
    // Stands in for the request that would save the address.
    timer.current = setTimeout(() => {
      if (existing) {
        update(existing.id, data);
        if (values.isDefault) setDefault(existing.id);
        select(existing.id);
      } else {
        add({ ...data, isDefault: savedCount === 0 ? true : values.isDefault });
      }
      haptic('success');
      toast(existing ? 'Address updated. Delivering here now.' : 'Address saved. Delivering here now.', { tone: 'success' });
      leave();
    }, 450);
  };

  const onMapStep = step === 0;
  const title = onMapStep ? 'Set the location' : existing ? 'Edit address' : 'Address details';

  return (
    <Screen
      title={title}
      padded
      onBack={() => {
        // From the map step of an edit, or the details of a new address, "back" is the previous step.
        if (onMapStep && existing) setStep(1);
        else if (!onMapStep && !existing) setStep(0);
        else leave();
      }}
      footer={
        onMapStep ? (
          <Button title={existing ? 'Use this spot' : 'Continue'} onPress={() => setStep(1)} />
        ) : (
          <Button title="Save address" onPress={save} loading={saving} />
        )
      }
    >
      {existing ? null : (
        <View style={{ paddingTop: spacing.xs, paddingBottom: spacing.base }}>
          <StepDots total={2} current={step} />
        </View>
      )}

      {onMapStep ? (
        <View style={{ gap: spacing.base }}>
          <View style={{ gap: spacing.xs }}>
            <Text variant="displayLg" accessibilityRole="header">
              Place the pin near your door
            </Text>
            <Text variant="bodySm" color="muted">
              Tap the map or use the arrows. It helps the delivery partner find the right lane.
            </Text>
          </View>
          <PinMap pin={pin} onChange={setPin} />
          <InlineNotice tone="info" text="Map preview. This drawing stands in for a live map, so the pin is a rough guide and not a GPS position. Your written address is what the rider follows." />
        </View>
      ) : (
        <View style={{ gap: spacing.base }}>
          <View style={{ gap: spacing.sm }}>
            <View pointerEvents="none">
              <MiniMap height={120} pin={pin} />
            </View>
            <Row justify="space-between">
              <Text variant="captionSm" color="muted" style={{ flex: 1 }}>
                Map preview of your pin
              </Text>
              <Button title="Move pin" size="sm" variant="secondary" icon="MapPin" onPress={() => setStep(0)} />
            </Row>
          </View>

          <View style={{ gap: spacing.sm }}>
            <Text variant="titleSm">Save as</Text>
            <Row gap="sm" wrap accessibilityRole="radiogroup">
              {ADDRESS_LABELS.map((option) => (
                <Chip key={option.value} label={option.title} icon={option.icon} selected={values.label === option.value} onPress={() => set('label', option.value)} />
              ))}
            </Row>
          </View>

          <Input
            label="Receiver's name"
            value={values.name}
            onChangeText={(v) => set('name', v)}
            onBlur={() => blur('name')}
            error={errors.name}
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => phoneRef.current?.focus()}
          />
          <Input
            {...fieldRef(phoneRef)}
            label="Mobile number"
            prefix="+91"
            value={values.phone}
            onChangeText={(v) => set('phone', v.replace(/\D/g, '').slice(0, 10))}
            onBlur={() => blur('phone')}
            error={errors.phone}
            hint="The delivery partner calls this number if needed."
            keyboardType="number-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
            maxLength={10}
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => line1Ref.current?.focus()}
          />
          <Input
            {...fieldRef(line1Ref)}
            label="Flat, house or building"
            value={values.line1}
            onChangeText={(v) => set('line1', v)}
            onBlur={() => blur('line1')}
            error={errors.line1}
            autoCapitalize="words"
            textContentType="streetAddressLine1"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => line2Ref.current?.focus()}
          />
          <Input
            {...fieldRef(line2Ref)}
            label="Street or locality"
            value={values.line2}
            onChangeText={(v) => set('line2', v)}
            onBlur={() => blur('line2')}
            error={errors.line2}
            autoCapitalize="words"
            textContentType="streetAddressLine2"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => landmarkRef.current?.focus()}
          />
          <Input
            {...fieldRef(landmarkRef)}
            label="Landmark (optional)"
            value={values.landmark}
            onChangeText={(v) => set('landmark', v)}
            autoCapitalize="sentences"
            returnKeyType="done"
          />

          <View>
            <Tap
              onPress={() => setAreaSheet(true)}
              hitSlop={0}
              label={`Area, ${values.area || 'not chosen'}. Choose from the areas we deliver to`}
              style={{
                minHeight: layout.inputHeight, borderRadius: radius.sm, borderWidth: errors.area ? 2 : 1, borderColor: errors.area ? colors.error : colors.borderStrong,
                backgroundColor: colors.canvas, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.base, gap: spacing.sm,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text variant={values.area ? 'captionSm' : 'bodyMd'} color={errors.area ? 'error' : 'muted'}>
                  Area
                </Text>
                {values.area ? <Text variant="bodyMd">{values.area}</Text> : null}
              </View>
              <Icon name="CaretDown" size={18} color={colors.muted} />
            </Tap>
            {errors.area ? (
              <View style={{ marginTop: 6 }}>
                <FieldError text={errors.area} />
              </View>
            ) : null}
          </View>
          <Input
            label="Pincode"
            value={values.pincode}
            onChangeText={changePincode}
            onBlur={() => blur('pincode')}
            error={errors.pincode}
            hint="Filled in when you choose an area."
            keyboardType="number-pad"
            autoComplete="postal-code"
            textContentType="postalCode"
            maxLength={6}
            returnKeyType="done"
          />

          {existing?.isDefault || savedCount === 0 ? (
            <Text variant="bodySm" color="muted">
              {existing?.isDefault ? 'This is your default address.' : 'Your first address becomes your default.'}
            </Text>
          ) : (
            <Checkbox checked={values.isDefault} onChange={(v) => set('isDefault', v)} label="Use as my default address" />
          )}

          {existing ? <Button title="Delete address" variant="danger" icon="Trash" onPress={() => setConfirmDelete(true)} style={{ marginTop: spacing.sm }} /> : null}
        </View>
      )}

      <Sheet visible={areaSheet} onClose={() => setAreaSheet(false)} title="Choose your area">
        {SERVICE_AREAS.map((area, i) => (
          <OptionRow
            key={area.pincode}
            selected={values.pincode === area.pincode}
            title={area.area}
            subtitle={`Guwahati ${area.pincode}`}
            divider={i > 0}
            onPress={() => chooseArea(area)}
          />
        ))}
      </Sheet>

      {existing ? (
        <ConfirmSheet
          visible={confirmDelete}
          onClose={() => setConfirmDelete(false)}
          title="Delete this address?"
          body={`${existing.line1}, ${existing.area} will be removed from your saved addresses. Orders already placed to it are not affected.`}
          confirmLabel="Delete address"
          danger
          onConfirm={() => {
            remove(existing.id);
            toast('Address deleted.');
            leave();
          }}
        />
      ) : null}
    </Screen>
  );
}
