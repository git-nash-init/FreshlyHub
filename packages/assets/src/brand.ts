/**
 * The FreshlyHub mark: two leaves and a bud rising from a turmeric dot (the hub).
 * Drawn on a 64 x 64 grid. Generated assets come from scripts/build-brand.mjs.
 */
export const MARK_VIEWBOX = '0 0 64 64';
export const MARK_PATHS = {
  leftLeaf: 'M29.4 45.2C15.6 44.6 6.4 33.6 7.6 17.6c13.2 1.2 22.6 11.6 21.8 27.6Z',
  rightLeaf: 'M34.6 45.2c13.8-.6 23-11.6 21.8-27.6-13.2 1.2-22.6 11.6-21.8 27.6Z',
  bud: 'M32 33.6c-6.2-8.4-5.6-19.8 0-28.4 5.6 8.6 6.2 20 0 28.4Z',
} as const;
export const MARK_DOT = { cx: 32, cy: 54.4, r: 4.8 } as const;
export const BRAND_NAME = 'FreshlyHub';
export const PARTNER_APP_NAME = 'FreshlyHub Partner';
