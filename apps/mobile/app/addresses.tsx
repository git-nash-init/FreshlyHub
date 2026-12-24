import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  checkPincodeServiceability,
  validatePhone,
  validatePincode,
} from '@freshlyhub/shared';
import type { Address, AddressLabel } from '@freshlyhub/shared';
import {
  FhButton,
  FhIcon,
  InlineFieldError,
  UiStateOverlayBanner,
} from '@/components';
import { nativeFonts, useFreshly, useSafeHaptics } from '@/hooks';

const LABEL_OPTIONS: Array<{ id: AddressLabel; title: string }> = [
  { id: 'home', title: 'Home' },
  { id: 'office', title: 'Office' },
  { id: 'others', title: 'Others' },
];

export default function AddressesScreen() {
  const router = useRouter();
  const { state, store, colors, radii } = useFreshly();
  const { triggerLight, triggerSuccess } = useSafeHaptics();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Address | null>(null);

  const [label, setLabel] = useState<AddressLabel>('home');
  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('Guwahati');
  const [pincode, setPincode] = useState('');

  const [phoneErr, setPhoneErr] = useState<string | null>(null);
  const [pinErr, setPinErr] = useState<string | null>(null);
  const [lineErr, setLineErr] = useState<string | null>(null);

  const openNewForm = () => {
    triggerLight();
    setEditingId(null);
    setLabel('home');
    setRecipientName(state.user.name);
    setPhone(state.user.phone);
    setLine1('');
    setLine2('');
    setLandmark('');
    setCity('Guwahati');
    setPincode(state.activePincode);
    setPhoneErr(null);
    setPinErr(null);
    setLineErr(null);
    setModalOpen(true);
  };

  const openEditForm = (addr: Address) => {
    triggerLight();
    setEditingId(addr.id);
    setLabel(addr.label);
    setRecipientName(addr.recipientName);
    setPhone(addr.phone);
    setLine1(addr.line1);
    setLine2(addr.line2 ?? '');
    setLandmark(addr.landmark ?? '');
    setCity(addr.city);
    setPincode(addr.pincode);
    setPhoneErr(null);
    setPinErr(null);
    setLineErr(null);
    setModalOpen(true);
  };

  const handleSave = () => {
    const pCheck = validatePhone(phone);
    const pinCheck = validatePincode(pincode);
    const hasLine = line1.trim().length >= 5;

    setPhoneErr(pCheck.valid ? null : pCheck.error ?? 'Invalid mobile number.');
    setPinErr(pinCheck.valid ? null : pinCheck.error ?? 'Invalid pincode.');
    setLineErr(hasLine ? null : 'Enter street or flat details (at least 5 characters).');

    if (!pCheck.valid || !pinCheck.valid || !hasLine) return;

    const serviceCheck = checkPincodeServiceability(pincode);
    const payload = {
      label,
      recipientName: recipientName.trim() || state.user.name,
      phone: phone.replace(/\D/g, '').slice(-10),
      line1: line1.trim(),
      line2: line2.trim() || undefined,
      landmark: landmark.trim() || undefined,
      city: city.trim() || serviceCheck.city || 'Guwahati',
      state: 'Assam',
      pincode: pincode.replace(/\D/g, ''),
      lat: 26.1867,
      lng: 91.7568,
      isDefaultShipping: true,
      isDefaultBilling: false,
    };

    // Add first, then delete previous entry when editing so store never drops below 1 address
    store.addAddress(payload);
    if (editingId) {
      store.deleteAddress(editingId);
    }
    triggerSuccess();
    setModalOpen(false);
  };

  const requestDelete = (addr: Address) => {
    triggerLight();
    if (state.addresses.length <= 1) {
      if (Platform.OS === 'web') {
        setDeleteTarget(addr);
      } else {
        Alert.alert('Cannot delete', 'Keep at least one delivery address saved in your book.');
      }
      return;
    }
    setDeleteTarget(addr);
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: colors.canvas }]}>
      <View
        style={[
          styles.header,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          style={[
            styles.backBtn,
            { backgroundColor: colors.surfaceRaised, borderColor: colors.border },
          ]}
        >
          <FhIcon name="chevron-left" size={20} color={colors.ink} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[styles.headerTitle, { color: colors.ink }]}>Address Book</Text>
          <Text style={[styles.headerSub, { color: colors.inkMuted }]}>
            {state.addresses.length} saved delivery locations
          </Text>
        </View>
        <FhButton label="Add New" icon="plus" size="sm" variant="primary" onPress={openNewForm} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {state.uiStateOverride !== 'default' && <UiStateOverlayBanner />}

        {state.addresses.map((addr) => {
          const isSelected = state.selectedAddressId === addr.id;
          const pinInfo = checkPincodeServiceability(addr.pincode);
          return (
            <Pressable
              key={addr.id}
              onPress={() => {
                triggerLight();
                store.selectAddress(addr.id);
              }}
              style={[
                styles.addrCard,
                {
                  backgroundColor: isSelected ? colors.forestSoft : colors.surface,
                  borderColor: isSelected ? colors.forest : colors.border,
                  borderRadius: radii.lg,
                },
              ]}
            >
              <View style={styles.addrTop}>
                <View style={styles.labelRow}>
                  <View
                    style={[
                      styles.labelBadge,
                      {
                        backgroundColor: isSelected ? colors.forest : colors.surfaceSunken,
                        borderRadius: radii.xs,
                      },
                    ]}
                  >
                    <FhIcon
                      name={addr.label === 'home' ? 'home' : 'location-pin'}
                      size={12}
                      color={isSelected ? colors.inkOnDark : colors.ink}
                    />
                    <Text
                      style={[
                        styles.labelBadgeText,
                        { color: isSelected ? colors.inkOnDark : colors.ink },
                      ]}
                    >
                      {addr.label.toUpperCase()}
                    </Text>
                  </View>
                  {isSelected && (
                    <Text style={[styles.activeTag, { color: colors.forest }]}>SELECTED</Text>
                  )}
                </View>
                <View style={styles.cardActions}>
                  <Pressable onPress={() => openEditForm(addr)} hitSlop={8}>
                    <FhIcon name="edit" size={16} color={colors.inkSecondary} />
                  </Pressable>
                  <Pressable onPress={() => requestDelete(addr)} hitSlop={8}>
                    <FhIcon name="trash" size={16} color={colors.danger} />
                  </Pressable>
                </View>
              </View>

              <Text style={[styles.recipient, { color: colors.ink }]}>
                {addr.recipientName} | {addr.phone}
              </Text>
              <Text style={[styles.addrLine, { color: colors.inkSecondary }]}>
                {addr.line1}
                {addr.line2 ? `, ${addr.line2}` : ''}
                {addr.landmark ? ` (${addr.landmark})` : ''}
              </Text>
              <View style={styles.addrFoot}>
                <Text style={[styles.pinText, { color: colors.inkMuted }]}>
                  {addr.city}, {addr.state} {addr.pincode}
                </Text>
                <Text
                  style={[
                    styles.etaText,
                    { color: pinInfo.serviceable ? colors.leaf : colors.danger },
                  ]}
                >
                  {pinInfo.serviceable ? `~${pinInfo.etaMins} min hub` : 'Out of zone'}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Add / Edit Modal */}
      <Modal
        visible={modalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setModalOpen(false)}
      >
        <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setModalOpen(false)} />
          <View
            style={[
              styles.sheet,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderTopLeftRadius: radii.xl,
                borderTopRightRadius: radii.xl,
              },
            ]}
          >
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: colors.ink }]}>
                {editingId ? 'Edit Address' : 'Add Delivery Address'}
              </Text>
              <Pressable onPress={() => setModalOpen(false)} hitSlop={8}>
                <FhIcon name="close" size={20} color={colors.inkSecondary} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
              <Text style={[styles.fieldLabel, { color: colors.inkMuted }]}>ADDRESS TAG</Text>
              <View style={styles.tagRow}>
                {LABEL_OPTIONS.map((opt) => {
                  const active = label === opt.id;
                  return (
                    <Pressable
                      key={opt.id}
                      onPress={() => setLabel(opt.id)}
                      style={[
                        styles.tagBtn,
                        {
                          backgroundColor: active ? colors.forest : colors.surfaceRaised,
                          borderColor: active ? colors.forest : colors.border,
                          borderRadius: radii.sm,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.tagText,
                          { color: active ? colors.inkOnDark : colors.ink },
                        ]}
                      >
                        {opt.title}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View>
                <Text style={[styles.fieldLabel, { color: colors.inkMuted }]}>RECIPIENT NAME</Text>
                <TextInput
                  value={recipientName}
                  onChangeText={setRecipientName}
                  placeholder="Full name"
                  placeholderTextColor={colors.inkSubtle}
                  style={[styles.input, { backgroundColor: colors.surfaceRaised, borderColor: colors.borderStrong, color: colors.ink, borderRadius: radii.sm }]}
                />
              </View>

              <View>
                <Text style={[styles.fieldLabel, { color: colors.inkMuted }]}>MOBILE NUMBER</Text>
                <TextInput
                  value={phone}
                  onChangeText={(txt) => {
                    setPhone(txt);
                    if (phoneErr) setPhoneErr(null);
                  }}
                  placeholder="10-digit mobile number"
                  keyboardType="phone-pad"
                  maxLength={13}
                  placeholderTextColor={colors.inkSubtle}
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.surfaceRaised,
                      borderColor: phoneErr ? colors.danger : colors.borderStrong,
                      color: colors.ink,
                      borderRadius: radii.sm,
                      fontFamily: nativeFonts.mono,
                    },
                  ]}
                />
                <InlineFieldError message={phoneErr} />
              </View>

              <View>
                <Text style={[styles.fieldLabel, { color: colors.inkMuted }]}>FLAT / HOUSE / STREET</Text>
                <TextInput
                  value={line1}
                  onChangeText={(txt) => {
                    setLine1(txt);
                    if (lineErr) setLineErr(null);
                  }}
                  placeholder="Flat 3B, Residency Name"
                  placeholderTextColor={colors.inkSubtle}
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.surfaceRaised,
                      borderColor: lineErr ? colors.danger : colors.borderStrong,
                      color: colors.ink,
                      borderRadius: radii.sm,
                    },
                  ]}
                />
                <InlineFieldError message={lineErr} />
              </View>

              <View>
                <Text style={[styles.fieldLabel, { color: colors.inkMuted }]}>AREA / COLONY</Text>
                <TextInput
                  value={line2}
                  onChangeText={setLine2}
                  placeholder="GNB Road, Silpukhuri"
                  placeholderTextColor={colors.inkSubtle}
                  style={[styles.input, { backgroundColor: colors.surfaceRaised, borderColor: colors.borderStrong, color: colors.ink, borderRadius: radii.sm }]}
                />
              </View>

              <View style={styles.rowTwo}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.fieldLabel, { color: colors.inkMuted }]}>CITY</Text>
                  <TextInput
                    value={city}
                    onChangeText={setCity}
                    placeholder="Guwahati"
                    placeholderTextColor={colors.inkSubtle}
                    style={[styles.input, { backgroundColor: colors.surfaceRaised, borderColor: colors.borderStrong, color: colors.ink, borderRadius: radii.sm }]}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.fieldLabel, { color: colors.inkMuted }]}>PINCODE</Text>
                  <TextInput
                    value={pincode}
                    onChangeText={(txt) => {
                      setPincode(txt.replace(/\D/g, '').slice(0, 6));
                      if (pinErr) setPinErr(null);
                    }}
                    placeholder="781003"
                    keyboardType="number-pad"
                    maxLength={6}
                    placeholderTextColor={colors.inkSubtle}
                    style={[
                      styles.input,
                      {
                        backgroundColor: colors.surfaceRaised,
                        borderColor: pinErr ? colors.danger : colors.borderStrong,
                        color: colors.ink,
                        borderRadius: radii.sm,
                        fontFamily: nativeFonts.mono,
                      },
                    ]}
                  />
                </View>
              </View>
              <InlineFieldError message={pinErr} />

              <View>
                <Text style={[styles.fieldLabel, { color: colors.inkMuted }]}>LANDMARK (OPTIONAL)</Text>
                <TextInput
                  value={landmark}
                  onChangeText={setLandmark}
                  placeholder="Opposite park gate"
                  placeholderTextColor={colors.inkSubtle}
                  style={[styles.input, { backgroundColor: colors.surfaceRaised, borderColor: colors.borderStrong, color: colors.ink, borderRadius: radii.sm }]}
                />
              </View>

              <View style={{ marginTop: 6 }}>
                <FhButton
                  label={editingId ? 'Save Changes' : 'Save Address'}
                  variant="primary"
                  fullWidth
                  onPress={handleSave}
                />
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={Boolean(deleteTarget)}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteTarget(null)}
      >
        <View style={[styles.confirmBackdrop, { backgroundColor: colors.overlay }]}>
          <View
            style={[
              styles.confirmCard,
              { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.xl },
            ]}
          >
            <FhIcon name="trash" size={26} color={colors.danger} />
            <Text style={[styles.sheetTitle, { color: colors.ink }]}>
              {state.addresses.length <= 1 ? 'Keep one address' : 'Remove address?'}
            </Text>
            <Text style={[styles.confirmText, { color: colors.inkMuted }]}>
              {state.addresses.length <= 1
                ? 'You need at least one saved delivery address in your book.'
                : `Delete "${deleteTarget?.line1}" from your saved addresses?`}
            </Text>
            <View style={styles.confirmBtns}>
              <FhButton
                label="Cancel"
                variant="secondary"
                size="sm"
                onPress={() => setDeleteTarget(null)}
              />
              {state.addresses.length > 1 && (
                <FhButton
                  label="Delete"
                  variant="danger"
                  size="sm"
                  onPress={() => {
                    if (deleteTarget) {
                      store.deleteAddress(deleteTarget.id);
                    }
                    setDeleteTarget(null);
                  }}
                />
              )}
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 17,
    fontWeight: '800',
  },
  headerSub: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
  },
  scrollContent: {
    padding: 14,
    paddingBottom: 40,
    gap: 12,
  },
  addrCard: {
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  addrTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  labelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  labelBadgeText: {
    fontFamily: nativeFonts.mono,
    fontSize: 10,
    fontWeight: '800',
  },
  activeTag: {
    fontFamily: nativeFonts.mono,
    fontSize: 10,
    fontWeight: '800',
  },
  cardActions: {
    flexDirection: 'row',
    gap: 14,
  },
  recipient: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13.5,
    fontWeight: '700',
  },
  addrLine: {
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
    lineHeight: 18,
  },
  addrFoot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  pinText: {
    fontFamily: nativeFonts.mono,
    fontSize: 11,
  },
  etaText: {
    fontFamily: nativeFonts.mono,
    fontSize: 11,
    fontWeight: '700',
  },
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '88%',
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 30,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sheetTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 17,
    fontWeight: '800',
  },
  fieldLabel: {
    fontFamily: nativeFonts.mono,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  tagRow: {
    flexDirection: 'row',
    gap: 8,
  },
  tagBtn: {
    flex: 1,
    borderWidth: 1,
    paddingVertical: 9,
    alignItems: 'center',
  },
  tagText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13,
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    height: 43,
    paddingHorizontal: 12,
    fontFamily: nativeFonts.body,
    fontSize: 13.5,
  },
  rowTwo: {
    flexDirection: 'row',
    gap: 10,
  },
  confirmBackdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  confirmCard: {
    width: '100%',
    maxWidth: 360,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
    gap: 10,
  },
  confirmText: {
    fontFamily: nativeFonts.body,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  confirmBtns: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
});
