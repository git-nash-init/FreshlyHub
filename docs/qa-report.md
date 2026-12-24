# FreshlyHub 2.0: Wave 4 QA, Security, Anti-AI UI & Cross-Platform Audit Report

- **Auditor:** `qa-auditor` (Read-only audit; no source files modified)
- **Scope:** `packages/`, `apps/web/`, `apps/mobile/`, `.env.example`, `docs/design/`
- **Date:** 2026-12-24
- **Overall Verdict:** **PASS WITH MINOR FIXES** — 2 real `window.confirm()` browser dialog violations to replace with in-app modals, 1 legacy comment reference (`com.ujudebug.freshly_hub`), plus mobile `isSafeUrl` / `tel:` hardening and post-install `tsc` + `vite build` verification.

---

## Executive Summary & Blockers

| # | Severity | Area | Location | Issue & Recommended Fix |
|---|----------|------|----------|-------------------------|
| 1 | **MEDIUM (Fix before build)** | Anti-AI / UX | `apps/web/src/pages/AddressesPage.tsx:101` | Uses native `window.confirm('Delete this saved address?')`. Replace with an in-app confirmation modal. |
| 2 | **MEDIUM (Fix before build)** | Anti-AI / UX | `apps/web/src/pages/ProfileSettingsLegalPage.tsx:194` | Uses native `window.confirm('Request account deletion? ...')`. Replace with an in-app confirmation modal. |
| 3 | **LOW (Security hardening)** | Security | `apps/mobile/app/(tabs)/index.tsx:431`, `compare.tsx:132`, `legal/[slug].tsx:142`, `product/[id].tsx:232,307`, `wishlist.tsx:110`, `src/components/ProductCard.tsx:141` | Remote `<Image source={{ uri }} />` does not guard URLs with `isSafeUrl()`. Add a shared mobile `SafeImage` wrapper calling `isSafeUrl()` before live API data is connected. |
| 4 | **LOW (Security hardening)** | Security | `apps/mobile/app/orders/[id]/track.tsx:109` | `Linking.openURL('tel:' + phone.replace(/\s+/g, ''))` only strips whitespace. Strip to `[^+\d]` (`phone.replace(/[^+\d]/g, '')`). |
| 5 | **LOW (Cleanup)** | Legacy purge | `packages/shared/src/types.ts:3` | Header comment references legacy APK ID `(com.ujudebug.freshly_hub)`. Scrub to keep v2 source free of legacy vendor strings. |
| 6 | **LOW (Style polish)** | Tokens | `apps/web/src/pages/OnboardingPage.tsx:175` | Hardcoded `borderRadius: 99`. Use `var(--fh-radius-pill)` if pill/dot indicator or token radius (`8px–14px`) otherwise. |
| 7 | **INFO (Pending)** | Build & Typecheck | Workspace root / apps / packages | `node_modules` not installed in this environment. Run workspace install, `tsc --noEmit`, `vite build`, and dependency audit (`pnpm audit` / `npm audit`). |

---

## 1. Environment Variables Naming Rule

- **Status:** **PASS (0 violations)**
- Checked `.env.example`, `apps/web/vite.config.ts`, `packages/`, `apps/web/`, `apps/mobile/`, and `docs/design/` for `VITE_`, `NEXT_PUBLIC_`, `NUXT_PUBLIC_`, and `PUBLIC_`.
- **`.env.example` keys:** `API_BASE_URL`, `SITE_URL`, `MEDIA_BASE_URL`, `MAPS_PROVIDER_KEY` (empty), `PAYMENT_GATEWAY_MODE`, `APP_ENV`, `DEFAULT_LOCALE`, `DEFAULT_CURRENCY`.
- **`apps/web/vite.config.ts:12`:** Explicitly bridges safe keys via `envPrefix: ['API_', 'SITE_', 'MEDIA_', 'APP_', 'DEFAULT_', 'PAYMENT_']`.
- The only 4 regex hits occur inside the documentation comment at `.env.example:2` stating those prefixes are forbidden.

