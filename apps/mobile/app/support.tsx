import React, { useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  FAQ_ITEMS,
  sanitizeText,
  validateEmail,
  validateUploadFiles,
} from '@freshlyhub/shared';
import type { TicketPriority } from '@freshlyhub/shared';
import {
  EmptyStateView,
  FhButton,
  FhIcon,
  InlineFieldError,
  SuccessStateCard,
  UiStateOverlayBanner,
} from '@/components';
import { useFreshly, useSafeHaptics, nativeFonts } from '@/hooks';

type SupportTab = 'tickets' | 'faq' | 'contact';
type TicketCategory = 'delivery' | 'quality' | 'payment' | 'refund' | 'account' | 'other';

const CATEGORIES: TicketCategory[] = ['delivery', 'quality', 'payment', 'refund', 'account', 'other'];
const PRIORITIES: TicketPriority[] = ['low', 'medium', 'high'];

interface ExtraReply {
  id: string;
  sender: 'user' | 'support';
  message: string;
  createdAt: string;
}

export default function SupportScreen() {
  const router = useRouter();
  const { state, store, colors, radii } = useFreshly();
  const { triggerLight, triggerSuccess } = useSafeHaptics();

  const [tab, setTab] = useState<SupportTab>('tickets');
  const [expandedTicketId, setExpandedTicketId] = useState<string | null>(
    state.supportTickets[0]?.id ?? null
  );
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [extraReplies, setExtraReplies] = useState<Record<string, ExtraReply[]>>({});
  const [closedIds, setClosedIds] = useState<Record<string, boolean>>({});

  // New Ticket Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<TicketCategory>('delivery');
  const [priority, setPriority] = useState<TicketPriority>('medium');
  const [description, setDescription] = useState('');
  const [ticketAttachment, setTicketAttachment] = useState<string | null>(null);
  const [ticketErrors, setTicketErrors] = useState<{
    subject?: string;
    description?: string;
    attachment?: string;
  }>({});

  // FAQ state
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  // Contact Us state
  const [contactName, setContactName] = useState(state.user.name);
  const [contactEmail, setContactEmail] = useState(state.user.email);
  const [contactMsg, setContactMsg] = useState('');
  const [contactErrors, setContactErrors] = useState<{
    name?: string;
    email?: string;
    message?: string;
  }>({});
  const [contactRef, setContactRef] = useState<string | null>(null);

  const handleAttachPhoto = async () => {
    triggerLight();
    setTicketErrors((prev) => ({ ...prev, attachment: undefined }));

    if (Platform.OS !== 'web') {
      try {
        const ImagePicker = require('expo-image-picker') as typeof import('expo-image-picker');
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          setTicketErrors((prev) => ({
            ...prev,
            attachment: 'Media permission denied. You can still submit the ticket without a photo.',
          }));
          return;
        }
        const picked = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          quality: 0.7,
        });
        if (picked.canceled || !picked.assets[0]) return;
        const asset = picked.assets[0];
        const fileName = asset.fileName ?? 'issue-evidence.jpg';
        const mime = asset.mimeType ?? 'image/jpeg';
        const size = asset.fileSize ?? 380000;
        const check = validateUploadFiles([{ name: fileName, size, type: mime }]);
        if (!check.valid) {
          setTicketErrors((prev) => ({ ...prev, attachment: check.error }));
          return;
        }
        setTicketAttachment(fileName);
        return;
      } catch {
        // Fallback sample validation below
      }
    }

    const sample = { name: 'quality-check.png', size: 312000, type: 'image/png' };
    const check = validateUploadFiles([sample]);
    if (check.valid) {
      setTicketAttachment(sample.name);
    } else {
      setTicketErrors((prev) => ({ ...prev, attachment: check.error }));
    }
  };

  const handleCreateTicket = () => {
    const cleanSub = sanitizeText(subject, 120);
    const cleanDesc = sanitizeText(description, 600);
    const nextErr: typeof ticketErrors = {};
    if (cleanSub.length < 4) nextErr.subject = 'Enter a short subject (at least 4 characters).';
    if (cleanDesc.length < 12) {
      nextErr.description = 'Describe your issue in at least 12 characters so we can help quickly.';
    }
    if (Object.keys(nextErr).length > 0) {
      setTicketErrors(nextErr);
      return;
    }

    store.createSupportTicket({
      subject: cleanSub,
      category,
      priority,
      description: ticketAttachment
        ? `${cleanDesc} [Attached: ${sanitizeText(ticketAttachment, 60)}]`
        : cleanDesc,
    });
    triggerSuccess();
    setSubject('');
    setDescription('');
    setTicketAttachment(null);
    setTicketErrors({});
    setModalOpen(false);
  };

  const handleReplyTicket = (ticketId: string) => {
    const text = sanitizeText(replyDrafts[ticketId] ?? '', 400);
    if (!text) return;
    triggerSuccess();
    const reply: ExtraReply = {
      id: `local-${Date.now()}`,
      sender: 'user',
      message: text,
      createdAt: 'Just now',
    };
    setExtraReplies((prev) => ({
      ...prev,
      [ticketId]: [...(prev[ticketId] ?? []), reply],
    }));
    setReplyDrafts((prev) => ({ ...prev, [ticketId]: '' }));
  };

  const handleCloseTicket = (ticketId: string) => {
    triggerLight();
    setClosedIds((prev) => ({ ...prev, [ticketId]: true }));
  };

  const handleSubmitContact = () => {
    const errs: typeof contactErrors = {};
    const cleanName = sanitizeText(contactName, 80);
    const emailRes = validateEmail(contactEmail);
    const cleanMsg = sanitizeText(contactMsg, 600);
    if (cleanName.length < 2) errs.name = 'Enter your full name.';
    if (!emailRes.valid) errs.email = emailRes.error;
    if (cleanMsg.length < 10) errs.message = 'Share at least 10 characters so our desk can respond.';
    if (Object.keys(errs).length > 0) {
      setContactErrors(errs);
      return;
    }
    triggerSuccess();
    setContactErrors({});
    setContactMsg('');
    setContactRef(`CSK-${Date.now().toString(36).toUpperCase().slice(-6)}`);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.canvas }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.sm }]}
        >
          <FhIcon name="chevron-left" size={20} color={colors.ink} />
        </Pressable>
        <View style={styles.flexOne}>
          <Text style={[styles.headerTitle, { color: colors.ink }]}>Support Center</Text>
          <Text style={[styles.headerSub, { color: colors.inkMuted }]}>
            Avg reply time 18 mins (6 AM to 11:30 PM)
          </Text>
        </View>
        {tab === 'tickets' && (
          <FhButton
            label="New"
            size="sm"
            variant="primary"
            icon="plus"
            onPress={() => {
              setTicketErrors({});
              setModalOpen(true);
            }}
          />
        )}
      </View>

      {/* Tab Switcher */}
      <View style={[styles.tabsWrap, { borderBottomColor: colors.border }]}>
        {(['tickets', 'faq', 'contact'] as SupportTab[]).map((key) => {
          const active = tab === key;
          const label = key === 'tickets' ? 'Tickets' : key === 'faq' ? 'FAQ' : 'Contact Us';
          return (
            <Pressable
              key={key}
              onPress={() => {
                triggerLight();
                setTab(key);
              }}
              style={[
                styles.tabBtn,
                {
                  borderBottomColor: active ? colors.forest : 'transparent',
                  borderBottomWidth: 2.5,
                },
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: active ? colors.forest : colors.inkMuted },
                ]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <UiStateOverlayBanner />

        {tab === 'tickets' && (
          <>
            {state.supportTickets.length === 0 ? (
              <EmptyStateView
                icon="ticket"
                title="No support tickets"
                message="Need help with a late drop, refund, or quality check? Open a ticket anytime."
                actionLabel="Open New Ticket"
                onAction={() => setModalOpen(true)}
              />
            ) : (
              <View style={{ gap: 10 }}>
                {state.supportTickets.map((ticket) => {
                  const isClosed = Boolean(closedIds[ticket.id]) || ticket.status === 'closed';
                  const statusLabel = isClosed
                    ? 'Closed'
                    : ticket.status === 'resolved'
                      ? 'Resolved'
                      : ticket.status === 'in_progress'
                        ? 'In Progress'
                        : 'Open';
                  const statusBg =
                    isClosed
                      ? colors.surfaceSunken
                      : ticket.status === 'resolved'
                        ? colors.successBg
                        : ticket.status === 'in_progress'
                          ? colors.infoBg
                          : colors.warningBg;
                  const statusFg =
                    isClosed
                      ? colors.inkMuted
                      : ticket.status === 'resolved'
                        ? colors.success
                        : ticket.status === 'in_progress'
                          ? colors.info
                          : colors.warning;
                  const expanded = expandedTicketId === ticket.id;
                  const allReplies = [...ticket.replies, ...(extraReplies[ticket.id] ?? [])];

                  return (
                    <View
                      key={ticket.id}
                      style={[
                        styles.card,
                        { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
                      ]}
                    >
                      <Pressable
                        onPress={() => {
                          triggerLight();
                          setExpandedTicketId(expanded ? null : ticket.id);
                        }}
                        style={styles.ticketHead}
                      >
                        <View style={styles.flexOne}>
                          <View style={styles.ticketMetaRow}>
                            <Text style={[styles.ticketNum, { color: colors.inkMuted }]}>
                              {ticket.ticketNumber}
                            </Text>
                            <View style={[styles.pillBadge, { backgroundColor: statusBg, borderRadius: radii.pill }]}>
                              <Text style={[styles.pillBadgeText, { color: statusFg }]}>
                                {statusLabel}
                              </Text>
                            </View>
                            <Text style={[styles.catTag, { color: colors.inkSubtle }]}>
                              {ticket.category.toUpperCase()} | {ticket.priority.toUpperCase()}
                            </Text>
                          </View>
                          <Text style={[styles.ticketSubject, { color: colors.ink }]}>
                            {ticket.subject}
                          </Text>
                        </View>
                        <FhIcon
                          name={expanded ? 'chevron-up' : 'chevron-down'}
                          size={18}
                          color={colors.inkSubtle}
                        />
                      </Pressable>

                      {expanded && (
                        <View style={[styles.ticketBody, { borderTopColor: colors.border }]}>
                          <Text style={[styles.ticketDesc, { color: colors.inkSecondary }]}>
                            {ticket.description}
                          </Text>

                          {allReplies.length > 0 && (
                            <View style={styles.replyList}>
                              {allReplies.map((r) => {
                                const isUser = r.sender === 'user';
                                return (
                                  <View
                                    key={r.id}
                                    style={[
                                      styles.replyBox,
                                      {
                                        backgroundColor: isUser
                                          ? colors.forestSoft
                                          : colors.surfaceRaised,
                                        borderColor: isUser ? colors.forestBorder : colors.border,
                                        borderRadius: radii.sm,
                                      },
                                    ]}
                                  >
                                    <Text
                                      style={[
                                        styles.replySender,
                                        { color: isUser ? colors.forest : colors.inkSecondary },
                                      ]}
                                    >
                                      {isUser ? 'YOU' : 'FRESHLYHUB DESK'}
                                    </Text>
                                    <Text style={[styles.replyText, { color: colors.ink }]}>
                                      {r.message}
                                    </Text>
                                  </View>
                                );
                              })}
                            </View>
                          )}

                          {!isClosed && (
                            <View style={styles.replyComposer}>
                              <TextInput
                                value={replyDrafts[ticket.id] ?? ''}
                                onChangeText={(val) =>
                                  setReplyDrafts((prev) => ({ ...prev, [ticket.id]: val }))
                                }
                                placeholder="Add a follow-up reply..."
                                placeholderTextColor={colors.inkSubtle}
                                style={[
                                  styles.replyInput,
                                  {
                                    backgroundColor: colors.surfaceRaised,
                                    borderColor: colors.borderStrong,
                                    color: colors.ink,
                                    borderRadius: radii.sm,
                                  },
                                ]}
                              />
                              <View style={styles.ticketActions}>
                                <FhButton
                                  label="Send Reply"
                                  size="sm"
                                  variant="primary"
                                  onPress={() => handleReplyTicket(ticket.id)}
                                />
                                <FhButton
                                  label="Close Ticket"
                                  size="sm"
                                  variant="ghost"
                                  onPress={() => handleCloseTicket(ticket.id)}
                                  textStyle={{ color: colors.inkMuted }}
                                />
                              </View>
                            </View>
                          )}
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            )}
          </>
        )}

        {tab === 'faq' && (
          <View style={[styles.faqCard, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg }]}>
            {FAQ_ITEMS.map((faq, idx) => {
              const isOpen = openFaqId === faq.id;
              return (
                <Pressable
                  key={faq.id}
                  onPress={() => {
                    triggerLight();
                    setOpenFaqId(isOpen ? null : faq.id);
                  }}
                  style={[
                    styles.faqRow,
                    {
                      borderBottomColor: colors.border,
                      borderBottomWidth: idx < FAQ_ITEMS.length - 1 ? 1 : 0,
                    },
                  ]}
                >
                  <View style={styles.faqHead}>
                    <View style={styles.flexOne}>
                      <Text style={[styles.faqCat, { color: colors.leaf }]}>
                        {faq.category.toUpperCase()}
                      </Text>
                      <Text style={[styles.faqQ, { color: colors.ink }]}>{faq.question}</Text>
                    </View>
                    <FhIcon
                      name={isOpen ? 'chevron-up' : 'chevron-down'}
                      size={18}
                      color={colors.inkSubtle}
                    />
                  </View>
                  {isOpen && (
                    <Text style={[styles.faqA, { color: colors.inkSecondary }]}>{faq.answer}</Text>
                  )}
                </Pressable>
              );
            })}
          </View>
        )}

        {tab === 'contact' && (
          <View style={{ gap: 12 }}>
            {contactRef && (
              <SuccessStateCard
                title="Message received by our desk"
                message="Our Guwahati customer care team will reply to your email within 2 business hours."
                referenceId={contactRef}
                actionLabel="Send Another"
                onAction={() => setContactRef(null)}
              />
            )}

            <View
              style={[
                styles.contactCard,
                { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
              ]}
            >
              <Text style={[styles.cardTitle, { color: colors.ink }]}>Direct Hub Desk</Text>
              <Text style={[styles.cardSub, { color: colors.inkMuted }]}>
                Phone: +91 361 254 0100 | Email: care@freshlyhub.example
              </Text>

              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.inkSecondary }]}>FULL NAME</Text>
                <TextInput
                  value={contactName}
                  onChangeText={(t) => {
                    setContactName(t);
                    setContactErrors((p) => ({ ...p, name: undefined }));
                  }}
                  placeholder="Your name"
                  placeholderTextColor={colors.inkSubtle}
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.surfaceRaised,
                      borderColor: contactErrors.name ? colors.danger : colors.borderStrong,
                      color: colors.ink,
                      borderRadius: radii.md,
                    },
                  ]}
                />
                <InlineFieldError message={contactErrors.name} />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.inkSecondary }]}>EMAIL</Text>
                <TextInput
                  value={contactEmail}
                  onChangeText={(t) => {
                    setContactEmail(t);
                    setContactErrors((p) => ({ ...p, email: undefined }));
                  }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholder="name@example.com"
                  placeholderTextColor={colors.inkSubtle}
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.surfaceRaised,
                      borderColor: contactErrors.email ? colors.danger : colors.borderStrong,
                      color: colors.ink,
                      borderRadius: radii.md,
                    },
                  ]}
                />
                <InlineFieldError message={contactErrors.email} />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.inkSecondary }]}>MESSAGE</Text>
                <TextInput
                  value={contactMsg}
                  onChangeText={(t) => {
                    setContactMsg(t);
                    setContactErrors((p) => ({ ...p, message: undefined }));
                  }}
                  multiline
                  numberOfLines={4}
                  placeholder="How can our hub team help today?"
                  placeholderTextColor={colors.inkSubtle}
                  style={[
                    styles.textArea,
                    {
                      backgroundColor: colors.surfaceRaised,
                      borderColor: contactErrors.message ? colors.danger : colors.borderStrong,
                      color: colors.ink,
                      borderRadius: radii.md,
                    },
                  ]}
                />
                <InlineFieldError message={contactErrors.message} />
              </View>

              <FhButton
                label="Send Message"
                variant="primary"
                size="lg"
                onPress={handleSubmitContact}
                fullWidth
              />
            </View>
          </View>
        )}
      </ScrollView>

      {/* New Ticket Modal */}
      <Modal
        visible={modalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setModalOpen(false)}
      >
        <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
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
            <View style={styles.sheetHead}>
              <Text style={[styles.sheetTitle, { color: colors.ink }]}>New Support Ticket</Text>
              <Pressable onPress={() => setModalOpen(false)} hitSlop={10}>
                <FhIcon name="close" size={20} color={colors.inkSecondary} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.inkSecondary }]}>SUBJECT</Text>
                <TextInput
                  value={subject}
                  onChangeText={(t) => {
                    setSubject(t);
                    setTicketErrors((p) => ({ ...p, subject: undefined }));
                  }}
                  placeholder="Short summary of your issue"
                  placeholderTextColor={colors.inkSubtle}
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.surfaceRaised,
                      borderColor: ticketErrors.subject ? colors.danger : colors.borderStrong,
                      color: colors.ink,
                      borderRadius: radii.md,
                    },
                  ]}
                />
                <InlineFieldError message={ticketErrors.subject} />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.inkSecondary }]}>CATEGORY</Text>
                <View style={styles.chipWrap}>
                  {CATEGORIES.map((cat) => {
                    const active = category === cat;
                    return (
                      <Pressable
                        key={cat}
                        onPress={() => setCategory(cat)}
                        style={[
                          styles.selChip,
                          {
                            backgroundColor: active ? colors.forest : colors.surfaceRaised,
                            borderColor: active ? colors.forest : colors.border,
                            borderRadius: radii.pill,
                          },
                        ]}
                      >
                        <Text style={[styles.selChipText, { color: active ? colors.inkOnDark : colors.ink }]}>
                          {cat.charAt(0).toUpperCase() + cat.slice(1)}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.inkSecondary }]}>PRIORITY</Text>
                <View style={styles.chipWrap}>
                  {PRIORITIES.map((pri) => {
                    const active = priority === pri;
                    return (
                      <Pressable
                        key={pri}
                        onPress={() => setPriority(pri)}
                        style={[
                          styles.selChip,
                          {
                            backgroundColor: active ? colors.vermilion : colors.surfaceRaised,
                            borderColor: active ? colors.vermilion : colors.border,
                            borderRadius: radii.pill,
                          },
                        ]}
                      >
                        <Text style={[styles.selChipText, { color: active ? colors.inkOnAccent : colors.ink }]}>
                          {pri.toUpperCase()}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.inkSecondary }]}>DESCRIPTION</Text>
                <TextInput
                  value={description}
                  onChangeText={(t) => {
                    setDescription(t);
                    setTicketErrors((p) => ({ ...p, description: undefined }));
                  }}
                  multiline
                  numberOfLines={4}
                  placeholder="Include order number or item details if relevant."
                  placeholderTextColor={colors.inkSubtle}
                  style={[
                    styles.textArea,
                    {
                      backgroundColor: colors.surfaceRaised,
                      borderColor: ticketErrors.description ? colors.danger : colors.borderStrong,
                      color: colors.ink,
                      borderRadius: radii.md,
                    },
                  ]}
                />
                <InlineFieldError message={ticketErrors.description} />
              </View>

              <View style={styles.fieldGroup}>
                <FhButton
                  label={ticketAttachment ? `Attached: ${ticketAttachment}` : 'Attach Photo (JPG/PNG/WebP)'}
                  variant="secondary"
                  size="sm"
                  icon="upload"
                  onPress={handleAttachPhoto}
                  fullWidth
                />
                <InlineFieldError message={ticketErrors.attachment} />
              </View>

              <FhButton
                label="Submit Ticket"
                variant="primary"
                size="lg"
                onPress={handleCreateTicket}
                fullWidth
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flexOne: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 18,
    fontWeight: '800',
  },
  headerSub: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
  },
  tabsWrap: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingHorizontal: 16,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
  },
  tabText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13.5,
    fontWeight: '800',
  },
  scroll: {
    padding: 16,
    paddingBottom: 36,
    gap: 12,
  },
  card: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  ticketHead: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 10,
  },
  ticketMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 4,
  },
  ticketNum: {
    fontFamily: nativeFonts.mono,
    fontSize: 11,
    fontWeight: '700',
  },
  pillBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  pillBadgeText: {
    fontFamily: nativeFonts.mono,
    fontSize: 9.5,
    fontWeight: '800',
  },
  catTag: {
    fontFamily: nativeFonts.mono,
    fontSize: 9.5,
    fontWeight: '600',
  },
  ticketSubject: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 14.5,
    fontWeight: '700',
    lineHeight: 20,
  },
  ticketBody: {
    borderTopWidth: 1,
    padding: 14,
    gap: 10,
  },
  ticketDesc: {
    fontFamily: nativeFonts.body,
    fontSize: 13,
    lineHeight: 19,
  },
  replyList: {
    gap: 8,
  },
  replyBox: {
    borderWidth: 1,
    padding: 10,
    gap: 3,
  },
  replySender: {
    fontFamily: nativeFonts.mono,
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  replyText: {
    fontFamily: nativeFonts.body,
    fontSize: 13,
    lineHeight: 18,
  },
  replyComposer: {
    gap: 8,
    marginTop: 2,
  },
  replyInput: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: nativeFonts.body,
    fontSize: 13,
  },
  ticketActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  faqCard: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  faqRow: {
    padding: 14,
    gap: 8,
  },
  faqHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  faqCat: {
    fontFamily: nativeFonts.mono,
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.7,
    marginBottom: 2,
  },
  faqQ: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 19,
  },
  faqA: {
    fontFamily: nativeFonts.body,
    fontSize: 13,
    lineHeight: 19,
  },
  contactCard: {
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  cardTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 17,
    fontWeight: '800',
  },
  cardSub: {
    fontFamily: nativeFonts.mono,
    fontSize: 11.5,
  },
  fieldGroup: {
    gap: 5,
  },
  fieldLabel: {
    fontFamily: nativeFonts.mono,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  input: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontFamily: nativeFonts.body,
    fontSize: 14,
  },
  textArea: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontFamily: nativeFonts.body,
    fontSize: 14,
    minHeight: 92,
    textAlignVertical: 'top',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '88%',
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 28,
    gap: 12,
  },
  sheetHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 19,
    fontWeight: '800',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  selChip: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  selChipText: {
    fontFamily: nativeFonts.mono,
    fontSize: 11,
    fontWeight: '700',
  },
});
