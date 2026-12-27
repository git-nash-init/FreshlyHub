---
version: 2.0
name: FreshlyHub
description: A photography-led quick-commerce system for a Guwahati grocery service. White canvas, tea-leaf ink, and one brand voltage, Tea Leaf green (#0C8346), carrying every primary action. Structure follows the Airbnb DESIGN.md analysis (docs/design/reference/airbnb.DESIGN.md): modest type weights, soft radii, a single shadow tier, photos doing the heavy lifting. The identity is FreshlyHub's own: the "two leaves and a bud" mark from Assam tea plucking, Figtree type, a turmeric tag colour reserved for deals.

colors:
  primary: "#0C8346"
  primary-active: "#096B39"
  primary-disabled: "#B9DDC8"
  primary-tint: "#E7F5EC"
  deal: "#FFC83D"
  deal-ink: "#3D2C00"
  ink: "#1F2421"
  body: "#3D4340"
  muted: "#6B716D"
  muted-soft: "#959B97"
  hairline: "#DFE2DF"
  hairline-soft: "#ECEEEC"
  border-strong: "#C2C7C3"
  canvas: "#FFFFFF"
  surface-soft: "#F6F7F6"
  surface-strong: "#EEF0EE"
  surface-card: "#FFFFFF"
  on-primary: "#FFFFFF"
  error: "#C13515"
  error-tint: "#FCEBE7"
  warning: "#A8620F"
  info: "#1C5A8E"
  star-rating: "#1F2421"
  scrim: "#000000"

colors-dark:
  primary: "#34C27A"
  primary-active: "#2AA667"
  primary-disabled: "#1E4A33"
  primary-tint: "#14301F"
  deal: "#FFC83D"
  deal-ink: "#3D2C00"
  ink: "#F2F4F2"
  body: "#D3D8D4"
  muted: "#9BA39E"
  muted-soft: "#6F7772"
  hairline: "#2C322E"
  hairline-soft: "#222723"
  border-strong: "#465049"
  canvas: "#101311"
  surface-soft: "#181C19"
  surface-strong: "#202521"
  surface-card: "#181C19"
  on-primary: "#06200F"
  error: "#FF8A70"
  error-tint: "#3A1810"
  warning: "#F0B25A"
  info: "#7DB8F0"
  star-rating: "#F2F4F2"
  scrim: "#000000"

typography:
  eta-display:   { fontFamily: Figtree, fontSize: 40px, fontWeight: 700, lineHeight: 1.1,  letterSpacing: -0.8px }
  display-xl:    { fontFamily: Figtree, fontSize: 28px, fontWeight: 700, lineHeight: 1.25, letterSpacing: -0.3px }
  display-lg:    { fontFamily: Figtree, fontSize: 22px, fontWeight: 600, lineHeight: 1.25, letterSpacing: -0.3px }
  display-md:    { fontFamily: Figtree, fontSize: 20px, fontWeight: 700, lineHeight: 1.3,  letterSpacing: -0.2px }
  display-sm:    { fontFamily: Figtree, fontSize: 18px, fontWeight: 600, lineHeight: 1.3,  letterSpacing: -0.1px }
  title-md:      { fontFamily: Figtree, fontSize: 16px, fontWeight: 600, lineHeight: 1.3,  letterSpacing: 0 }
  title-sm:      { fontFamily: Figtree, fontSize: 14px, fontWeight: 600, lineHeight: 1.3,  letterSpacing: 0 }
  body-md:       { fontFamily: Figtree, fontSize: 16px, fontWeight: 400, lineHeight: 1.5,  letterSpacing: 0 }
  body-sm:       { fontFamily: Figtree, fontSize: 14px, fontWeight: 400, lineHeight: 1.45, letterSpacing: 0 }
  caption:       { fontFamily: Figtree, fontSize: 13px, fontWeight: 500, lineHeight: 1.3,  letterSpacing: 0 }
  caption-sm:    { fontFamily: Figtree, fontSize: 12px, fontWeight: 400, lineHeight: 1.3,  letterSpacing: 0 }
  badge:         { fontFamily: Figtree, fontSize: 11px, fontWeight: 600, lineHeight: 1.2,  letterSpacing: 0 }
  price:         { fontFamily: Figtree, fontSize: 15px, fontWeight: 700, lineHeight: 1.2,  letterSpacing: 0, fontVariant: tabular-nums }
  button-md:     { fontFamily: Figtree, fontSize: 16px, fontWeight: 600, lineHeight: 1.25, letterSpacing: 0 }
  button-sm:     { fontFamily: Figtree, fontSize: 14px, fontWeight: 600, lineHeight: 1.3,  letterSpacing: 0 }
  tab-label:     { fontFamily: Figtree, fontSize: 11px, fontWeight: 600, lineHeight: 1.2,  letterSpacing: 0 }

rounded:
  none: 0px
  xs: 4px
  sm: 8px
  md: 14px
  lg: 20px
  xl: 32px
  full: 9999px

spacing:
  xxs: 2px
  xs: 4px
  sm: 8px
  md: 12px
  base: 16px
  lg: 24px
  xl: 32px
  xxl: 48px
  section: 64px

components:
  button-primary:      { backgroundColor: "{colors.primary}", textColor: "{colors.on-primary}", typography: "{typography.button-md}", rounded: "{rounded.md}", height: 52px, padding: 14px 24px }
  button-primary-active: { backgroundColor: "{colors.primary-active}" }
  button-primary-disabled: { backgroundColor: "{colors.primary-disabled}" }
  button-secondary:    { backgroundColor: "{colors.canvas}", textColor: "{colors.ink}", border: "1px {colors.ink}", rounded: "{rounded.md}", height: 52px }
  button-tertiary-text: { backgroundColor: transparent, textColor: "{colors.ink}", typography: "{typography.button-sm}", textDecoration: underline }
  add-button:          { backgroundColor: "{colors.canvas}", textColor: "{colors.primary}", border: "1px {colors.primary}", rounded: "{rounded.sm}", height: 34px, minWidth: 72px, typography: "{typography.button-sm}" }
  qty-stepper:         { backgroundColor: "{colors.primary}", textColor: "{colors.on-primary}", rounded: "{rounded.sm}", height: 34px, minWidth: 72px }
  search-bar-pill:     { backgroundColor: "{colors.canvas}", rounded: "{rounded.full}", height: 52px, border: "1px {colors.hairline}", shadow: "{elevation.float}" }
  eta-pill:            { backgroundColor: "{colors.primary-tint}", textColor: "{colors.primary}", rounded: "{rounded.full}", typography: "{typography.caption}", padding: 4px 10px }
  category-tab-active: { textColor: "{colors.ink}", underline: "2px {colors.ink}" }
  category-tab-inactive: { textColor: "{colors.muted}" }
  product-card:        { backgroundColor: transparent, photoRounded: "{rounded.md}", photoAspect: "1:1", typography: "{typography.body-sm}" }
  deal-tag:            { backgroundColor: "{colors.deal}", textColor: "{colors.deal-ink}", rounded: "{rounded.xs}", typography: "{typography.badge}", padding: 3px 6px }
  floating-badge:      { backgroundColor: "{colors.canvas}", textColor: "{colors.ink}", rounded: "{rounded.full}", typography: "{typography.badge}", padding: 4px 10px, shadow: "{elevation.float}" }
  icon-button-circle:  { backgroundColor: "{colors.surface-strong}", textColor: "{colors.ink}", rounded: "{rounded.full}", size: 36px }
  cart-bar:            { backgroundColor: "{colors.primary}", textColor: "{colors.on-primary}", rounded: "{rounded.lg}", height: 56px, shadow: "{elevation.float}" }
  text-input:          { backgroundColor: "{colors.canvas}", border: "1px {colors.border-strong}", rounded: "{rounded.md}", height: 56px, focusBorder: "2px {colors.ink}" }
  sheet:               { backgroundColor: "{colors.canvas}", rounded: "{rounded.lg} top", handle: "36x4 {colors.hairline}" }
  tab-bar:             { backgroundColor: "{colors.canvas}", borderTop: "1px {colors.hairline-soft}", height: 64px, activeColor: "{colors.primary}", inactiveColor: "{colors.muted}" }
---

## Overview

FreshlyHub delivers groceries, fresh produce, fish, meat and dairy across Guwahati in minutes. The interface has one job: get a household from opening the app to a placed order with as few decisions as possible, while the photography convinces them the produce is fresh.

The canvas is **pure white** with **tea-leaf ink** (`{colors.ink}` #1F2421) for text. A single voltage, **Tea Leaf green** (`{colors.primary}` #0C8346), carries every primary action: Continue, ADD, the cart bar, the active tab. Most screens are 90% white and ink with one or two green moments. **Turmeric** (`{colors.deal}` #FFC83D) is the only second colour and it has exactly one job: marking a deal.

**Key characteristics**
- One accent colour. If two green things compete on a screen, one of them is wrong.
- Photography is the decoration. Product cards are a square photo with soft corners and plain text beneath, with no card surface, no border and no shadow.
- Soft shape language: 14px on photos, inputs and buttons, 20px on banners and sheets, full pills for search, chips and ETA.
- One shadow tier, used only on things that float: the search pill, the cart bar, badges over photos, menus.
- Modest type. Headlines sit at 20 to 28px. The one loud typographic moment is the delivery ETA.
- Ratings and stars render in ink, never yellow.

## Colors

### Brand
- **Tea Leaf** (`{colors.primary}` #0C8346): primary buttons, ADD outline and stepper fill, cart bar, active tab, links, the logo. 4.8:1 against white.
- **Tea Leaf Active** (`{colors.primary-active}` #096B39): pressed state.
- **Tea Leaf Tint** (`{colors.primary-tint}` #E7F5EC): ETA pill, selected rows, savings strips, success backgrounds.
- **Turmeric** (`{colors.deal}` #FFC83D) with **Deal Ink** (`{colors.deal-ink}` #3D2C00): discount tags, flash-deal countdown, coupon ticks. Never used for buttons or navigation.

### Surface
- **Canvas** #FFFFFF: every screen floor.
- **Surface Soft** #F6F7F6: section bands, disabled fields, skeleton base.
- **Surface Strong** #EEF0EE: circular icon buttons, chips at rest, photo placeholders.

### Text
- **Ink** #1F2421 for headlines, product names and prices. **Body** #3D4340 for long copy. **Muted** #6B716D for meta lines (pack size, distance, timestamps). **Muted Soft** #959B97 only for disabled and strikethrough MRP.

### Hairlines
- **Hairline** #DFE2DF default 1px rule. **Hairline Soft** #ECEEEC between list rows. **Border Strong** #C2C7C3 on inputs at rest.

### Semantic
- **Error** #C13515 with **Error Tint** #FCEBE7. Success reuses Tea Leaf. **Warning** #A8620F. **Info** #1C5A8E.

### Dark theme
Dark mode is a tea-garden night: canvas #101311, surfaces #181C19 and #202521, ink #F2F4F2. Tea Leaf lifts to #34C27A and takes dark text (`on-primary` #06200F) so buttons keep their contrast. Turmeric is unchanged.

## Typography

**Figtree** carries everything, at weights 400, 500, 600 and 700. There is no display face and no monospace. Prices, ETAs, OTP boxes and order numbers use Figtree with tabular figures.

| Token | Size / Weight | Use |
|---|---|---|
| `eta-display` | 40 / 700 | Minutes remaining on tracking and order success |
| `display-xl` | 28 / 700 | Onboarding headlines, web page titles |
| `display-lg` | 22 / 600 | Screen titles, product name on detail |
| `display-md` | 20 / 700 | Section heads ("Buy again") |
| `display-sm` | 18 / 600 | Sheet titles, sub-sections |
| `title-md` | 16 / 600 | Row titles, store names |
| `title-sm` | 14 / 600 | Product name on cards, labels |
| `body-md` | 16 / 400 | Reading copy, inputs |
| `body-sm` | 14 / 400 | Meta lines |
| `caption` | 13 / 500 | ETA pill, chips, helper text |
| `caption-sm` | 12 / 400 | Legal, timestamps |
| `badge` | 11 / 600 | Deal tags, floating badges |
| `price` | 15 / 700 tabular | Prices on cards |

Sentence case everywhere, including buttons. The only uppercase string in the product is the ADD button label.

## Layout

- 4px base. Screen gutters 16px on mobile, 24px on tablet, 40px on desktop (max content width 1280px).
- Section spacing: 24px between rails on mobile, 64px between bands on the website.
- Product grids: 2-up on phones (3-up inside category view beside the rail), 4-up tablet, 6-up desktop. Columns reduce; rows never reflow.
- Card gutters stay tight (12 to 16px) while bands breathe. The page reads as an open header with a dense market below.

## Elevation

One shadow definition, `elevation.float`:
`0 0 0 1px rgba(0,0,0,0.02), 0 2px 6px rgba(0,0,0,0.04), 0 4px 8px rgba(0,0,0,0.10)`.
Used on the search pill, cart bar, badges over photos, dropdowns and the desktop cart drawer. Everything else is flat. Modals sit on a 50% black scrim.

## Components

**Buttons.** `button-primary` is a 52px Tea Leaf block with 14px corners and a 600-weight label. `button-secondary` is white with a 1px ink outline. `button-tertiary-text` is underlined ink text. Pressed states darken; nothing scales or bounces except the ADD morph.

**ADD and stepper (signature).** A product starts with an outlined `add-button` ("ADD", green text on white). On tap it becomes the filled `qty-stepper` (minus, count, plus) in the same footprint, with a short spring and a light haptic. Zero returns it to ADD. It sits at the bottom-right corner of the product photo, overlapping the edge.

**Search pill.** 52px, full radius, hairline border plus the float shadow, magnifier on the left, rotating placeholder ("Search for kaji nemu"). On mobile it opens a full-screen search.

**ETA header (signature).** The top of home states the promise before anything else: "Delivery in 9 min" in `display-md`, the address beneath in `body-sm` muted with a chevron. The `eta-pill` repeats on store rows and the cart.

**Category strip.** Horizontally scrolling icon-over-label tabs. Active is ink with a 2px ink underline; inactive is muted. No pills, no fills.

**Product card.** Square photo with 14px corners; wishlist heart top-right in a 32px white circle; `deal-tag` top-left when discounted; ADD overlapping bottom-right. Beneath: pack size (muted `caption-sm`), name (`title-sm`, two lines), price row (`price` ink, MRP struck through in muted soft).

**Cart bar.** A Tea Leaf bar with 20px corners floating above the tab bar: item count and total on the left, "View cart" on the right. Appears when the cart has items.

**Inputs.** 56px, 14px corners, floating label. Focus thickens the border to 2px ink. Errors turn the border and helper text Error red and say what to fix.

**OTP input.** Six 48x56 boxes, tabular 22px digits, auto-advance, paste support.

**Sheets.** Bottom sheets with 20px top corners and a 36x4 handle. Used for filters, coupons, address picker, slot picker, variant picker.

**Tab bar.** White, hairline top, four tabs (Home, Categories, Orders, Account). Active tab is Tea Leaf with a filled icon; inactive is muted with a regular icon.

**Order timeline.** Vertical steps; completed steps are Tea Leaf dots joined by a solid line, upcoming steps are hairline rings joined by a dashed line.

**States.** Every list has a shape-matched skeleton, an empty state that offers one action, and an error state that names the cause and offers Retry. Offline shows a slim ink banner and keeps cached content visible.

## Responsive behaviour

| Name | Width | Changes |
|---|---|---|
| Mobile | < 744px | Bottom tab bar, single search pill, 2-up grid, cart bar, sheets |
| Tablet | 744 to 1128px | 4-up grid, cart as a right drawer, category rail visible |
| Desktop | > 1128px | Top nav with search pill centred, 6-up grid, persistent cart drawer on shop pages, dialogs replace sheets |

Touch targets are at least 44x44. The ADD button is 34px tall with an expanded hit area.

## Motion

Motion answers actions: ADD morph (spring, 250ms), sheet open (ease-out, 280ms), cart bar entrance (slide up, 220ms), tab icon fill swap. One orchestrated moment exists: the splash, where the mark settles into place above the wordmark. Everything respects reduced motion.

## Brand

**Mark.** A location pin whose upper edge sweeps out into a leaf tip, with the hub as the open circle at its centre. It says fresh, and from a point near you. It is one shape in one colour: white on Tea Leaf, Tea Leaf on white, the brighter green on ink. The hub is a hole, so the background shows through it. Each product wears the same mark on its own tile: Tea Leaf for the customer app and website, ink for the partner app, white for the admin app.
**Wordmark.** "FreshlyHub" in Figtree 700, ink, tight tracking. No colour split inside the word.
**Voice.** Plain and specific. "Arriving in 9 min", not "Lightning-fast delivery". Errors say what happened and what to do. No exclamation marks, no emoji.
**Apps.** Customer: Tea Leaf icon, white mark. Delivery partner: ink icon, Tea Leaf mark. Admin: white icon, ink mark.
