import { formatPhone, useAddressStore, type Address } from '@freshlyhub/core';
import { Badge, Button, Card, ConfirmSheet, EmptyState, Icon, Row, Screen, Tap, Text, layout, spacing, useTheme, useToast } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { SignInPrompt, addressIcon, addressText, addressTitle, useUser } from '@/components/account/common';

export default function AddressesScreen() {
  const router = useRouter();
  const toast = useToast();
  const user = useUser();
  const addresses = useAddressStore((s) => s.addresses);
  const setDefault = useAddressStore((s) => s.setDefault);
  const remove = useAddressStore((s) => s.remove);
  const [deleting, setDeleting] = useState<Address | null>(null);

  if (!user) return <SignInPrompt title="Saved addresses" icon="MapPin" heading="Sign in to save addresses" body="Save your home and work addresses once and check out without typing them again." />;

  const addNew = () => router.push('/address/new');

  if (addresses.length === 0) {
    return (
      <Screen title="Saved addresses">
        <EmptyState icon="MapPin" title="No saved addresses" body="Add the place you order to most often. You can save more than one." actionLabel="Add a new address" onAction={addNew} />
      </Screen>
    );
  }

  const sorted = [...addresses].sort((a, b) => Number(b.isDefault) - Number(a.isDefault));
  // The store promotes the first remaining address when the default one is deleted.
  const nextDefault = deleting?.isDefault ? addresses.find((a) => a.id !== deleting.id) : undefined;

  return (
    <Screen title="Saved addresses" subtitle={`${addresses.length} saved`} padded footer={<Button title="Add a new address" icon="Plus" onPress={addNew} />}>
      <View style={{ gap: spacing.md, paddingTop: spacing.sm }}>
        {sorted.map((address) => (
          <AddressCard
            key={address.id}
            address={address}
            onEdit={() => router.push(`/address/${address.id}`)}
            onDelete={() => setDeleting(address)}
            onSetDefault={() => {
              setDefault(address.id);
              toast(`${addressTitle(address)} is now your default address.`, { tone: 'success' });
            }}
          />
        ))}
      </View>

      <ConfirmSheet
        visible={!!deleting}
        onClose={() => setDeleting(null)}
        title={deleting ? `Delete the ${addressTitle(deleting)} address?` : 'Delete this address?'}
        body={
          deleting
            ? `${addressText(deleting)} will be removed from your saved addresses.${nextDefault ? ` ${addressTitle(nextDefault)} becomes your default.` : ''} Past orders keep the address they were delivered to.`
            : ''
        }
        confirmLabel="Delete address"
        danger
        onConfirm={() => {
          if (!deleting) return;
          remove(deleting.id);
          toast('Address deleted.');
        }}
      />
    </Screen>
  );
}

function AddressCard({ address, onEdit, onSetDefault, onDelete }: { address: Address; onEdit: () => void; onSetDefault: () => void; onDelete: () => void }) {
  const { colors } = useTheme();
  const title = addressTitle(address);
  return (
    <Card padding={0}>
      <View style={{ padding: spacing.base, gap: spacing.sm }}>
        <Row gap="sm">
          <Icon name={addressIcon(address)} size={22} color={colors.ink} />
          <Text variant="titleMd" accessibilityRole="header" style={{ flexShrink: 1 }}>
            {title}
          </Text>
          {address.isDefault ? <Badge label="Default" tone="success" icon="Check" /> : null}
        </Row>
        <Text variant="bodySm" color="body">
          {addressText(address)}
        </Text>
        <Text variant="bodySm" color="muted" style={{ fontVariant: ['tabular-nums'] }}>
          {address.name}, {formatPhone(address.phone)}
        </Text>
      </View>
      <Row style={{ borderTopWidth: 1, borderTopColor: colors.hairlineSoft, paddingHorizontal: spacing.sm }}>
        <CardAction label="Edit" a11y={`Edit the ${title} address`} icon="PencilSimple" onPress={onEdit} />
        {address.isDefault ? null : <CardAction label="Set as default" a11y={`Set ${title} as the default address`} icon="CheckCircle" onPress={onSetDefault} />}
        <View style={{ flex: 1 }} />
        <CardAction label="Delete" a11y={`Delete the ${title} address`} icon="Trash" onPress={onDelete} danger />
      </Row>
    </Card>
  );
}

function CardAction({ label, a11y, icon, onPress, danger }: { label: string; a11y: string; icon: 'PencilSimple' | 'CheckCircle' | 'Trash'; onPress: () => void; danger?: boolean }) {
  const { colors } = useTheme();
  const color = danger ? colors.error : colors.ink;
  return (
    <Tap onPress={onPress} label={a11y} hitSlop={0} style={{ minHeight: layout.minTouch + 4, paddingHorizontal: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.xs + 2 }}>
      <Icon name={icon} size={18} color={color} />
      <Text variant="titleSm" style={{ color }}>
        {label}
      </Text>
    </Tap>
  );
}
