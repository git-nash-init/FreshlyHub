import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { ALL_UI_STATE_MODES, UI_STATE_MAP } from '@freshlyhub/shared';
import type { Locale, UiStateMode } from '@freshlyhub/shared';
import { useFreshly, useSafeHaptics, nativeFonts } from '../hooks/useFreshly';
import { FhIcon } from './FhIcon';
import {
  EmptyStateView,
  ErrorStateView,
  InlineFieldError,
  LoadingStateView,
  NoResultsView,
  OfflineBanner,
  PermissionDeniedCard,
  SessionExpiredModal,
  SlowNetworkBar,
  SuccessStateCard,
} from './StateViews';

export interface UiStateDrawerProps {
  /** Vertical offset from bottom of parent container */
  bottomOffset?: number;
}

const LOCALE_OPTIONS: Array<{ code: Locale; label: string }> = [
  { code: 'en', label: 'EN' },
  { code: 'hi', label: 'हि' },
  { code: 'bn', label: 'বাং' },
];

/**
 * Subtle floating QA pill opening a native sheet to switch between all 10 mandatory
 * UI states, Lite Mode, Light/Dark theme, Currency, and EN/HI/BN language anywhere.
 */
export const UiStateDrawer: React.FC<UiStateDrawerProps> = ({ bottomOffset = 82 }) => {
  const { state, store, colors, radii } = useFreshly();
  const { triggerLight } = useSafeHaptics();
  const [open, setOpen] = useState(false);

  const activeLabel =
    state.uiStateOverride === 'default'
      ? 'QA States'
      : UI_STATE_MAP[state.uiStateOverride].label;

  const handleSelectMode = (mode: UiStateMode) => {
    triggerLight();
    if (mode === 'session-expired') {
      store.simulateSessionExpire({ route: '/(tabs)' });
    } else {
      store.setUiStateOverride(mode);
    }
    setOpen(false);
  };

  return (
    <>
      <Pressable
        onPress={() => {
          triggerLight();
          setOpen(true);
        }}
        accessibilityRole="button"
        accessibilityLabel="Open UI state inspector"
        style={({ pressed }) => [
          styles.pill,
          {
            bottom: bottomOffset,
            backgroundColor:
              state.uiStateOverride === 'default' ? colors.surface : colors.vermilion,
            borderColor:
              state.uiStateOverride === 'default' ? colors.borderStrong : colors.vermilion,
            borderRadius: radii.pill,
            opacity: pressed ? 0.9 : 0.96,
          },
        ]}
      >
        <FhIcon
          name="filter"
          size={13}
          color={state.uiStateOverride === 'default' ? colors.forest : colors.inkOnAccent}
        />
        <Text
          style={[
            styles.pillText,
            {
              color: state.uiStateOverride === 'default' ? colors.ink : colors.inkOnAccent,
            },
          ]}
        >
          {activeLabel}
        </Text>
      </Pressable>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} />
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
              <View>
                <Text style={[styles.sheetTitle, { color: colors.ink }]}>
                  UI State & Locale Inspector
                </Text>
                <Text style={[styles.sheetSub, { color: colors.inkMuted }]}>
                  Preview all 10 mandatory states, theme, Lite Mode & language
                </Text>
              </View>
              <Pressable onPress={() => setOpen(false)} hitSlop={10}>
                <FhIcon name="close" size={20} color={colors.inkSecondary} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.sheetBody}>
              {/* Theme & Lite Mode */}
              <View
                style={[
                  styles.controlBox,
                  {
                    backgroundColor: colors.surfaceRaised,
                    borderColor: colors.border,
                    borderRadius: radii.md,
                  },
                ]}
              >
                <View style={styles.switchRow}>
                  <View style={styles.switchMeta}>
                    <FhIcon
                      name={state.theme === 'dark' ? 'moon' : 'sun'}
                      size={16}
                      color={colors.forest}
                    />
                    <Text style={[styles.controlLabel, { color: colors.ink }]}>
                      Dark Mode (Forest Night)
                    </Text>
                  </View>
                  <Switch
                    value={state.theme === 'dark'}
                    onValueChange={() => store.toggleTheme()}
                    trackColor={{ true: colors.forest, false: colors.borderStrong }}
                  />
                </View>

                <View style={[styles.divider, { backgroundColor: colors.border }]} />

                <View style={styles.switchRow}>
                  <View style={styles.switchMeta}>
                    <FhIcon name="wifi-off" size={16} color={colors.warning} />
                    <Text style={[styles.controlLabel, { color: colors.ink }]}>
                      Lite Mode (Data Saver)
                    </Text>
                  </View>
                  <Switch
                    value={state.liteMode}
                    onValueChange={(v) => store.setLiteMode(v)}
                    trackColor={{ true: colors.vermilion, false: colors.borderStrong }}
                  />
                </View>
              </View>

              {/* Language & Currency */}
              <View style={styles.rowSplit}>
                <View style={styles.flexOne}>
                  <Text style={[styles.sectionLabel, { color: colors.inkMuted }]}>LANGUAGE</Text>
                  <View style={styles.segRow}>
                    {LOCALE_OPTIONS.map((opt) => {
                      const active = state.locale === opt.code;
                      return (
                        <Pressable
                          key={opt.code}
                          onPress={() => store.setLocale(opt.code)}
                          style={[
                            styles.segBtn,
                            {
                              backgroundColor: active ? colors.forest : colors.surfaceRaised,
                              borderColor: active ? colors.forest : colors.border,
                              borderRadius: radii.sm,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.segText,
                              { color: active ? colors.inkOnDark : colors.ink },
                            ]}
                          >
                            {opt.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
                <View style={styles.flexOne}>
                  <Text style={[styles.sectionLabel, { color: colors.inkMuted }]}>CURRENCY</Text>
                  <View style={styles.segRow}>
                    {(['INR', 'USD'] as const).map((cur) => {
                      const active = state.currency === cur;
                      return (
                        <Pressable
                          key={cur}
                          onPress={() => store.setCurrency(cur)}
                          style={[
                            styles.segBtn,
                            {
                              backgroundColor: active ? colors.forest : colors.surfaceRaised,
                              borderColor: active ? colors.forest : colors.border,
                              borderRadius: radii.sm,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.segText,
                              { color: active ? colors.inkOnDark : colors.ink },
                            ]}
                          >
                            {cur}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              </View>

              {/* 10 UI States */}
              <Text style={[styles.sectionLabel, { color: colors.inkMuted }]}>
                UI STATE OVERRIDE
              </Text>
              <View style={styles.grid}>
                {ALL_UI_STATE_MODES.map((mode) => {
                  const active = state.uiStateOverride === mode;
                  const label = mode === 'default' ? 'Default (Live)' : UI_STATE_MAP[mode].label;
                  return (
                    <Pressable
                      key={mode}
                      onPress={() => handleSelectMode(mode)}
                      style={[
                        styles.stateChip,
                        {
                          backgroundColor: active ? colors.forest : colors.surfaceRaised,
                          borderColor: active ? colors.forest : colors.border,
                          borderRadius: radii.sm,
                        },
                      ]}
                    >
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.stateChipText,
                          { color: active ? colors.inkOnDark : colors.ink },
                        ]}
                      >
                        {label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
};

/**
 * Renders the currently overridden UI state banner or modal cleanly above screen content.
 */
export const UiStateOverlayBanner: React.FC = () => {
  const { state, store } = useFreshly();
  const mode = state.uiStateOverride;

  if (mode === 'default') return null;

  if (mode === 'session-expired') {
    return (
      <SessionExpiredModal
        visible
        onRestore={() => store.restoreSessionAndDraft()}
        onContinueGuest={() => {
          store.signInAsGuest();
          store.setUiStateOverride('default');
        }}
      />
    );
  }

  return (
    <View style={styles.overlayWrap}>
      {mode === 'offline' && <OfflineBanner onReconnect={() => store.setUiStateOverride('default')} />}
      {mode === 'slow' && (
        <SlowNetworkBar onDismiss={() => store.setUiStateOverride('default')} />
      )}
      {mode === 'empty' && (
        <EmptyStateView onAction={() => store.setUiStateOverride('default')} />
      )}
      {mode === 'loading' && <LoadingStateView />}
      {mode === 'error' && (
        <ErrorStateView
          onRetry={() => store.setUiStateOverride('default')}
          onSupport={() => store.setUiStateOverride('default')}
        />
      )}
      {mode === 'no-results' && (
        <NoResultsView
          onSelectSuggestion={() => store.setUiStateOverride('default')}
          onClearFilters={() => store.setUiStateOverride('default')}
        />
      )}
      {mode === 'permission-denied' && (
        <PermissionDeniedCard
          onManualFallback={() => store.setUiStateOverride('default')}
          onRetryPermission={() => store.setUiStateOverride('default')}
        />
      )}
      {mode === 'validation-error' && (
        <InlineFieldError message="Sample validation alert: enter a 6-digit Assam pincode (example: 781003)." />
      )}
      {mode === 'success' && (
        <SuccessStateCard
          referenceId="FH-2026-8419"
          onAction={() => store.setUiStateOverride('default')}
          onSecondary={() => store.setUiStateOverride('default')}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  pill: {
    position: 'absolute',
    right: 14,
    zIndex: 55,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderWidth: 1,
    shadowColor: '#141A16',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 4,
  },
  pillText: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    fontWeight: '700',
  },
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '78%',
    borderWidth: 1,
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 28,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  sheetTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 17,
    fontWeight: '800',
  },
  sheetSub: {
    fontFamily: nativeFonts.body,
    fontSize: 12,
    marginTop: 2,
  },
  sheetBody: {
    gap: 14,
    paddingBottom: 12,
  },
  controlBox: {
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  controlLabel: {
    fontFamily: nativeFonts.body,
    fontSize: 13.5,
    fontWeight: '600',
  },
  divider: {
    height: 1,
  },
  rowSplit: {
    flexDirection: 'row',
    gap: 12,
  },
  flexOne: {
    flex: 1,
    gap: 6,
  },
  sectionLabel: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  segRow: {
    flexDirection: 'row',
    gap: 6,
  },
  segBtn: {
    flex: 1,
    borderWidth: 1,
    paddingVertical: 8,
    alignItems: 'center',
  },
  segText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 12.5,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  stateChip: {
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  stateChipText: {
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
    fontWeight: '600',
  },
  overlayWrap: {
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
});
