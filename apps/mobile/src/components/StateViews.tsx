import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { IconName } from '@freshlyhub/icons';
import { UI_STATE_MAP } from '@freshlyhub/shared';
import { useFreshly, nativeFonts } from '../hooks/useFreshly';
import { FhButton } from './FhButton';
import { FhIcon } from './FhIcon';
import { ProductGridSkeleton } from './Skeletons';

/* 1. Empty State */
export const EmptyStateView: React.FC<{
  title?: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: IconName;
}> = ({ title, message, actionLabel, onAction, icon = 'bag' }) => {
  const { colors, radii } = useFreshly();
  const meta = UI_STATE_MAP.empty;
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
      ]}
    >
      <View style={[styles.iconCircle, { backgroundColor: colors.surfaceSunken, borderRadius: radii.md }]}>
        <FhIcon name={icon} size={26} color={colors.forest} />
      </View>
      <Text style={[styles.title, { color: colors.ink }]}>{title ?? meta.title}</Text>
      <Text style={[styles.message, { color: colors.inkMuted }]}>{message ?? meta.message}</Text>
      {onAction && (
        <FhButton
          label={actionLabel ?? meta.primaryActionLabel}
          onPress={onAction}
          variant="primary"
          size="md"
          iconRight="arrow-right"
        />
      )}
    </View>
  );
};

/* 2. Loading State (content-shaped skeleton, never lone spinner) */
export const LoadingStateView: React.FC<{
  title?: string;
  children?: React.ReactNode;
}> = ({ title, children }) => {
  const { colors } = useFreshly();
  const meta = UI_STATE_MAP.loading;
  return (
    <View style={styles.loadingWrap}>
      <View style={styles.loadingHeader}>
        <FhIcon name="clock-eta" size={16} color={colors.forest} />
        <Text style={[styles.loadingTitle, { color: colors.inkSecondary }]}>
          {title ?? meta.title}
        </Text>
      </View>
      {children ?? <ProductGridSkeleton count={4} />}
    </View>
  );
};

/* 3. Error State */
export const ErrorStateView: React.FC<{
  title?: string;
  message?: string;
  onRetry?: () => void;
  onSupport?: () => void;
}> = ({ title, message, onRetry, onSupport }) => {
  const { colors, radii } = useFreshly();
  const meta = UI_STATE_MAP.error;
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.dangerBg,
          borderColor: colors.dangerBorder,
          borderRadius: radii.lg,
        },
      ]}
    >
      <View style={[styles.iconCircle, { backgroundColor: colors.surface, borderRadius: radii.md }]}>
        <FhIcon name="error" size={26} color={colors.danger} />
      </View>
      <Text style={[styles.title, { color: colors.ink }]}>{title ?? meta.title}</Text>
      <Text style={[styles.message, { color: colors.inkSecondary }]}>{message ?? meta.message}</Text>
      <View style={styles.btnRow}>
        {onRetry && (
          <FhButton label={meta.primaryActionLabel} onPress={onRetry} variant="primary" size="sm" icon="refresh" />
        )}
        {onSupport && (
          <FhButton label={meta.secondaryActionLabel ?? 'Support'} onPress={onSupport} variant="secondary" size="sm" />
        )}
      </View>
    </View>
  );
};

/* 4. No Internet / Offline Banner (keeps cached content visible) */
export const OfflineBanner: React.FC<{
  onReconnect?: () => void;
}> = ({ onReconnect }) => {
  const { colors, radii } = useFreshly();
  const meta = UI_STATE_MAP.offline;
  return (
    <View
      style={[
        styles.banner,
        {
          backgroundColor: colors.warningBg,
          borderColor: colors.warningBorder,
          borderRadius: radii.md,
        },
      ]}
    >
      <View style={styles.bannerTop}>
        <FhIcon name="wifi-off" size={18} color={colors.warning} />
        <Text style={[styles.bannerTitle, { color: colors.ink }]}>{meta.title}</Text>
      </View>
      <Text style={[styles.bannerMsg, { color: colors.inkSecondary }]}>{meta.message}</Text>
      {onReconnect && (
        <Pressable onPress={onReconnect} style={styles.inlineLink}>
          <FhIcon name="refresh" size={13} color={colors.forest} />
          <Text style={[styles.inlineLinkText, { color: colors.forest }]}>
            {meta.primaryActionLabel}
          </Text>
        </Pressable>
      )}
    </View>
  );
};

