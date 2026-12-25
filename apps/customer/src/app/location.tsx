import { SERVICE_AREAS, findServiceArea, useAddressStore, useAppStore, validatePincode } from '@freshlyhub/core';
import { Badge, EmptyState, Header, Icon, ListRow, Row, SearchField, Text, layout, spacing, useTheme, useToast } from '@freshlyhub/ui-native';
import * as Location from 'expo-location';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Pick where to deliver: saved addresses, current location, or an area / pincode we serve. */
export default function LocationPickerScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const onboarding = from === 'onboarding';
  const addresses = useAddressStore((s) => s.addresses);
  const selectedId = useAddressStore((s) => s.selectedId);
  const selectAddress = useAddressStore((s) => s.select);
  const setBrowsingArea = useAddressStore((s) => s.setBrowsingArea);
  const setPermission = useAppStore((s) => s.setLocationPermission);
  const [query, setQuery] = useState('');
  const [notified, setNotified] = useState<string[]>([]);

  const q = query.trim().toLowerCase();
  const isPincode = /^\d{6}$/.test(q);
  const matches = q ? SERVICE_AREAS.filter((a) => a.area.toLowerCase().includes(q) || a.pincode.startsWith(q)) : SERVICE_AREAS;
  const notServiceable = isPincode && !findServiceArea(q);
  const pincodeError = /^\d+$/.test(q) && q.length === 6 ? validatePincode(q) : undefined;

  const done = () => {
    if (onboarding) router.push('/notify-primer');
    else if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  };
  const choose = (area: { area: string; pincode: string }) => {
    setBrowsingArea(area);
    done();
  };
  const useCurrent = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setPermission('denied');
        return toast('Location permission is off. You can turn it on in your phone settings.', { tone: 'error' });
      }
      setPermission('granted');
      choose(SERVICE_AREAS[0]);
    } catch {
      toast('We could not read your location. Pick an area below.', { tone: 'error' });
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas, paddingTop: insets.top }}>
      <Header title="Delivery location" close={!onboarding} border />
      <View style={{ paddingHorizontal: layout.gutter, paddingVertical: spacing.md, flexDirection: 'row' }}>
        <SearchField value={query} onChangeText={setQuery} placeholder="Search area or 6-digit pincode" autoFocus={onboarding} keyboardType="default" />
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: insets.bottom + spacing.xl, flexGrow: 1 }}>
        {notServiceable ? (
          <EmptyState
            icon="MapPin"
            title={`We do not deliver to ${q} yet`}
            body={pincodeError ?? 'FreshlyHub currently serves Guwahati. Leave a request and we will tell you when your area opens.'}
            actionLabel={notified.includes(q) ? 'Request saved' : 'Notify me when you do'}
            onAction={() => {
              if (notified.includes(q)) return;
              setNotified((n) => [...n, q]);
              toast(`Saved. We will message you when ${q} opens.`, { tone: 'success' });
            }}
            secondaryLabel="Try another area"
            onSecondary={() => setQuery('')}
          />
        ) : (
          <>
            {q ? null : (
              <>
                <ListRow title="Use my current location" subtitle="Needs location permission" leading={<Icon name="Crosshair" size={24} color={colors.primary} />} onPress={useCurrent} />
                {addresses.length > 0 ? (
                  <View style={{ paddingTop: spacing.base }}>
                    <Text variant="titleSm" color="muted" style={{ paddingHorizontal: layout.gutter, marginBottom: spacing.xs }}>
                      Saved addresses
                    </Text>
                    {addresses.map((a) => (
                      <ListRow
                        key={a.id}
                        icon={a.label === 'home' ? 'House' : a.label === 'work' ? 'Briefcase' : 'MapPin'}
                        title={a.label === 'other' ? a.area : a.label === 'home' ? 'Home' : 'Work'}
                        subtitle={`${a.line1}, ${a.area}, ${a.pincode}`}
                        trailing={a.id === selectedId ? <Badge label="Delivering here" tone="success" /> : undefined}
                        chevron={false}
                        onPress={() => {
                          selectAddress(a.id);
                          done();
                        }}
                      />
                    ))}
                    <ListRow title="Add a new address" icon="Plus" onPress={() => router.push('/address/new')} />
                  </View>
                ) : null}
              </>
            )}
            <Text variant="titleSm" color="muted" style={{ paddingHorizontal: layout.gutter, marginTop: spacing.base, marginBottom: spacing.xs }}>
              {q ? `${matches.length} ${matches.length === 1 ? 'area' : 'areas'} found` : 'Areas we deliver to'}
            </Text>
            {matches.map((a) => (
              <ListRow
                key={a.pincode}
                icon="MapPin"
                title={a.area}
                subtitle={`Guwahati ${a.pincode}`}
                trailing={
                  <Row gap="xxs">
                    <Icon name="Lightning" size={14} color={colors.primary} weight="fill" />
                    <Text variant="caption" color="primary" style={{ fontVariant: ['tabular-nums'] }}>
                      {a.etaMin} min
                    </Text>
                  </Row>
                }
                chevron={false}
                onPress={() => choose({ area: a.area, pincode: a.pincode })}
              />
            ))}
            {matches.length === 0 ? (
              <EmptyState icon="MagnifyingGlass" title={`No area matches "${query.trim()}"`} body="Check the spelling, or search by 6-digit pincode." actionLabel="Clear search" onAction={() => setQuery('')} fill={false} />
            ) : null}
          </>
        )}
      </ScrollView>
    </View>
  );
}
