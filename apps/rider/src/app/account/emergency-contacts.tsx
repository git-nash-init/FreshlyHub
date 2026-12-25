import { formatPhone, makeId, useRiderStore, validatePhone } from '@freshlyhub/core';
import { Button, ConfirmSheet, EmptyState, Input, Row, Screen, Sheet, Text, radius, spacing, useTheme, useToast } from '@freshlyhub/ui-native';
import { useState } from 'react';
import { View } from 'react-native';
import { BigButton, IconCircle, Notice } from '@/components/ui';
import { callNumber } from '@/lib/links';
import { useLocalStore, type EmergencyContact } from '@/store/local';

const MAX_CONTACTS = 3;

export default function EmergencyContactsScreen() {
  const { colors } = useTheme();
  const toast = useToast();
  const ownPhone = useRiderStore((s) => s.rider?.phone);
  const contacts = useLocalStore((s) => s.emergencyContacts);
  const saveContact = useLocalStore((s) => s.saveContact);
  const removeContact = useLocalStore((s) => s.removeContact);
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<EmergencyContact>();
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});

  const openForm = () => {
    setName('');
    setRelation('');
    setPhone('');
    setErrors({});
    setAdding(true);
  };

  const add = () => {
    const phoneProblem = validatePhone(phone);
    const next = {
      name: name.trim() ? undefined : 'Enter their name.',
      phone: phoneProblem
        ? phoneProblem.replace('your mobile number', 'their mobile number')
        : phone === ownPhone
          ? 'This is your own number. Enter someone else\u2019s.'
          : contacts.some((c) => c.phone === phone)
            ? 'This number is already saved.'
            : undefined,
    };
    setErrors(next);
    if (next.name || next.phone) return;
    saveContact({ id: makeId('contact'), name: name.trim(), relation: relation.trim() || 'Emergency contact', phone });
    setAdding(false);
    toast(`${name.trim()} added.`, { tone: 'success' });
  };

  const call = async (c: EmergencyContact) => {
    const ok = await callNumber(c.phone);
    if (!ok) toast(`This device cannot place calls. Dial ${formatPhone(c.phone)} from a phone.`, { tone: 'error' });
  };

  const full = contacts.length >= MAX_CONTACTS;

  return (
    <Screen title="Emergency contacts" padded footer={<BigButton title="Add a contact" icon="Plus" onPress={openForm} disabled={full} />}>
      {contacts.length === 0 ? (
        <EmptyState icon="AddressBook" title="No emergency contacts yet" body="Add a family member or friend. Their number appears on the Emergency button, and support calls them if you are in an accident." />
      ) : (
        <View style={{ gap: spacing.md, paddingTop: spacing.sm }}>
          <Text variant="bodyMd" color="body">
            These people can be called from the Emergency button. Support also calls them if you are in an accident.
          </Text>
          {contacts.map((c) => (
            <View key={c.id} style={{ borderRadius: radius.md, borderWidth: 1, borderColor: colors.hairline, backgroundColor: colors.surfaceCard, padding: spacing.base, gap: spacing.md }}>
              <Row gap="md">
                <IconCircle icon="User" />
                <View style={{ flex: 1 }}>
                  <Text variant="titleMd">{c.name}</Text>
                  <Text variant="bodySm" color="body" style={{ fontVariant: ['tabular-nums'] }}>
                    {c.relation}, {formatPhone(c.phone)}
                  </Text>
                </View>
              </Row>
              <Row gap="sm">
                <Button title="Call" icon="Phone" variant="secondary" onPress={() => call(c)} style={{ flex: 1 }} />
                <Button title="Remove" icon="Trash" variant="danger" onPress={() => setRemoving(c)} style={{ flex: 1 }} />
              </Row>
            </View>
          ))}
          {full ? <Notice tone="info" text={`You can save up to ${MAX_CONTACTS} contacts. Remove one to add another.`} /> : null}
        </View>
      )}

      <Sheet visible={adding} onClose={() => setAdding(false)} title="Add an emergency contact" footer={<Button title="Save contact" onPress={add} />}>
        <View style={{ gap: spacing.base }}>
          <Input
            label="Their name"
            value={name}
            onChangeText={(t) => {
              setName(t);
              if (errors.name) setErrors((e) => ({ ...e, name: undefined }));
            }}
            autoCapitalize="words"
            error={errors.name}
          />
          <Input label="Relation (optional)" value={relation} onChangeText={setRelation} autoCapitalize="words" placeholder="Brother, wife, friend" />
          <Input
            label="Their mobile number"
            prefix="+91"
            value={phone}
            onChangeText={(t) => {
              setPhone(t.replace(/\D/g, '').slice(0, 10));
              if (errors.phone) setErrors((e) => ({ ...e, phone: undefined }));
            }}
            keyboardType="number-pad"
            maxLength={10}
            error={errors.phone}
          />
        </View>
      </Sheet>

      <ConfirmSheet
        visible={!!removing}
        onClose={() => setRemoving(undefined)}
        title={`Remove ${removing?.name ?? 'this contact'}?`}
        body="They will no longer appear on the Emergency button and support will not call them."
        confirmLabel="Remove contact"
        cancelLabel="Keep contact"
        danger
        onConfirm={() => {
          if (!removing) return;
          removeContact(removing.id);
          toast(`${removing.name} removed.`);
        }}
      />
    </Screen>
  );
}