---

## 2. 20-Item Security Checklist

| # | Check | Status | Evidence |
|---|-------|--------|----------|
| 1 | SQL injection (parameterized queries) | `BACKEND-PENDING (contract documented)` | Frontend-only repo; no SQL queries in client code. |
| 2 | XSS protection (escaping / sanitization) | **PASS** | Zero `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `document.write`, `eval`, or `new Function`. `sanitizeText()` used in `freshlyStore.ts` and 6 web/mobile screens. `escapeHtml()` exported in `packages/shared/src/utils/validators.ts:320`. |
| 3 | CSRF protection | `BACKEND-PENDING (contract documented)` | No mutating live HTTP API client yet. |
| 4 | File upload validation (MIME/ext/size/count) | **PASS** | `validateUploadFiles()` (`validators.ts:255`) enforces `image/jpeg`, `image/png`, `image/webp`, matching extensions, max 5 MB/file, max 5 files. Used in web `OrdersAndTrackPage.tsx`, `ProductDetailPage.tsx` and mobile `(tabs)/orders.tsx`, `inbox.tsx`, `support.tsx`. |
| 5 | BOLA / IDOR authorization | `BACKEND-PENDING (contract documented)` | Enforced server-side when API connects. |
| 6 | Rate limiting on APIs & auth | `BACKEND-PENDING (contract documented)` | Enforced server-side/gateway. |
| 7 | Secure JWT secrets & short expiry | `BACKEND-PENDING (contract documented)` | No JWT minting or secrets in client code. |
| 8 | Keep API secrets server-side | **PASS** | Zero hardcoded PATs (`ghp_`, `github_pat_`), AWS/Google/OpenAI keys, private keys, or credential literals. `MAPS_PROVIDER_KEY` is blank in `.env.example`. |
| 9 | Password hashing (Argon2 / bcrypt) | `BACKEND-PENDING (contract documented)` | Client validates password strength via `validatePasswordStrength()` only. |
| 10 | Multi-factor authentication (MFA) | `BACKEND-PENDING (contract documented)` | OTP UI flow exists; server verification pending. |
| 11 | Strict CORS settings | `BACKEND-PENDING (contract documented)` | Zero insecure `http://` external origins in client code. |
| 12 | No auth tokens in `localStorage` / `AsyncStorage` | **PASS** | Zero `localStorage`, `sessionStorage`, or `AsyncStorage` read/write calls anywhere in `packages/` or `apps/`. |
| 13 | Server-side permission enforcement | `BACKEND-PENDING (contract documented)` | Never trust client role flags once backend attaches. |
| 14 | Row-level security (RLS) | `BACKEND-PENDING (contract documented)` | Database layer not yet provisioned. |
| 15 | Webhook signature verification | `BACKEND-PENDING (contract documented)` | Payment/delivery webhooks run server-side. |
| 16 | SSRF & unsafe URL blocking | **PASS (Web) / HARDEN (Mobile)** | `isSafeUrl()` (`validators.ts:344`) blocks `javascript:`, `data:`, `vbscript:` and protocol-relative URLs. Enforced in `apps/web/src/components/SafeImage.tsx:25` (the sole `<img>` tag on web). Mobile should also wrap `<Image source={{ uri }}>` with `isSafeUrl()` (see Issue #3) and tighten `tel:` sanitization at `track.tsx:109` (Issue #4). |
| 17 | Source maps disabled in prod builds | **PASS** | `apps/web/vite.config.ts:33` sets `sourcemap: false`. |
| 18 | Default creds / admin passwords | **PASS (Client) / `BACKEND-PENDING`** | No default admin credentials in source. |
| 19 | Keep PII / tokens out of logs | **PASS** | Zero `console.log`/`debug`/`info`/`warn`/`error` calls in source code. |
| 20 | Dependency vulnerability audit | **PENDING (Post-install)** | `node_modules` absent; run `pnpm audit` / `npm audit` after installing dependencies. |

---

## 3. 30 Anti-AI UI Mistakes Audit

| Rule Check | Status | Details |
|------------|--------|---------|
| No Lucide icon imports | **PASS** | 0 imports; 4 text hits are comments/docs stating "No Lucide". `@freshlyhub/icons` ships **74 bespoke 24×24 SVG icons** (`1.75px` stroke). |
| No Inter / Geist / Space Grotesk fonts | **PASS** | 0 CSS/RN declarations (3 hits are exclusion notes in `docs/design/DESIGN.md:46`). Uses **Outfit** (display), **Plus Jakarta Sans** (body), **JetBrains Mono** (mono). |
| No em dashes (`—`, `&mdash;`, `&#8212;`, `\u2014`) | **PASS** | 0 matches across code, markdown, and SVGs. |
| No pure `#fff` / `#ffffff` glare | **PASS** | 0 `#fff`/`#ffffff` values in CSS, TSX, `brand.ts`, or all 12 SVGs in `docs/design/assets/`. Canvas `#F7F6F0`, surface `#FDFCF9`. (Single regex hit is a CSS comment at `apps/web/src/styles/app.css:3`.) |
| No harsh multi-stop gradients | **PASS** | Only gradient is the subtle warm skeleton shimmer (`--fh-surface-sunken` -> `--fh-surface-tint` -> `--fh-surface-sunken`) at `packages/design-tokens/src/tokens.css:240`. |
| No emoji icons in UI chrome | **PASS** | 0 matches in source code. |
| No `alert()` / `confirm()` browser dialogs | **FAIL (2 web hits)** | **Fix:** `apps/web/src/pages/AddressesPage.tsx:101` (`window.confirm`) and `apps/web/src/pages/ProfileSettingsLegalPage.tsx:194` (`window.confirm`). Note: `apps/mobile/app/addresses.tsx:134` uses React Native's native `Alert.alert`, which is platform-native mobile UX (not a browser dialog). |
| No bento grids / frosted blur soup / purple palettes | **PASS** | 0 `backdrop-filter`, 0 purple hexes, 0 bento layouts (1 comment hit in `app.css:3`). |
| No `"It's not X, it's Y"` cliches | **PASS** | 0 matches. |
| No sparkle / magic-wand tropes | **PASS** | Icon `sparkle-free-badge` is documented as an octagonal harvest seal (`icons.ts:416`). |
| Motion restraint | **PASS (Note)** | `apps/mobile/src/components/ProductCard.tsx:54` defines `pulseStepper()` (verify it triggers only on tap feedback, not continuous idle animation). |
| Crisp radii (avoid pillowy shapes) | **PASS (1 note)** | Tokens enforce 8–14px; `pill: 9999` reserved for badges/capsules. Inline `borderRadius: 99` at `apps/web/src/pages/OnboardingPage.tsx:175` should reference token CSS var. |
| Real Terms of Service & Privacy Policy | **PASS** | `packages/shared/src/data/content.ts` defines real docs for `terms-of-service`, `privacy-policy`, `refund-policy`, `return-policy`, `cancellation-policy`, and `about-freshlyhub`. Routed on both web (`/legal/:slug`) and mobile (`/legal/[slug]`, with `normalizeTab` aliasing `terms`/`privacy`). |

---

## 4. 10 Mandatory UI States Coverage

| # | State | Web (`apps/web/src/components/StateViews.tsx`) | Mobile (`apps/mobile/src/components/StateViews.tsx`) | Status |
|---|-------|-----------------------------------------------|------------------------------------------------------|--------|
| 1 | Empty | `EmptyStateCard` (`CartPage`, `CategoriesPage`, `CheckoutPage`, `WishlistComparePage`, `AppShell` preview) | `EmptyStateView` (14 screens + `UiStateDrawer`) | **PASS** |
| 2 | Loading (Skeletons) | `ProductGridSkeleton`, `PdpSkeleton`, `CartSkeleton`, `TrackingSkeleton` | `LoadingStateView` + `ProductGridSkeleton` (`Skeletons.tsx`, 4 screens + drawer) | **PASS** |
| 3 | Error | `ErrorStateCard` (with Retry + Support) | `ErrorStateView` (with Retry + Support) | **PASS** |
| 4 | No Internet | `OfflineBanner` (`AppShell.tsx`, preserves cached UI) | `OfflineBanner` (`UiStateDrawer.tsx`, preserves cached UI) | **PASS** |
| 5 | Slow Network | `SlowNetworkBar` (progress bar + Lite Mode toggle) | `SlowNetworkBar` (animated progress + Lite Mode toggle) | **PASS** |
| 6 | No Search Results | `NoSearchResultsCard` (`SearchPage.tsx`, fuzzy suggestions) | `NoResultsView` (`search`, `categories`, `brands`, chip suggestions) | **PASS** |
| 7 | Permission Denied | `PermissionDeniedModal` (explains why + manual pincode fallback) | `PermissionDeniedCard` (`(onboarding)/location.tsx` + drawer) | **PASS** |
| 8 | Session Expired | `SessionExpiredModal` (saved draft snapshot + 1-click restore) | `SessionExpiredModal` (mounted globally in `app/_layout.tsx` + draft snapshot) | **PASS** |
| 9 | Form Validation | `FieldError` (inline micro-guidance across 8 pages/modals) | `InlineFieldError` (inline micro-guidance across 11 screens) | **PASS** |
| 10 | Success | `SuccessStateCard` (reference ID + clipboard copy) | `SuccessStateCard` (reference ID across 5 screens + drawer) | **PASS** |

---

## 5. Catalog, Route Integrity & Legacy Strings

- **Web routes (`apps/web/src/App.tsx`):** 29 explicit routes + `*` fallback (30 total). **76** navigation references scanned — **0 unmatched routes**.
- **Mobile routes (`apps/mobile/app/`):** 29 screen files (+ 4 `_layout.tsx` files = 33 TSX files). **70** `router.push` / `router.replace` / `<Link>` / `<Redirect>` references scanned — **0 unmatched routes**.
  - Verified `/legal/terms` (`apps/mobile/app/(tabs)/account.tsx:129`, `apps/mobile/app/settings.tsx:363`) and `/legal/blog` (`account.tsx:450`) resolve cleanly via `normalizeTab()` in `apps/mobile/app/legal/[slug].tsx`.
- **Legacy string purge:**
  - `6valley`: **0 hits**.
  - `ujudebug` / `freshly_hub`: **1 comment-only hit** at `packages/shared/src/types.ts:3` (`com.ujudebug.freshly_hub`). Flagged as Issue #5.

---

## 6. Cross-Package Imports & Build Readiness

- **Workspace export verification:** Checked **78** import statements across `apps/web/`, `apps/mobile/`, and `packages/` importing from `@freshlyhub/shared`, `@freshlyhub/icons`, and `@freshlyhub/design-tokens` (including `@freshlyhub/design-tokens/tokens.css`).
- **Missing or type-mismatched symbols:** **0**.
- **Icon registry:** `ICON_NAMES` contains **74** unique bespoke icons.
- **TypeScript / Build execution:** `node_modules` are not installed in workspace root, `apps/web`, `apps/mobile`, or `packages/*`. After installing packages, run:
  1. `typecheck` in `apps/web` and `apps/mobile` (`tsc --noEmit`)
  2. `build` in `apps/web` (`vite build`)
  3. Dependency audit (`pnpm audit` or `npm audit`)

---

*Note: External Unsplash image URLs exist in `packages/shared/src/data/catalog.ts` and `content.ts` (seed data); all are HTTPS and guarded by `SafeImage` on web (with graceful fallback in Lite Mode or on error).*
