import React from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '@freshlyhub/shared';
import { useFreshlyStore } from '../hooks/useFreshlyStore';
import { Icon } from './Icon';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, compact = false }) => {
  const { state, store, formatPrice, t } = useFreshlyStore();
  const primaryVariant = product.variants[0];
  const qty = store.getProductQty(product.id, primaryVariant.id);
  const isSaved = state.wishlistIds.includes(product.id);
  const isRestockSet = state.restockRequestIds.includes(product.id);
  const outOfStock = primaryVariant.stock <= 0;

  return (
    <article className="fh-product-card">
      <Link to={`/product/${product.id}`} className="fh-product-media" aria-label={product.name}>
        <SafeImage
          src={product.imageUrl}
          alt={product.name}
          fallbackColor={product.fallbackColor}
          fallbackLabel={product.fallbackLabel}
          liteMode={state.liteMode}
          iconName={product.categoryId === 'cat-fish' ? 'fish' : product.categoryId === 'cat-dairy' ? 'milk' : 'leaf'}
        />
        {product.discountPct > 0 && (
          <span className="fh-product-discount">{product.discountPct}% OFF</span>
        )}
      </Link>

      <button
        type="button"
        className={`fh-product-wish ${isSaved ? 'saved' : ''}`}
        onClick={() => store.toggleWishlist(product.id)}
        aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
      >
        <Icon
          name="heart"
          size={15}
          color={isSaved ? '#E8531E' : '#58635B'}
          strokeWidth={isSaved ? 2.2 : 1.75}
        />
      </button>

      <div className="fh-product-body">
        <div className="fh-product-fresh-row">
          <span className="fh-freshness-tag">
            <Icon name="clock-eta" size={11} />
            {product.freshnessTag}
          </span>
          <span
            className={`fh-diet-dot ${product.isVeg ? '' : 'nonveg'}`}
            title={product.isVeg ? 'Vegetarian' : 'Non-vegetarian'}
          />
        </div>

        <Link to={`/product/${product.id}`}>
          <h3 className="fh-product-title">{product.name}</h3>
        </Link>

        <div className="fh-product-unit">
          <span>{primaryVariant.label}</span>
          {!compact && (
            <span className="fh-rating-inline">
              <Icon name="star" size={11} color="#BD7E14" />
              {product.rating.toFixed(1)}
            </span>
          )}
        </div>

        <div className="fh-product-foot">
          <div className="fh-price-stack">
            <span className="fh-price-now">{formatPrice(primaryVariant.price)}</span>
            {primaryVariant.mrp > primaryVariant.price && (
              <span className="fh-price-mrp">{formatPrice(primaryVariant.mrp)}</span>
            )}
          </div>

          {outOfStock ? (
            <button
              type="button"
              className="fh-btn fh-btn-sm fh-btn-outline"
              onClick={() => store.requestRestock(product.id)}
            >
              {isRestockSet ? t.home.notified : t.home.notifyMe}
            </button>
          ) : qty > 0 ? (
            <div className="fh-stepper" aria-label={`Quantity for ${product.name}`}>
              <button
                type="button"
                onClick={() => store.decrementCartItem(product.id, primaryVariant.id)}
                aria-label="Decrease quantity"
              >
                <Icon name="minus" size={14} strokeWidth={2.2} />
              </button>
              <span className="fh-stepper-qty">{qty}</span>
              <button
                type="button"
                onClick={() => store.addToCart(product.id, primaryVariant.id, 1)}
                aria-label="Increase quantity"
              >
                <Icon name="plus" size={14} strokeWidth={2.2} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="fh-add-btn"
              onClick={() => store.addToCart(product.id, primaryVariant.id, 1)}
            >
              {t.home.add}
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