/* 5. Slow Network Bar with real animated progress + Lite Mode toggle */
export const SlowNetworkBar: React.FC<{
  onEnableLite?: () => void;
  onDismiss?: () => void;
}> = ({ onEnableLite, onDismiss }) => {
  const { state, store, colors, radii } = useFreshly();
  const progress = useRef(new Animated.Value(0.18)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(progress, {
          toValue: 0.88,
          duration: 1800,
          useNativeDriver: false,
        }),
        Animated.timing(progress, {
          toValue: 0.24,
          duration: 900,
          useNativeDriver: false,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [progress]);

  const widthInterpolate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View
      style={[
        styles.banner,
        {
          backgroundColor: colors.surfaceRaised,
          borderColor: colors.warningBorder,
          borderRadius: radii.md,
        },
      ]}
    >
      <View style={styles.bannerTop}>
        <FhIcon name="refresh" size={16} color={colors.warning} />
        <Text style={[styles.bannerTitle, { color: colors.ink }]}>
          {UI_STATE_MAP.slow.title}
        </Text>
      </View>
      <View style={[styles.progressTrack, { backgroundColor: colors.surfaceSunken, borderRadius: radii.pill }]}>
        <Animated.View
          style={[
            styles.progressFill,
            { backgroundColor: colors.vermilion, width: widthInterpolate, borderRadius: radii.pill },
          ]}
        />
      </View>
      <Text style={[styles.bannerMsg, { color: colors.inkSecondary }]}>
        {state.liteMode
          ? 'Lite Mode is active. Essential product details are prioritized.'
          : UI_STATE_MAP.slow.message}
      </Text>
      <View style={styles.btnRow}>
        <FhButton
          label={state.liteMode ? 'Restore Full Photos' : 'Enable Lite Mode'}
          onPress={() => {
            store.setLiteMode(!state.liteMode);
            if (onEnableLite) onEnableLite();
          }}
          variant="secondary"
          size="sm"
        />
        {onDismiss && (
          <FhButton label="Keep Full View" onPress={onDismiss} variant="ghost" size="sm" />
        )}
      </View>
    </View>
  );
};

/* 6. No Search Results State (typo suggestions) */
export const NoResultsView: React.FC<{
  query?: string;
  suggestions?: string[];
  onSelectSuggestion?: (term: string) => void;
  onClearFilters?: () => void;
}> = ({
  query,
  suggestions = ['Rohu steaks', 'Malai paneer', 'Joha rice', 'Assam tea'],
  onSelectSuggestion,
  onClearFilters,
}) => {
  const { colors, radii } = useFreshly();
  const meta = UI_STATE_MAP['no-results'];
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
      ]}
    >
      <View style={[styles.iconCircle, { backgroundColor: colors.surfaceSunken, borderRadius: radii.md }]}>
        <FhIcon name="search" size={24} color={colors.inkMuted} />
      </View>
      <Text style={[styles.title, { color: colors.ink }]}>
        {query ? `No matches for "${query}"` : meta.title}
      </Text>
      <Text style={[styles.message, { color: colors.inkMuted }]}>{meta.message}</Text>
      {suggestions.length > 0 && (
        <View style={styles.chipWrap}>
          {suggestions.map((term) => (
            <Pressable
              key={term}
              onPress={() => onSelectSuggestion?.(term)}
              style={[
                styles.chip,
                {
                  backgroundColor: colors.forestSoft,
                  borderColor: colors.forestBorder,
                  borderRadius: radii.pill,
                },
              ]}
            >
              <Text style={[styles.chipText, { color: colors.forest }]}>{term}</Text>
            </Pressable>
          ))}
        </View>
      )}
      {onClearFilters && (
        <FhButton label={meta.primaryActionLabel} onPress={onClearFilters} variant="secondary" size="sm" />
      )}
    </View>
  );
};

/* 7. Permission Denied Card */
export const PermissionDeniedCard: React.FC<{
  permissionName?: string;
  reason?: string;
  onManualFallback?: () => void;
  onRetryPermission?: () => void;
}> = ({
  permissionName = 'Location',
  reason,
  onManualFallback,
  onRetryPermission,
}) => {
  const { colors, radii } = useFreshly();
  const meta = UI_STATE_MAP['permission-denied'];
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.warningBg,
          borderColor: colors.warningBorder,
          borderRadius: radii.lg,
        },
      ]}
    >
      <View style={[styles.iconCircle, { backgroundColor: colors.surface, borderRadius: radii.md }]}>
        <FhIcon name="location-pin" size={24} color={colors.warning} />
      </View>
      <Text style={[styles.title, { color: colors.ink }]}>
        {permissionName} access is turned off
      </Text>
      <Text style={[styles.message, { color: colors.inkSecondary }]}>
        {reason ?? meta.message}
      </Text>
      <View style={styles.btnRow}>
        {onManualFallback && (
          <FhButton
            label={meta.primaryActionLabel}
            onPress={onManualFallback}
            variant="primary"
            size="sm"
          />
        )}
        {onRetryPermission && (
          <FhButton label="Try Again" onPress={onRetryPermission} variant="secondary" size="sm" />
        )}
      </View>
    </View>
  );
};

