'use client';

import { formatPrice, pluralize, useCartBill, type Product } from '@freshlyhub/core';
import { ProductCard, useHydrated, useToast, type ProductCardProps } from '@freshlyhub/ui-web';
import { usePathname } from 'next/navigation';
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { CartDrawer } from './CartDrawer';
import { LocationDialog } from './LocationDialog';
import { PackSizeDialog } from './PackSizeDialog';

interface ShopUi {
  openCart: () => void;
  closeCart: () => void;
  openLocation: () => void;
  /** Opens the pack-size chooser for a product with several variants. */
  chooseOptions: (product: Product) => void;
  /** Confirms a back-in-stock request for a sold-out product. */
  notifyWhenBack: (product: Product) => void;
}

const ShopContext = createContext<ShopUi | null>(null);

/** Shop-wide dialogs (cart drawer, location picker, pack-size chooser). Mounted once in the shop layout. */
export function ShopProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const toast = useToast();
  // The drawer remembers the page it was opened on, so following a link inside it closes it without an effect.
  const [cartPath, setCartPath] = useState<string | null>(null);
  const [locationOpen, setLocationOpen] = useState(false);
  const [optionsFor, setOptionsFor] = useState<Product | null>(null);
  // Left the page with the drawer open (Back, for example): forget it, so returning does not reopen it.
  if (cartPath !== null && cartPath !== pathname) setCartPath(null);

  const openCart = useCallback(() => setCartPath(pathname), [pathname]);
  const closeCart = useCallback(() => setCartPath(null), []);
  const openLocation = useCallback(() => setLocationOpen(true), []);
  const closeLocation = useCallback(() => setLocationOpen(false), []);
  const chooseOptions = useCallback((product: Product) => setOptionsFor(product), []);
  const closeOptions = useCallback(() => setOptionsFor(null), []);
  const notifyWhenBack = useCallback(
    (product: Product) => toast(`We will tell you when ${product.name} is back in stock.`, { tone: 'success' }),
    [toast],
  );

  const value = useMemo<ShopUi>(
    () => ({ openCart, closeCart, openLocation, chooseOptions, notifyWhenBack }),
    [openCart, closeCart, openLocation, chooseOptions, notifyWhenBack],
  );

  return (
    <ShopContext.Provider value={value}>
      {children}
      <CartAnnouncer />
      <CartDrawer open={cartPath !== null && cartPath === pathname} onClose={closeCart} />
      <LocationDialog open={locationOpen} onClose={closeLocation} />
      <PackSizeDialog product={optionsFor} onClose={closeOptions} />
    </ShopContext.Provider>
  );
}

/** One polite live region for the whole shop, so cart changes are announced once however many cart buttons are on screen. */
function CartAnnouncer() {
  const hydrated = useHydrated();
  const bill = useCartBill();
  return (
    <p className="sr-only" aria-live="polite" aria-atomic="true">
      {!hydrated ? '' : bill.itemCount === 0 ? 'Your cart is empty.' : `Cart: ${pluralize(bill.itemCount, 'item')}, ${formatPrice(bill.itemTotal)}.`}
    </p>
  );
}

/** Controls for the shop-wide dialogs. Only works under the shop layout. */
export function useShop(): ShopUi {
  const value = useContext(ShopContext);
  if (!value) throw new Error('useShop must be used inside the (shop) layout.');
  return value;
}

/**
 * Props to spread on a kit `ProductCard` or `AddButton`: `onOptions` opens the pack-size chooser,
 * `onNotify` confirms a back-in-stock request. Outside the shop layout it falls back to adding the first pack size.
 */
export function useProductOptions(): { onOptions?: (product: Product) => void; onNotify: (product: Product) => void } {
  const shop = useContext(ShopContext);
  const toast = useToast();
  return useMemo(
    () => ({
      onOptions: shop?.chooseOptions,
      onNotify: shop?.notifyWhenBack ?? ((product: Product) => toast(`We will tell you when ${product.name} is back in stock.`, { tone: 'success' })),
    }),
    [shop, toast],
  );
}

/** The kit product card wired to the pack-size chooser and the notify toast. Use this everywhere in the shop. */
export function ShopProductCard(props: Omit<ProductCardProps, 'onOptions' | 'onNotify'>) {
  const options = useProductOptions();
  return <ProductCard {...props} {...options} />;
}
