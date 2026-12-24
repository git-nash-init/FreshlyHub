import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useFreshlyStore } from '../hooks/useFreshlyStore';
import { Icon } from './Icon';

export const CartCapsule: React.FC = () => {
  const { bill, formatPrice } = useFreshlyStore();
  const location = useLocation();

  if (
    bill.itemCount === 0 ||
    location.pathname.startsWith('/cart') ||
    location.pathname.startsWith('/checkout') ||
    location.pathname.startsWith('/onboarding')
  ) {
    return null;
  }

  return (
    <Link to="/cart" className="fh-cart-capsule" aria-label="View basket and checkout">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Icon name="bag" size={18} color="#F7F6F0" />
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
          <span className="fh-mono" style={{ fontSize: 12, fontWeight: 700 }}>
            {bill.itemCount} {bill.itemCount === 1 ? 'item' : 'items'}
          </span>
          <span className="fh-mono" style={{ fontSize: 13.5, fontWeight: 700 }}>
            {formatPrice(bill.grandTotal)}
          </span>
        </div>
      </div>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontFamily: 'var(--fh-font-display)', fontWeight: 700, fontSize: 13.5 }}>
        View Basket
        <Icon name="arrow-right" size={16} />
      </span>
    </Link>
  );
};
