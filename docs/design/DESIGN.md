# FreshlyHub 2.0: Design System (`DESIGN.md`)

Aesthetic direction: **Fresh Harvest Editorial**
Product category: Hyperlocal quick-commerce grocery, fish, meat, dairy, staples, and local Assam specialty delivery (Blinkit, Zepto, and Zomato-tier utility paired with warm editorial craft).

## 1. Visual Principles

- Warm cream-ivory paper surfaces instead of glaring pure white.
- Deep botanical forest (`#0B4631`) anchors navigation, primary actions, and brand trust.
- Leaf green (`#2D8A56`) signals freshness, active hubs, savings, and live delivery status.
- Harvest vermilion (`#E8531E`) is reserved strictly for urgency: flash deals, discount badges, live rider pin, and high-priority CTAs.
- Zero purple/black palettes, zero neon/pastel hues, zero harsh multi-stop gradients, zero bento grids, zero frosted blur soup, zero Lucide icons, zero em dashes in UI copy, zero emoji icons.

## 2. Color Tokens

### Light Theme (Default)

| Role | Token | Hex |
| --- | --- | --- |
| App Canvas | `--fh-canvas` | `#F7F6F0` |
| Card / Elevated Surface | `--fh-surface` | `#FDFCF9` |
| Raised Surface | `--fh-surface-raised` | `#FAF9F4` |
| Sunken Input / Rail | `--fh-surface-sunken` | `#EFECE3` |
| Hairline Border | `--fh-border` | `#E3DFD3` |
| Strong Border | `--fh-border-strong` | `#CFCAB8` |
| Primary Ink | `--fh-ink` | `#141A16` |
| Secondary Ink | `--fh-ink-secondary` | `#3A443D` |
| Muted Ink | `--fh-ink-muted` | `#58635B` |
| Brand Primary (Forest) | `--fh-forest` | `#0B4631` |
| Freshness (Leaf) | `--fh-leaf` | `#2D8A56` |
| Accent (Vermilion) | `--fh-vermilion` | `#E8531E` |
| Success | `--fh-success` | `#2D8A56` |
| Warning | `--fh-warning` | `#A8620F` |
| Danger | `--fh-danger` | `#B42A26` |
| Info | `--fh-info` | `#1C5A6E` |

### Dark Theme (`[data-theme="dark"]`)

Deep botanical night (`#0F1612` canvas, `#16201A` surface, `#28382F` border, `#F2F0E8` ink, `#3EA368` forest primary, `#4EB378` leaf, `#F06A38` vermilion). Zero purple-black tones.

## 3. Typography

- **Display / Headings:** `Outfit` (fallback `Cabinet Grotesk`, weights 600, 700, 800, tracking `-0.02em` to `-0.03em`)
- **Body / UI:** `Plus Jakarta Sans` (weights 400, 500, 600, 700)
- **Data / Tabular (Prices, OTP, Order IDs, ETAs):** `JetBrains Mono` (`font-variant-numeric: tabular-nums`)
- Strictly excluded fonts: Inter, Geist, Space Grotesk.

## 4. Layout, Grid, Radii & Elevation

- **Spacing:** Strict `4px` base grid (`4, 8, 12, 16, 20, 24, 32, 40, 48, 64`).
- **Radii:** Crisp architectural range of `8px` (`sm`), `10px` (`md`), `12px` (`lg`), and `14px` (`xl`). Pill radius (`9999px`) is limited to compact ETA chips, status badges, and the floating cart capsule.
- **Shadows:** Subtle warm-tinted ink shadows (`rgba(20, 26, 22, 0.04..0.10)`). No heavy black drop shadows.
- **Desktop Web Shell:** Sticky `68px` top bar (Logo, Location/Hub ETA selector, Live Search bar, Orders/Wallet/Theme/Lang, Account) + Storefront main canvas + persistent `348px` right Cart Rail.
- **Mobile App Shell:** `58px` location header + scrollable editorial feed + floating Forest Cart Capsule above crisp `64px` 4-5 tab bottom navigation.

## 5. Brand Identity & Iconography

- **Emblem:** Minimalist geometric folded leaf arc sculpted into a delivery hub pin with a sweeping negative-space speed ribbon and a vermilion (`#E8531E`) hub locator dot.
- **Wordmark:** `Freshly` (ink) + `Hub` (forest) in Outfit Bold (`-0.03em`).
- **Icons:** `@freshlyhub/icons` provides 74 custom framework-agnostic `24x24` SVG icons (`1.75px` stroke, rounded caps and joins). Zero Lucide dependencies.

## 6. Signature Interaction Patterns

1. **Instant `ADD` -> Quantity Stepper:** Product cards morph from a crisp outlined `ADD` button into a Forest `- [qty] +` stepper with tactile spring easing (`cubic-bezier(0.22, 1.15, 0.36, 1)`).
2. **ETA Pill & Hub Trust Bar:** Persistent neighborhood hub name with live delivery ETA (e.g., `Guwahati Club · 12 min`) displayed in mono tabular figures.
3. **Floating Cart Capsule (Mobile):** High-contrast `#0B4631` capsule summarizing item count, savings, subtotal, and one-tap jump to Cart.
4. **10 Mandatory UI States:** Empty, Loading (shape-matched warm skeletons), Error (cause + exact fix), No Internet (cached content kept visible), Slow Network (progress bar + Lite Mode), No Search Results (typo suggestions + alternatives), Permission Denied (clear reason + manual fallback), Session Expired (draft preservation + 1-click restore), Form Validation (inline micro-guidance), and Success (confirmation + reference number + next step).

## 7. Motion & Accessibility

- Respects `prefers-reduced-motion` across all CSS keyframes and spring transitions.
- Contrast targets WCAG AA (`>= 4.5:1` for body text, `>= 3:1` for large text and interactive boundaries).
- Minimum touch target size: `44px x 44px` on mobile and desktop icon buttons.
- Keyboard focus rings use `2px solid #0B4631` (or `#4EB378` in dark mode) with `2px` offset.
