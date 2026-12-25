import { useAdminStore, type Banner, type Category, type InventoryRow, type Product } from '@freshlyhub/core';
import { moveItem } from './hooks';

const DEFAULT_REORDER_LEVEL = 12;

/*
 * The admin store has no action for these, so they write through zustand's own setState.
 * They persist exactly like the built-in actions.
 */

/**
 * Saves a product and keeps its stock rows in step: new pack sizes get a row, removed ones lose
 * theirs, a change of store moves the rows, and the in-stock switch and the count never disagree.
 */
export function saveProductWithInventory(product: Product): void {
  useAdminStore.getState().saveProduct(product);
  useAdminStore.setState((state) => {
    const others = state.inventory.filter((row) => row.productId !== product.id);
    const existing = new Map(state.inventory.filter((row) => row.productId === product.id).map((row) => [row.variantId, row]));
    const rows: InventoryRow[] = product.variants.map((variant) => {
      const row = existing.get(variant.id);
      const reorderLevel = row?.reorderLevel ?? DEFAULT_REORDER_LEVEL;
      const stock = !variant.inStock ? 0 : row && row.stock > 0 ? row.stock : reorderLevel;
      return { productId: product.id, variantId: variant.id, storeId: product.storeId, stock, reorderLevel };
    });
    return { inventory: [...others, ...rows] };
  });
}

export function moveCategory(index: number, delta: number): Category[] {
  const next = moveItem(useAdminStore.getState().categories, index, delta);
  useAdminStore.setState({ categories: next });
  return next;
}

export function moveBanner(index: number, delta: number): Banner[] {
  const next = moveItem(useAdminStore.getState().banners, index, delta);
  useAdminStore.setState({ banners: next });
  return next;
}
