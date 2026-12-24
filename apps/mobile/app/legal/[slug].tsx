import React, { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { BLOG_POSTS, LEGAL_DOCS, isSafeUrl } from '@freshlyhub/shared';
import type { LegalDocSlug } from '@freshlyhub/shared';
import {
  EmptyStateView,
  FhIcon,
  UiStateOverlayBanner,
} from '@/components';
import { useFreshly, useSafeHaptics, nativeFonts } from '@/hooks';

type TabKey = 'terms' | 'privacy' | 'refund' | 'return' | 'cancellation' | 'about' | 'blog';

const TABS: Array<{ key: TabKey; label: string; docSlug?: LegalDocSlug }> = [
  { key: 'terms', label: 'Terms', docSlug: 'terms-of-service' },
  { key: 'privacy', label: 'Privacy', docSlug: 'privacy-policy' },
  { key: 'refund', label: 'Refund', docSlug: 'refund-policy' },
  { key: 'return', label: 'Return', docSlug: 'return-policy' },
  { key: 'cancellation', label: 'Cancellation', docSlug: 'cancellation-policy' },
  { key: 'about', label: 'About', docSlug: 'about-freshlyhub' },
  { key: 'blog', label: 'Blog' },
];

function normalizeTab(raw?: string): TabKey {
  const val = (raw ?? 'terms').toLowerCase();
  if (val === 'blog' || val === 'journal') return 'blog';
  const match = TABS.find((t) => t.key === val || t.docSlug === val);
  return match?.key ?? 'terms';
}

export default function LegalAndBlogScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ slug?: string }>();
  const { state, colors, radii } = useFreshly();
  const { triggerLight } = useSafeHaptics();

  const [activeTab, setActiveTab] = useState<TabKey>(() => normalizeTab(params.slug));
  const [expandedPostId, setExpandedPostId] = useState<string | null>(BLOG_POSTS[0]?.id ?? null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const activeDoc = useMemo(() => {
    const def = TABS.find((t) => t.key === activeTab);
    if (!def?.docSlug) return null;
    return LEGAL_DOCS.find((d) => d.slug === def.docSlug) ?? null;
  }, [activeTab]);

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
          <Text style={[styles.headerTitle, { color: colors.ink }]}>
            {activeTab === 'blog' ? 'Kitchen Journal' : activeDoc?.title ?? 'Legal Docs'}
          </Text>
          <Text style={[styles.headerSub, { color: colors.inkMuted }]}>
            {activeTab === 'blog'
              ? 'Origin stories, recipes & freshness notes'
              : `Effective ${activeDoc?.effectiveDate ?? 'December 24, 2026'}`}
          </Text>
        </View>
      </View>

      {/* Tab Switcher */}
      <View style={[styles.tabBar, { borderBottomColor: colors.border, backgroundColor: colors.surface }]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabScroll}
        >
          {TABS.map((t) => {
            const active = activeTab === t.key;
            return (
              <Pressable
                key={t.key}
                onPress={() => {
                  triggerLight();
                  setActiveTab(t.key);
                }}
                style={[
                  styles.tabChip,
                  {
                    backgroundColor: active ? colors.forest : colors.surfaceRaised,
                    borderColor: active ? colors.forest : colors.border,
                    borderRadius: radii.pill,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.tabLabel,
                    { color: active ? colors.inkOnDark : colors.inkSecondary },
                  ]}
                >
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <UiStateOverlayBanner />

        {activeTab === 'blog' ? (
          <View style={styles.blogList}>
            {BLOG_POSTS.map((post) => {
              const expanded = expandedPostId === post.id;
              const showPhoto =
                !state.liteMode && !failedImages[post.id] && isSafeUrl(post.imageUrl);
              return (
                <View
                  key={post.id}
                  style={[
                    styles.blogCard,
                    { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
                  ]}
                >
                  <Pressable
                    onPress={() => {
                      triggerLight();
                      setExpandedPostId(expanded ? null : post.id);
                    }}
                  >
                    <View style={[styles.blogMedia, { backgroundColor: post.fallbackColor }]}>
                      {showPhoto ? (
                        <Image
                          source={{ uri: post.imageUrl }}
                          style={styles.blogImg}
                          resizeMode="cover"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [post.id]: true }))
                          }
                        />
                      ) : (
                        <View style={styles.blogFallback}>
                          <FhIcon name="leaf" size={26} color="#141A16" />
                          <Text style={styles.blogFallbackText}>{post.category}</Text>
                        </View>
                      )}
                      <View
                        style={[
                          styles.catPill,
                          { backgroundColor: colors.forest, borderRadius: radii.xs },
                        ]}
                      >
                        <Text style={[styles.catPillText, { color: colors.inkOnDark }]}>
                          {post.category.toUpperCase()}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.blogBody}>
                      <Text style={[styles.blogMeta, { color: colors.inkMuted }]}>
                        {post.author} | {post.publishedAt} | {post.readMinutes} min read
                      </Text>
                      <Text style={[styles.blogTitle, { color: colors.ink }]}>{post.title}</Text>
                      <Text style={[styles.blogExcerpt, { color: colors.inkSecondary }]}>
                        {post.excerpt}
                      </Text>
                      <View style={styles.readToggle}>
                        <Text style={[styles.readToggleText, { color: colors.forest }]}>
                          {expanded ? 'Hide Article' : 'Read Story'}
                        </Text>
                        <FhIcon
                          name={expanded ? 'chevron-up' : 'chevron-down'}
                          size={15}
                          color={colors.forest}
                        />
                      </View>
                    </View>
                  </Pressable>

                  {expanded && (
                    <View style={[styles.articleWrap, { borderTopColor: colors.border }]}>
                      {post.bodyParagraphs.map((para, idx) => (
                        <Text
                          key={`${post.id}-p-${idx}`}
                          style={[styles.articlePara, { color: colors.ink }]}
                        >
                          {para}
                        </Text>
                      ))}
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        ) : activeDoc ? (
          <View style={styles.docWrap}>
            <View
              style={[
                styles.summaryCard,
                { backgroundColor: colors.forestSoft, borderColor: colors.forestBorder, borderRadius: radii.lg },
              ]}
            >
              <View style={styles.summaryHead}>
                <FhIcon name="doc-legal" size={18} color={colors.forest} />
                <Text style={[styles.summaryBadge, { color: colors.forest }]}>
                  EFFECTIVE {activeDoc.effectiveDate.toUpperCase()}
                </Text>
              </View>
              <Text style={[styles.summaryText, { color: colors.ink }]}>{activeDoc.summary}</Text>
            </View>

            <View
              style={[
                styles.docCard,
                { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
              ]}
            >
              {activeDoc.sections.map((section, idx) => (
                <View
                  key={section.heading}
                  style={[
                    styles.sectionBlock,
                    {
                      borderBottomColor: colors.border,
                      borderBottomWidth: idx < activeDoc.sections.length - 1 ? 1 : 0,
                    },
                  ]}
                >
                  <Text style={[styles.secHeading, { color: colors.forest }]}>
                    {section.heading}
                  </Text>
                  {section.body.map((line, lineIdx) => (
                    <Text key={lineIdx} style={[styles.secPara, { color: colors.inkSecondary }]}>
                      {line}
                    </Text>
                  ))}
                </View>
              ))}
            </View>
          </View>
        ) : (
          <EmptyStateView
            icon="doc-legal"
            title="Document not found"
            message="Choose a policy document or journal tab above."
            actionLabel="Open Terms"
            onAction={() => setActiveTab('terms')}
          />
        )}
      </ScrollView>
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
  tabBar: {
    borderBottomWidth: 1,
  },
  tabScroll: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  tabChip: {
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  tabLabel: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 12.5,
    fontWeight: '700',
  },
  scroll: {
    padding: 16,
    paddingBottom: 38,
    gap: 14,
  },
  docWrap: {
    gap: 12,
  },
  summaryCard: {
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  summaryHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  summaryBadge: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  summaryText: {
    fontFamily: nativeFonts.body,
    fontSize: 13.5,
    lineHeight: 20,
    fontWeight: '600',
  },
  docCard: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  sectionBlock: {
    padding: 16,
    gap: 8,
  },
  secHeading: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 15,
    fontWeight: '800',
  },
  secPara: {
    fontFamily: nativeFonts.body,
    fontSize: 13.5,
    lineHeight: 21,
  },
  blogList: {
    gap: 14,
  },
  blogCard: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  blogMedia: {
    height: 152,
    position: 'relative',
  },
  blogImg: {
    width: '100%',
    height: '100%',
  },
  blogFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  blogFallbackText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13,
    fontWeight: '700',
    color: '#141A16',
  },
  catPill: {
    position: 'absolute',
    top: 10,
    left: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  catPillText: {
    fontFamily: nativeFonts.mono,
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  blogBody: {
    padding: 14,
    gap: 6,
  },
  blogMeta: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
  },
  blogTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 16.5,
    fontWeight: '800',
    lineHeight: 22,
  },
  blogExcerpt: {
    fontFamily: nativeFonts.body,
    fontSize: 13,
    lineHeight: 19,
  },
  readToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  readToggleText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13,
    fontWeight: '800',
  },
  articleWrap: {
    borderTopWidth: 1,
    padding: 14,
    gap: 10,
  },
  articlePara: {
    fontFamily: nativeFonts.body,
    fontSize: 13.5,
    lineHeight: 21,
  },
});
