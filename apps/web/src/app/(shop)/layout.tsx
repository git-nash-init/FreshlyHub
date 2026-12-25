import type { ReactNode } from 'react';
import { ShopShell } from '@/components/shop/ShopShell';

/** Everything under the shop shares one header, cart drawer, location dialog, footer and mobile nav. */
export default function ShopLayout({ children }: { children: ReactNode }) {
  return <ShopShell>{children}</ShopShell>;
}
