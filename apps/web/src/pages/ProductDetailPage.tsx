import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getHubById, sanitizeText, validateUploadFiles } from '@freshlyhub/shared';
import { AppShell } from '../components/AppShell';
import { Icon } from '../components/Icon';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { FieldError } from '../components/StateViews';
import { useFreshlyStore } from '../hooks/useFreshlyStore';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { state, store, formatPrice, t } = useFreshlyStore();
  const product = state.products.find((p) => p.id === id) ?? state.products[0];
  const [variantId, setVariantId] = useState(product.variants[0].id);
  const [activeImg, setActiveImg] = useState(0);

  useEffect(() => {
    setVariantId(product.variants[0].id);
    setActiveImg(0);
  }, [product.id]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [uploadNames, setUploadNames] = useState<string[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const hub = getHubById(product.hubId);
  const qty = store.getProductQty(product.id, variant.id);
  const isSaved = state.wishlistIds.includes(product.id);
  const isCompared = state.compareIds.includes(product.id);
  const isRestockSet = state.restockRequestIds.includes(product.id);

  const gallery = product.gallery.length > 0 ? product.gallery : [product.imageUrl];
  const related = state.products
    .filter((p) => p.categoryId === product.categoryId && p.id !== product.id)
    .slice(0, 4);
  const moreFromHub = state.products
    .filter((p) => p.hubId === product.hubId && p.id !== product.id)
    .slice(0, 4);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).map((f) => ({
      name: f.name,
      size: f.size,
      type: f.type,
    }));
    if (files.length === 0) return;
    const check = validateUploadFiles(files);
    if (!check.valid) {
      setUploadError(check.error ?? 'Invalid file selection.');
      setUploadNames([]);
      return;
    }
    setUploadError(null);
    setUploadNames(check.acceptedFiles.map((f) => f.name));
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeText(reviewComment, 400);
    if (cleaned.length < 8) {
      setReviewError('Write at least 8 characters describing freshness or packaging.');
      return;
    }
    setReviewError(null);
    store.submitProductReview(product.id, reviewRating, cleaned);
    setReviewComment('');
    setUploadNames([]);
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 1800);
    } catch {
      setCopiedShare(false);
    }
  };

  return (
    <AppShell showCartRail>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: 'var(--fh-ink-muted)', flexWrap: 'wrap' }}>
        <Link to="/shop">Shop</Link>
        <Icon name="chevron-right" size={13} />
        <Link to={`/categories?cat=${product.categoryId}`}>Department</Link>
        <Icon name="chevron-right" size={13} />
        <span style={{ color: 'var(--fh-ink)', fontWeight: 600 }}>{product.name}</span>
      </div>

      {/* Main PDP Card */}
      <div className="fh-panel fh-grid-2" style={{ gap: 28 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ borderRadius: 12, overflow: 'hidden', aspectRatio: '1 / 0.9', background: 'var(--fh-surface-sunken)', border: '1px solid var(--fh-border)' }}>
            <SafeImage
              src={gallery[activeImg] ?? product.imageUrl}
              alt={product.name}
              fallbackColor={product.fallbackColor}
              fallbackLabel={product.fallbackLabel}
              liteMode={state.liteMode}
            />
          </div>
          {gallery.length > 1 && (
            <div style={{ display: 'flex', gap: 8 }}>
              {gallery.map((src, idx) => (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  onClick={() => setActiveImg(idx)}
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 8,
                    overflow: 'hidden',
                    border: idx === activeImg ? '2px solid var(--fh-forest)' : '1px solid var(--fh-border)',
                  }}
                >
                  <SafeImage
                    src={src}
                    alt={`${product.name} view ${idx + 1}`}
                    fallbackColor={product.fallbackColor}
                    fallbackLabel={product.fallbackLabel}
                    liteMode={state.liteMode}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="fh-chip fh-chip-forest">
              <Icon name="clock-eta" size={12} />
              {product.freshnessTag}
            </span>
            <span className="fh-chip">Origin: {product.origin}</span>
            <span className={`fh-diet-dot ${product.isVeg ? '' : 'nonveg'}`} />
            {product.productType === 'digital' && (
              <span className="fh-chip fh-chip-info">{t.pdp.digitalBadge}</span>
            )}
          </div>

          <h1 className="fh-display" style={{ margin: 0, fontSize: 28, lineHeight: 1.15 }}>
            {product.name}
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--fh-ink-secondary)' }}>{product.subtitle}</p>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className="fh-rating-inline" style={{ fontSize: 13 }}>
              <Icon name="star" size={14} color="#BD7E14" />
              {product.rating.toFixed(1)} ({product.reviewCount} reviews)
            </span>
            <span style={{ fontSize: 12.5, color: 'var(--fh-ink-muted)' }}>{product.soldCount}+ bought recently</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
            <span className="fh-mono" style={{ fontSize: 28, fontWeight: 700, color: 'var(--fh-ink)' }}>
              {formatPrice(variant.price)}
            </span>
            {variant.mrp > variant.price && (
              <>
                <span className="fh-mono" style={{ fontSize: 16, color: 'var(--fh-ink-subtle)', textDecoration: 'line-through' }}>
                  {formatPrice(variant.mrp)}
                </span>
                <span className="fh-chip fh-chip-vermilion fh-mono">
                  {Math.round(((variant.mrp - variant.price) / variant.mrp) * 100)}% OFF
                </span>
              </>
            )}
          </div>

          <div>
            <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 8 }}>{t.pdp.selectVariant}</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {product.variants.map((v) => {
                const selected = v.id === variant.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVariantId(v.id)}
                    className={`fh-chip-btn ${selected ? 'active' : ''}`}
                    style={{ height: 'auto', padding: '7px 13px', flexDirection: 'column', alignItems: 'flex-start', borderRadius: 10 }}
                  >
                    <span>{v.label}</span>
                    <span className="fh-mono" style={{ fontSize: 11, opacity: 0.9 }}>
                      {formatPrice(v.price)} {v.stock <= 0 ? '(Sold out)' : `(${v.stock} left)`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {product.moq > 1 && (
            <div className="fh-chip fh-chip-warning" style={{ alignSelf: 'flex-start' }}>
              <Icon name="info" size={13} />
              Minimum order quantity: {product.moq} packs
            </div>
          )}

          {/* Action Row */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            {variant.stock <= 0 ? (
              <button
                type="button"
                className="fh-btn fh-btn-lg fh-btn-outline"
                onClick={() => store.requestRestock(product.id)}
              >
                <Icon name="bell" size={16} />
                {isRestockSet ? 'Restock Alert Enabled' : 'Notify Me on Restock'}
              </button>
            ) : qty > 0 ? (
              <div className="fh-stepper" style={{ height: 46, minWidth: 136 }}>
                <button type="button" onClick={() => store.decrementCartItem(product.id, variant.id)}>
                  <Icon name="minus" size={16} strokeWidth={2.4} />
                </button>
                <span className="fh-stepper-qty" style={{ fontSize: 15 }}>{qty}</span>
                <button type="button" onClick={() => store.addToCart(product.id, variant.id, 1)}>
                  <Icon name="plus" size={16} strokeWidth={2.4} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="fh-btn fh-btn-lg fh-btn-primary"
                onClick={() => store.addToCart(product.id, variant.id, 1)}
              >
                <Icon name="bag" size={17} />
                {t.pdp.addToCart}
              </button>
            )}

            <button type="button" className="fh-btn fh-btn-outline" onClick={() => store.toggleWishlist(product.id)}>
              <Icon name="heart" size={16} color={isSaved ? 'var(--fh-vermilion)' : undefined} />
              {isSaved ? 'Saved' : 'Wishlist'}
            </button>
            <button type="button" className="fh-btn fh-btn-outline" onClick={() => store.toggleCompare(product.id)}>
              <Icon name="compare" size={16} />
              {isCompared ? t.pdp.compareAdded : t.pdp.compareAdd}
            </button>
            <button type="button" className="fh-btn fh-btn-outline" onClick={handleShare}>
              <Icon name={copiedShare ? 'check' : 'share'} size={16} />
              {copiedShare ? 'Copied' : 'Share'}
            </button>
          </div>

          {hub && (
            <div className="fh-panel-sunken" style={{ fontSize: 12.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span>Fulfilled by <strong>{hub.name}</strong> ({hub.etaMins} min ETA)</span>
              <Link to={`/stores/${hub.id}`} className="fh-view-all-link">Visit Hub</Link>
            </div>
          )}
        </div>
      </div>

      {/* Specs & Nutrition + FAQs */}
      <div className="fh-grid-2">
        <div className="fh-panel">
          <h2 className="fh-section-title" style={{ marginBottom: 12 }}>{t.pdp.specs}</h2>
          <div className="fh-table-wrap">
            <table className="fh-table">
              <tbody>
                <tr><th>Shelf life</th><td>{product.shelfLife}</td></tr>
                <tr><th>Storage care</th><td>{product.storageNote}</td></tr>
                {product.specs.map((sp) => (
                  <tr key={sp.label}>
                    <th>{sp.label}</th>
                    <td>{sp.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="fh-panel">
          <h2 className="fh-section-title" style={{ marginBottom: 12 }}>{t.pdp.faqs}</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {product.faqs.map((faq, idx) => (
              <div key={faq.question} style={{ border: '1px solid var(--fh-border)', borderRadius: 10, overflow: 'hidden' }}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  style={{ width: '100%', padding: '11px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 600, fontSize: 13.5, textAlign: 'left' }}
                >
                  <span>{faq.question}</span>
                  <Icon name={openFaq === idx ? 'chevron-up' : 'chevron-down'} size={15} />
                </button>
                {openFaq === idx && (
                  <div style={{ padding: '0 14px 12px', fontSize: 13, color: 'var(--fh-ink-secondary)' }}>
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Reviews & Photo Upload */}
      <section className="fh-panel">
        <h2 className="fh-section-title" style={{ marginBottom: 14 }}>
          {t.pdp.reviews} ({product.reviews.length})
        </h2>

        <form onSubmit={handleReviewSubmit} className="fh-panel-sunken" style={{ marginBottom: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <strong style={{ fontSize: 13 }}>{t.pdp.writeReview}:</strong>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setReviewRating(star)}
                aria-label={`Rate ${star} stars`}
              >
                <Icon
                  name="star"
                  size={18}
                  color={star <= reviewRating ? '#BD7E14' : 'var(--fh-border-strong)'}
                />
              </button>
            ))}
          </div>
          <textarea
            className={`fh-textarea ${reviewError ? 'invalid' : ''}`}
            rows={2}
            value={reviewComment}
            onChange={(e) => setReviewComment(e.target.value)}
            placeholder="Share freshness, cut quality, or packaging feedback..."
          />
          <FieldError message={reviewError} />

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <label className="fh-btn fh-btn-sm fh-btn-outline" style={{ cursor: 'pointer' }}>
              <Icon name="camera" size={14} />
              Add Photos (max 5 JPG/PNG/WebP, 5 MB)
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handlePhotoSelect} style={{ display: 'none' }} />
            </label>
            <button type="submit" className="fh-btn fh-btn-sm fh-btn-primary">
              {t.pdp.submitReview}
            </button>
          </div>
          <FieldError message={uploadError} />
          {uploadNames.length > 0 && (
            <span style={{ fontSize: 12, color: 'var(--fh-forest)' }}>
              Verified attachments: {uploadNames.join(', ')}
            </span>
          )}
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {product.reviews.map((rev) => (
            <div key={rev.id} style={{ paddingBottom: 12, borderBottom: '1px solid var(--fh-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
                <strong style={{ fontSize: 13.5 }}>{rev.authorName}</strong>
                <span className="fh-mono" style={{ fontSize: 12, color: 'var(--fh-gold)' }}>
                  {rev.rating}.0 / 5
                </span>
              </div>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--fh-ink-secondary)' }}>{rev.comment}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Related & More from Hub */}
      {related.length > 0 && (
        <section>
          <h2 className="fh-section-title" style={{ marginBottom: 12 }}>Related Fresh Picks</h2>
          <div className="fh-product-grid">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
      {moreFromHub.length > 0 && (
        <section>
          <h2 className="fh-section-title" style={{ marginBottom: 12 }}>More from {hub?.name}</h2>
          <div className="fh-product-grid">
            {moreFromHub.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </AppShell>
  );
};