/* 8. Session Expired Modal (draft save & one-click restore) */
export const SessionExpiredModal: React.FC<{
  visible: boolean;
  onRestore: () => void;
  onContinueGuest: () => void;
}> = ({ visible, onRestore, onContinueGuest }) => {
  const { state, colors, radii } = useFreshly();
  const meta = UI_STATE_MAP['session-expired'];
  const draft = state.sessionExpiredDraft;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onContinueGuest}>
      <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
        <View
          style={[
            styles.modalCard,
            { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.xl },
          ]}
        >
          <View style={[styles.iconCircle, { backgroundColor: colors.warningBg, borderRadius: radii.md }]}>
            <FhIcon name="lock" size={24} color={colors.warning} />
          </View>
          <Text style={[styles.title, { color: colors.ink }]}>{meta.title}</Text>
          <Text style={[styles.message, { color: colors.inkSecondary }]}>{meta.message}</Text>
          <View
            style={[
              styles.draftBox,
              {
                backgroundColor: colors.surfaceRaised,
                borderColor: colors.border,
                borderRadius: radii.sm,
              },
            ]}
          >
            <Text style={[styles.draftLabel, { color: colors.forest }]}>SAVED DRAFT SNAPSHOT</Text>
            <Text style={[styles.draftText, { color: colors.inkSecondary }]}>
              Basket: {state.cart.reduce((s, i) => s + i.quantity, 0)} items
              {draft?.couponCode ? ` | Coupon: ${draft.couponCode}` : ''}
            </Text>
            {draft?.deliveryInstructions ? (
              <Text style={[styles.draftText, { color: colors.inkMuted }]}>
                Note: {draft.deliveryInstructions}
              </Text>
            ) : null}
          </View>
          <View style={styles.modalBtns}>
            <FhButton
              label={meta.primaryActionLabel}
              onPress={onRestore}
              variant="primary"
              fullWidth
            />
            <FhButton
              label={meta.secondaryActionLabel ?? 'Continue as Guest'}
              onPress={onContinueGuest}
              variant="ghost"
              fullWidth
              size="sm"
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

/* 9. Inline Form Validation Error */
export const InlineFieldError: React.FC<{ message?: string | null }> = ({ message }) => {
  const { colors } = useFreshly();
  if (!message) return null;
  return (
    <View style={styles.inlineErrRow}>
      <FhIcon name="warning" size={13} color={colors.danger} />
      <Text style={[styles.inlineErrText, { color: colors.danger }]}>{message}</Text>
    </View>
  );
};

/* 10. Success Card with Reference ID */
export const SuccessStateCard: React.FC<{
  title?: string;
  message?: string;
  referenceId?: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}> = ({
  title,
  message,
  referenceId,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondary,
}) => {
  const { colors, radii } = useFreshly();
  const meta = UI_STATE_MAP.success;
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.successBg,
          borderColor: colors.successBorder,
          borderRadius: radii.lg,
        },
      ]}
    >
      <View style={[styles.iconCircle, { backgroundColor: colors.surface, borderRadius: radii.md }]}>
        <FhIcon name="shield-check" size={26} color={colors.success} />
      </View>
      <Text style={[styles.title, { color: colors.ink }]}>{title ?? meta.title}</Text>
      <Text style={[styles.message, { color: colors.inkSecondary }]}>{message ?? meta.message}</Text>
      {referenceId && (
        <View
          style={[
            styles.refBadge,
            { backgroundColor: colors.surface, borderColor: colors.successBorder, borderRadius: radii.sm },
          ]}
        >
          <Text style={[styles.refLabel, { color: colors.inkMuted }]}>REF ID</Text>
          <Text style={[styles.refCode, { color: colors.forest }]}>{referenceId}</Text>
        </View>
      )}
      <View style={styles.btnRow}>
        {onAction && (
          <FhButton label={actionLabel ?? meta.primaryActionLabel} onPress={onAction} variant="primary" size="sm" />
        )}
        {onSecondary && (
          <FhButton label={secondaryLabel ?? meta.secondaryActionLabel ?? 'Done'} onPress={onSecondary} variant="secondary" size="sm" />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 18,
    alignItems: 'center',
    gap: 10,
  },
  iconCircle: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
  },
  message: {
    fontFamily: nativeFonts.body,
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
  },
  btnRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  loadingWrap: {
    gap: 10,
    paddingVertical: 8,
  },
  loadingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  loadingTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13.5,
    fontWeight: '700',
  },
  banner: {
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  bannerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bannerTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
  },
  bannerMsg: {
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
    lineHeight: 18,
  },
  inlineLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
  },
  inlineLinkText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 12.5,
    fontWeight: '700',
  },
  progressTrack: {
    height: 5,
    width: '100%',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    marginVertical: 4,
  },
  chip: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  chipText: {
    fontFamily: nativeFonts.body,
    fontSize: 12,
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
    borderWidth: 1,
    padding: 22,
    alignItems: 'center',
    gap: 12,
  },
  draftBox: {
    width: '100%',
    borderWidth: 1,
    padding: 10,
    gap: 3,
  },
  draftLabel: {
    fontFamily: nativeFonts.mono,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  draftText: {
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
  },
  modalBtns: {
    width: '100%',
    gap: 8,
    marginTop: 4,
  },
  inlineErrRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
  },
  inlineErrText: {
    fontFamily: nativeFonts.body,
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  refBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  refLabel: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    fontWeight: '700',
  },
  refCode: {
    fontFamily: nativeFonts.mono,
    fontSize: 13,
    fontWeight: '800',
  },
});
