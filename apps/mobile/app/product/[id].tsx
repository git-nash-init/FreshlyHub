import React, { useMemo, useState } from 'react';
import {
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HUB_STORES, isSafeUrl } from '@freshlyhub/shared';
import {
  EmptyStateView,
  FhButton,
  FhIcon,
  PdpSkeleton,
  ProductCard,
  UiStateOverlayBanner,
} from '@/components';
import { nativeFonts, useFreshly, useSafeHaptics } from '@/hooks';

const SCREEN_WIDTH = Dimensions.get('window').width;

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { state, store, colors, radii, formatPrice } = useFreshly();
  const { triggerLight, triggerSuccess } = useSafeHaptics();

  const product = useMemo(
    () => state.products.find((p) => p.id === id) ?? null,
    [state.products, id]
  );

  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    product?.variants[0]?.id ?? null
  );
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  const activeVariant = useMemo(() => {
    if (!product) return null;
    return product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  }, [product, selectedVariantId]);

  const hub = useMemo(() => {
    if (!product) return HUB_STORES[0];
    return HUB_STORES.find((h) => h.id === product.hubId) ?? HUB_STORES[0];
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return state.products
      .filter((p) => p.id !== product.id && p.categoryId === product.categoryId)
      .slice(0, 6);
  }, [state.products, product]);

  const moreFromHub = useMemo(() => {
    if (!product) return [];
    return state.products
      .filter((p) => p.id !== product.id && p.hubId === product.hubId)
      .slice(0, 6);
  }, [state.products, product]);

  const ratingBars = useMemo(() => {
    if (!product) return [];
    const base = Math.max(1, product.reviews.length);
    return [5, 4, 3, 2, 1].map((star) => {
      const count = product.reviews.filter((r) => Math.round(r.rating) === star).length;
      const pct = product.reviews.length > 0
        ? Math.round((count / base) * 100)
        : star === 5 ? 68 : star === 4 ? 22 : star === 3 ? 7 : 2;
      return { star, pct, count };
    });
  }, [product]);

  if (state.uiStateOverride === 'loading') {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.canvas }]}>
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()} style={[styles.roundBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <FhIcon name="chevron-left" size={20} color={colors.ink} />
          </Pressable>
        </View>
        <View style={{ padding: 14 }}>
          <PdpSkeleton />
        </View>
      </SafeAreaView>
    );
  }

  if (!product || !activeVariant) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.canvas }]}>
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()} style={[styles.roundBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <FhIcon name="chevron-left" size={20} color={colors.ink} />
          </Pressable>
        </View>
        <View style={{ padding: 16 }}>
          <EmptyStateView
            icon="bag"
            title="Product not found"
            message="This item may have rotated out of today's morning harvest."
            actionLabel="Back to Home"
            onAction={() => router.replace('/(tabs)')}
          />
        </View>
      </SafeAreaView>
    );
  }

  const gallery = product.gallery.length > 0 ? product.gallery : [product.imageUrl];
  const price = activeVariant.price;
  const mrp = Math.max(activeVariant.mrp, price);
  const discountPct = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
  const isOutOfStock = activeVariant.stock <= 0;
  const qty = store.getProductQty(product.id, activeVariant.id);
  const isWishlisted = state.wishlistIds.includes(product.id);
  const isCompared = state.compareIds.includes(product.id);
  const isRestockRequested = state.restockRequestIds.includes(product.id);

  const handleShare = async () => {
    triggerLight();
    try {
      await Share.share({
        message: `${product.name} (${activeVariant.label}) at ${formatPrice(price)} on FreshlyHub. Delivered in ~${hub.etaMins} mins from ${hub.name}.`,
      });
    } catch {
      setActionBanner('Product summary ready to share.');
    }
  };

  const handleBuyNow = () => {
    if (qty === 0) {
      const ok = store.addToCart(product.id, activeVariant.id, 1);
      if (!ok) return;
    }
    triggerSuccess();
    router.push('/cart');
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: colors.canvas }]}>
      {/* Sticky Top Header */}
      <View
        style={[
          styles.topBar,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <Pressable
          onPress={() => {
            triggerLight();
            router.back();
          }}
          accessibilityLabel="Go back"
          style={[
            styles.roundBtn,
            { backgroundColor: colors.surfaceRaised, borderColor: colors.border },
          ]}
        >
          <FhIcon name="chevron-left" size={20} color={colors.ink} />
        </Pressable>
        <Text numberOfLines={1} style={[styles.topTitle, { color: colors.ink }]}>
          {product.name}
        </Text>
        <View style={styles.topActions}>
          <Pressable
            onPress={() => {
              triggerLight();
              store.toggleCompare(product.id);
              setActionBanner(
                isCompared ? 'Removed from compare tray.' : 'Added to compare tray.'
              );
            }}
            accessibilityLabel="Compare product"
            style={[
              styles.roundBtn,
              {
                backgroundColor: isCompared ? colors.forestSoft : colors.surfaceRaised,
                borderColor: isCompared ? colors.forest : colors.border,
              },
            ]}
          >
            <FhIcon name="compare" size={17} color={isCompared ? colors.forest : colors.ink} />
          </Pressable>
          <Pressable
            onPress={handleShare}
            accessibilityLabel="Share product"
            style={[
              styles.roundBtn,
              { backgroundColor: colors.surfaceRaised, borderColor: colors.border },
            ]}
          >
            <FhIcon name="share" size={17} color={colors.ink} />
          </Pressable>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {state.uiStateOverride !== 'default' && <UiStateOverlayBanner />}

        {actionBanner && (
          <View
            style={[
              styles.toastBar,
              { backgroundColor: colors.forestSoft, borderColor: colors.forestBorder, borderRadius: radii.sm },
            ]}
          >
            <Text style={[styles.toastText, { color: colors.forest }]}>{actionBanner}</Text>
            <Pressable onPress={() => setActionBanner(null)} hitSlop={8}>
              <FhIcon name="close" size={14} color={colors.forest} />
            </Pressable>
          </View>
        )}

        {/* Gallery Card */}
        <View style={styles.galleryWrap}>
          <View
            style={[
              styles.heroBox,
              { backgroundColor: product.fallbackColor, borderRadius: radii.lg, borderColor: colors.border },
            ]}
          >
            {!state.liteMode && !failedImages[activeImgIdx] && isSafeUrl(gallery[activeImgIdx]) ? (
              <Image
                source={{ uri: gallery[activeImgIdx] }}
                style={styles.heroImg}
                resizeMode="cover"
                onError={() =>
                  setFailedImages((prev) => ({ ...prev, [activeImgIdx]: true }))
                }
              />
            ) : (
              <View style={styles.heroFallback}>
                <FhIcon
                  name={product.productType === 'digital' ? 'doc-legal' : 'leaf'}
                  size={44}
                  color="#141A16"
                />
                <Text style={styles.heroFallbackLabel}>{product.fallbackLabel}</Text>
                <Text style={styles.heroFallbackOrigin}>{product.origin}</Text>
              </View>
            )}

            {/* Freshness / Origin Badge */}
            <View style={[styles.freshBadge, { backgroundColor: colors.forest, borderRadius: radii.sm }]}>
              <FhIcon name="shield-check" size={12} color={colors.inkOnDark} />
              <Text style={[styles.freshBadgeText, { color: colors.inkOnDark }]}>
                {product.freshnessTag}
              </Text>
            </View>

            {/* Wishlist Toggle */}
            <Pressable
              onPress={() => {
                triggerLight();
                store.toggleWishlist(product.id);
              }}
              style={[styles.wishFloating, { backgroundColor: '#FDFCF9', borderRadius: radii.pill }]}
              accessibilityLabel={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            >
              <FhIcon
                name="heart"
                size={20}
                color={isWishlisted ? colors.vermilion : '#3A443D'}
                fill={isWishlisted ? colors.vermilion : 'none'}
              />
            </Pressable>

            {/* Discount Tag */}
            {discountPct > 0 && (
              <View style={[styles.discountFloating, { backgroundColor: colors.vermilion, borderRadius: radii.xs }]}>
                <Text style={styles.discountFloatingText}>{discountPct}% OFF</Text>
              </View>
            )}
          </View>

          {gallery.length > 1 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbRow}>
              {gallery.map((uri, idx) => {
                const active = idx === activeImgIdx;
                return (
                  <Pressable
                    key={`${uri}-${idx}`}
                    onPress={() => {
                      triggerLight();
                      setActiveImgIdx(idx);
                    }}
                    style={[
                      styles.thumb,
                      {
                        backgroundColor: product.fallbackColor,
                        borderColor: active ? colors.forest : colors.border,
                        borderWidth: active ? 2 : 1,
                        borderRadius: radii.sm,
                      },
                    ]}
                  >
                    {!state.liteMode && !failedImages[idx] && isSafeUrl(uri) ? (
                      <Image source={{ uri }} style={styles.thumbImg} resizeMode="cover" />
                    ) : (
                      <FhIcon name="leaf" size={14} color="#141A16" />
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>
          )}
        </View>

        {/* Core Title & Price Card */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
          ]}
        >
          <View style={styles.eyebrowRow}>
            <View
              style={[
                styles.dietSquare,
                { borderColor: product.isVeg ? colors.leaf : colors.danger },
              ]}
            >
              <View
                style={[
                  styles.dietDot,
                  { backgroundColor: product.isVeg ? colors.leaf : colors.danger },
                ]}
              />
            </View>
            <Text style={[styles.originText, { color: colors.leaf }]}>{product.origin}</Text>
            <View style={styles.ratingPill}>
              <FhIcon name="star" size={12} color={colors.gold} fill={colors.gold} />
              <Text style={[styles.ratingPillText, { color: colors.ink }]}>
                {product.rating.toFixed(1)} ({product.reviewCount})
              </Text>
            </View>
          </View>

          <Text style={[styles.productName, { color: colors.ink }]}>{product.name}</Text>
          <Text style={[styles.productSub, { color: colors.inkMuted }]}>{product.subtitle}</Text>

          {/* Live Price Row */}
          <View style={styles.priceRow}>
            <Text style={[styles.livePrice, { color: colors.ink }]}>{formatPrice(price)}</Text>
            {mrp > price && (
              <Text style={[styles.liveMrp, { color: colors.inkSubtle }]}>{formatPrice(mrp)}</Text>
            )}
            <Text style={[styles.taxNote, { color: colors.inkMuted }]}>
              Incl. taxes ({activeVariant.unitWeight})
            </Text>
          </View>

          {/* Stock & ETA Row */}
          <View style={styles.statusMetaRow}>
            <View
              style={[
                styles.stockPill,
                {
                  backgroundColor: isOutOfStock ? colors.dangerBg : colors.leafSoft,
                  borderRadius: radii.xs,
                },
              ]}
            >
              <Text
                style={[
                  styles.stockText,
                  { color: isOutOfStock ? colors.danger : colors.leaf },
                ]}
              >
                {isOutOfStock
                  ? 'OUT OF STOCK'
                  : activeVariant.stock <= 5
                  ? `ONLY ${activeVariant.stock} LEFT`
                  : `IN STOCK (${activeVariant.stock})`}
              </Text>
            </View>
            <View style={styles.etaInline}>
              <FhIcon name="clock-eta" size={13} color={colors.forest} />
              <Text style={[styles.etaInlineText, { color: colors.inkSecondary }]}>
                ~{hub.etaMins} min from {hub.area}
              </Text>
            </View>
          </View>

          {/* Variant Pills */}
          <View style={styles.variantSection}>
            <Text style={[styles.sectionMicro, { color: colors.inkMuted }]}>
              SELECT PACK SIZE
            </Text>
            <View style={styles.variantRow}>
              {product.variants.map((variant) => {
                const selected = variant.id === activeVariant.id;
                return (
                  <Pressable
                    key={variant.id}
                    onPress={() => {
                      triggerLight();
                      setSelectedVariantId(variant.id);
                    }}
                    style={[
                      styles.variantPill,
                      {
                        backgroundColor: selected ? colors.forestSoft : colors.surfaceRaised,
                        borderColor: selected ? colors.forest : colors.borderStrong,
                        borderRadius: radii.sm,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.variantLabel,
                        { color: selected ? colors.forest : colors.ink },
                      ]}
                    >
                      {variant.label}
                    </Text>
                    <Text
                      style={[
                        styles.variantPrice,
                        { color: selected ? colors.forest : colors.inkSecondary },
                      ]}
                    >
                      {formatPrice(variant.price)}
                      {variant.stock <= 0 ? ' (Sold out)' : ''}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* MOQ Notice */}
          {product.moq > 1 && (
            <View
              style={[
                styles.moqBox,
                { backgroundColor: colors.warningBg, borderColor: colors.warningBorder, borderRadius: radii.sm },
              ]}
            >
              <FhIcon name="info" size={14} color={colors.warning} />
              <Text style={[styles.moqText, { color: colors.inkSecondary }]}>
                Minimum order quantity: {product.moq} pack(s). Max {product.maxQty} per order.
              </Text>
            </View>
          )}

          {/* Out of Stock Restock Alert CTA */}
          {isOutOfStock && (
            <FhButton
              label={isRestockRequested ? 'Restock Alert Enabled' : 'Request Restock Alert'}
              icon={isRestockRequested ? 'check' : 'bell'}
              variant={isRestockRequested ? 'secondary' : 'accent'}
              fullWidth
              onPress={() => {
                triggerSuccess();
                store.requestRestock(product.id);
              }}
            />
          )}

          {product.digitalFileInfo && (
            <View
              style={[
                styles.digitalBox,
                { backgroundColor: colors.forestSoft, borderColor: colors.forestBorder, borderRadius: radii.sm },
              ]}
            >
              <FhIcon name="doc-legal" size={16} color={colors.forest} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.digitalTitle, { color: colors.forest }]}>
                  Digital Download ({product.digitalFileInfo.format}, {product.digitalFileInfo.pages} pages)
                </Text>
                <Text style={[styles.digitalNote, { color: colors.inkSecondary }]}>
                  {product.digitalFileInfo.downloadNote}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Description & Hub Strip */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.ink }]}>Harvest Notes</Text>
          <Text style={[styles.descText, { color: colors.inkSecondary }]}>{product.description}</Text>

          <Pressable
            onPress={() => router.push(`/stores/${hub.id}`)}
            style={[
              styles.hubRow,
              { backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderRadius: radii.md },
            ]}
          >
            <View style={[styles.hubDotBox, { backgroundColor: hub.fallbackColor }]}>
              <FhIcon name="store-hub" size={16} color="#FDFCF9" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.hubRowName, { color: colors.ink }]}>{hub.name}</Text>
              <Text style={[styles.hubRowMeta, { color: colors.inkMuted }]}>
                {hub.area} • {hub.rating.toFixed(1)} rating • {hub.openHours}
              </Text>
            </View>
            <FhIcon name="chevron-right" size={16} color={colors.inkMuted} />
          </Pressable>
        </View>

        {/* Specs & Nutrition Rows */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.ink }]}>Specifications & Storage</Text>
          <View style={styles.specList}>
            <View style={[styles.specRow, { borderBottomColor: colors.border }]}>
              <Text style={[styles.specKey, { color: colors.inkMuted }]}>Shelf Life</Text>
              <Text style={[styles.specVal, { color: colors.ink }]}>{product.shelfLife}</Text>
            </View>
            <View style={[styles.specRow, { borderBottomColor: colors.border }]}>
              <Text style={[styles.specKey, { color: colors.inkMuted }]}>Storage</Text>
              <Text style={[styles.specVal, { color: colors.ink }]}>{product.storageNote}</Text>
            </View>
            {product.specs.map((spec) => (
              <View key={spec.label} style={[styles.specRow, { borderBottomColor: colors.border }]}>
                <Text style={[styles.specKey, { color: colors.inkMuted }]}>{spec.label}</Text>
                <Text style={[styles.specVal, { color: colors.ink }]}>{spec.value}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* FAQs Accordion */}
        {product.faqs.length > 0 && (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
            ]}
          >
            <Text style={[styles.cardTitle, { color: colors.ink }]}>Quick Answers</Text>
            {product.faqs.map((faq, idx) => {
              const open = openFaqIdx === idx;
              return (
                <Pressable
                  key={faq.question}
                  onPress={() => {
                    triggerLight();
                    setOpenFaqIdx(open ? null : idx);
                  }}
                  style={[styles.faqRow, { borderBottomColor: colors.border }]}
                >
                  <View style={styles.faqTop}>
                    <Text style={[styles.faqQ, { color: colors.ink }]}>{faq.question}</Text>
                    <FhIcon
                      name={open ? 'chevron-up' : 'chevron-down'}
                      size={16}
                      color={colors.inkMuted}
                    />
                  </View>
                  {open && (
                    <Text style={[styles.faqA, { color: colors.inkSecondary }]}>{faq.answer}</Text>
                  )}
                </Pressable>
              );
            })}
          </View>
        )}

        {/* Rating Breakdown & Reviews */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.ink }]}>Customer Reviews</Text>
          <View style={styles.ratingSummary}>
            <View style={styles.ratingBig}>
              <Text style={[styles.ratingNum, { color: colors.ink }]}>
                {product.rating.toFixed(1)}
              </Text>
              <View style={styles.starsInline}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <FhIcon
                    key={s}
                    name="star"
                    size={12}
                    color={s <= Math.round(product.rating) ? colors.gold : colors.borderStrong}
                    fill={s <= Math.round(product.rating) ? colors.gold : 'none'}
                  />
                ))}
              </View>
              <Text style={[styles.ratingTotal, { color: colors.inkMuted }]}>
                {product.reviewCount} ratings
              </Text>
            </View>
            <View style={styles.barsCol}>
              {ratingBars.map((bar) => (
                <View key={bar.star} style={styles.barRow}>
                  <Text style={[styles.barLabel, { color: colors.inkMuted }]}>{bar.star}</Text>
                  <View style={[styles.barTrack, { backgroundColor: colors.surfaceSunken }]}>
                    <View
                      style={[
                        styles.barFill,
                        { backgroundColor: colors.leaf, width: `${bar.pct}%` },
                      ]}
                    />
                  </View>
                  <Text style={[styles.barPct, { color: colors.inkSubtle }]}>{bar.pct}%</Text>
                </View>
              ))}
            </View>
          </View>

          {product.reviews.map((rev) => (
            <View
              key={rev.id}
              style={[
                styles.reviewItem,
                { backgroundColor: colors.surfaceRaised, borderRadius: radii.sm },
              ]}
            >
              <View style={styles.reviewTop}>
                <Text style={[styles.reviewAuthor, { color: colors.ink }]}>{rev.authorName}</Text>
                <View style={styles.reviewScore}>
                  <FhIcon name="star" size={11} color={colors.gold} fill={colors.gold} />
                  <Text style={[styles.reviewScoreText, { color: colors.ink }]}>
                    {rev.rating.toFixed(1)}
                  </Text>
                </View>
              </View>
              <Text style={[styles.reviewComment, { color: colors.inkSecondary }]}>{rev.comment}</Text>
              {rev.verifiedPurchase && (
                <Text style={[styles.verifiedText, { color: colors.leaf }]}>Verified Harvest Buyer</Text>
              )}
              <View style={[styles.sellerReply, { borderLeftColor: colors.forest }]}>
                <Text style={[styles.sellerReplyTitle, { color: colors.forest }]}>
                  Reply from {hub.name}
                </Text>
                <Text style={[styles.sellerReplyBody, { color: colors.inkMuted }]}>
                  Thank you for ordering fresh with us. Every morning batch is chilled before dispatch.
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Related Rail */}
        {relatedProducts.length > 0 && (
          <View style={styles.railBlock}>
            <Text style={[styles.railTitle, { color: colors.ink }]}>Related Products</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.railList}>
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} width={154} compact />
              ))}
            </ScrollView>
          </View>
        )}

        {/* More From Hub Rail */}
        {moreFromHub.length > 0 && (
          <View style={styles.railBlock}>
            <Text style={[styles.railTitle, { color: colors.ink }]}>More from {hub.area}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.railList}>
              {moreFromHub.map((item) => (
                <ProductCard key={item.id} product={item} width={154} compact />
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>

      {/* Sticky Bottom Action Bar */}
      <SafeAreaView
        edges={['bottom']}
        style={[
          styles.bottomBar,
          { backgroundColor: colors.surface, borderTopColor: colors.border },
        ]}
      >
        <View style={styles.bottomInner}>
          <View>
            <Text style={[styles.bottomPriceLabel, { color: colors.inkMuted }]}>
              {activeVariant.label}
            </Text>
            <Text style={[styles.bottomPrice, { color: colors.ink }]}>
              {formatPrice(price)}
            </Text>
          </View>

          {isOutOfStock ? (
            <View style={{ flex: 1, marginLeft: 12 }}>
              <FhButton
                label={isRestockRequested ? 'Notified' : 'Notify Me'}
                variant={isRestockRequested ? 'secondary' : 'accent'}
                fullWidth
                onPress={() => store.requestRestock(product.id)}
              />
            </View>
          ) : (
            <View style={styles.bottomBtns}>
              {qty > 0 ? (
                <View style={[styles.stepper, { backgroundColor: colors.forest, borderRadius: radii.md }]}>
                  <Pressable
                    onPress={() => {
                      triggerLight();
                      store.decrementCartItem(product.id, activeVariant.id);
                    }}
                    style={styles.stepBtn}
                  >
                    <FhIcon name="minus" size={16} color={colors.inkOnDark} strokeWidth={2.4} />
                  </Pressable>
                  <Text style={[styles.stepQty, { color: colors.inkOnDark }]}>{qty}</Text>
                  <Pressable
                    onPress={() => {
                      triggerLight();
                      store.addToCart(product.id, activeVariant.id, 1);
                    }}
                    style={styles.stepBtn}
                  >
                    <FhIcon name="plus" size={16} color={colors.inkOnDark} strokeWidth={2.4} />
                  </Pressable>
                </View>
              ) : (
                <FhButton
                  label="Add to Cart"
                  variant="secondary"
                  size="md"
                  onPress={() => {
                    const ok = store.addToCart(product.id, activeVariant.id, 1);
                    if (ok) triggerSuccess();
                  }}
                />
              )}
              <FhButton
                label="Buy Now"
                variant="accent"
                size="md"
                onPress={handleBuyNow}
              />
            </View>
          )}
        </View>
      </SafeAreaView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 10,
  },
  topTitle: {
    flex: 1,
    fontFamily: nativeFonts.displayBold,
    fontSize: 15,
    fontWeight: '700',
  },
  topActions: {
    flexDirection: 'row',
    gap: 8,
  },
  roundBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: 14,
    paddingBottom: 28,
    gap: 12,
  },
  toastBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  toastText: {
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
    fontWeight: '700',
  },
  galleryWrap: {
    gap: 10,
  },
  heroBox: {
    width: '100%',
    height: Math.min(280, Math.round(SCREEN_WIDTH * 0.68)),
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  heroImg: {
    width: '100%',
    height: '100%',
  },
  heroFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  heroFallbackLabel: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 18,
    fontWeight: '800',
    color: '#141A16',
  },
  heroFallbackOrigin: {
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
    color: '#3A443D',
  },
  freshBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  freshBadgeText: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    fontWeight: '700',
  },
  wishFloating: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  discountFloating: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  discountFloatingText: {
    fontFamily: nativeFonts.mono,
    fontSize: 11,
    fontWeight: '800',
    color: '#FDFCF9',
  },
  thumbRow: {
    gap: 8,
  },
  thumb: {
    width: 58,
    height: 58,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbImg: {
    width: '100%',
    height: '100%',
  },
  card: {
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dietSquare: {
    width: 14,
    height: 14,
    borderWidth: 1.5,
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dietDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  originText: {
    fontFamily: nativeFonts.mono,
    fontSize: 11,
    fontWeight: '700',
    flex: 1,
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingPillText: {
    fontFamily: nativeFonts.mono,
    fontSize: 11.5,
    fontWeight: '700',
  },
  productName: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  productSub: {
    fontFamily: nativeFonts.body,
    fontSize: 13.5,
    lineHeight: 19,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    flexWrap: 'wrap',
  },
  livePrice: {
    fontFamily: nativeFonts.mono,
    fontSize: 24,
    fontWeight: '800',
  },
  liveMrp: {
    fontFamily: nativeFonts.mono,
    fontSize: 14.5,
    textDecorationLine: 'line-through',
  },
  taxNote: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
  },
  statusMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
  },
  stockPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  stockText: {
    fontFamily: nativeFonts.mono,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  etaInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  etaInlineText: {
    fontFamily: nativeFonts.body,
    fontSize: 12,
    fontWeight: '600',
  },
  variantSection: {
    gap: 7,
    marginTop: 2,
  },
  sectionMicro: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  variantRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  variantPill: {
    borderWidth: 1.5,
    paddingHorizontal: 12,
    paddingVertical: 9,
    minWidth: 102,
    gap: 2,
  },
  variantLabel: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13,
    fontWeight: '800',
  },
  variantPrice: {
    fontFamily: nativeFonts.mono,
    fontSize: 11.5,
    fontWeight: '700',
  },
  moqBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderWidth: 1,
    padding: 9,
  },
  moqText: {
    flex: 1,
    fontFamily: nativeFonts.body,
    fontSize: 12,
    fontWeight: '600',
  },
  digitalBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    borderWidth: 1,
    padding: 10,
  },
  digitalTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 12.5,
    fontWeight: '800',
  },
  digitalNote: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
    marginTop: 2,
  },
  cardTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 16,
    fontWeight: '800',
  },
  descText: {
    fontFamily: nativeFonts.body,
    fontSize: 13.5,
    lineHeight: 20,
  },
  hubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    padding: 10,
  },
  hubDotBox: {
    width: 36,
    height: 36,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hubRowName: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13.5,
    fontWeight: '800',
  },
  hubRowMeta: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
    marginTop: 1,
  },
  specList: {
    gap: 0,
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 9,
    borderBottomWidth: 1,
    gap: 12,
  },
  specKey: {
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
    fontWeight: '600',
    width: '38%',
  },
  specVal: {
    flex: 1,
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
    fontWeight: '700',
    textAlign: 'right',
  },
  faqRow: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 6,
  },
  faqTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  faqQ: {
    flex: 1,
    fontFamily: nativeFonts.displayBold,
    fontSize: 13.5,
    fontWeight: '700',
  },
  faqA: {
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
    lineHeight: 18,
  },
  ratingSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  ratingBig: {
    alignItems: 'center',
    minWidth: 76,
    gap: 4,
  },
  ratingNum: {
    fontFamily: nativeFonts.mono,
    fontSize: 28,
    fontWeight: '800',
  },
  starsInline: {
    flexDirection: 'row',
    gap: 2,
  },
  ratingTotal: {
    fontFamily: nativeFonts.body,
    fontSize: 11,
  },
  barsCol: {
    flex: 1,
    gap: 5,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  barLabel: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    fontWeight: '700',
    width: 12,
  },
  barTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
  },
  barPct: {
    fontFamily: nativeFonts.mono,
    fontSize: 10,
    width: 30,
    textAlign: 'right',
  },
  reviewItem: {
    padding: 11,
    gap: 5,
  },
  reviewTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reviewAuthor: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13,
    fontWeight: '700',
  },
  reviewScore: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  reviewScoreText: {
    fontFamily: nativeFonts.mono,
    fontSize: 11.5,
    fontWeight: '700',
  },
  reviewComment: {
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
    lineHeight: 18,
  },
  verifiedText: {
    fontFamily: nativeFonts.mono,
    fontSize: 10,
    fontWeight: '700',
  },
  sellerReply: {
    borderLeftWidth: 2,
    paddingLeft: 8,
    marginTop: 4,
    gap: 2,
  },
  sellerReplyTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 11,
    fontWeight: '700',
  },
  sellerReplyBody: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
    lineHeight: 16,
  },
  railBlock: {
    gap: 8,
    marginTop: 4,
  },
  railTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 16,
    fontWeight: '800',
  },
  railList: {
    gap: 10,
  },
  bottomBar: {
    borderTopWidth: 1,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 6,
  },
  bottomInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  bottomPriceLabel: {
    fontFamily: nativeFonts.body,
    fontSize: 11,
    fontWeight: '600',
  },
  bottomPrice: {
    fontFamily: nativeFonts.mono,
    fontSize: 19,
    fontWeight: '800',
  },
  bottomBtns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    minWidth: 112,
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  stepBtn: {
    width: 34,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepQty: {
    fontFamily: nativeFonts.mono,
    fontSize: 15,
    fontWeight: '800',
  },
});
