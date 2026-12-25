import type { Icon } from '@phosphor-icons/react';
import { Carrot, Cheese, Coffee, Cookie, Egg, Fish, Grains, Leaf, Package, Pepper, SprayBottle } from '@phosphor-icons/react/dist/ssr';

const ICONS: Record<string, Icon> = { Carrot, Fish, Egg, Cheese, Grains, Pepper, Cookie, Coffee, Leaf, SprayBottle };

/** The category's icon by name (see `Category.icon`). Used as the photo fallback. */
export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const Glyph = ICONS[name] ?? Package;
  return <Glyph className={className} aria-hidden="true" />;
}
