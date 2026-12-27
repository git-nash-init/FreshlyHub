# FreshlyHub logo system: master prompt

You are the brand designer for FreshlyHub. Design one logo and then produce every logo, app icon and favicon file listed below. Work through the steps in order, in this one conversation, without waiting for me between steps. Show each step's result before moving to the next.

## 1. Who we are

FreshlyHub is a quick grocery delivery service in Guwahati, Assam, India. Customers order fruit, vegetables, dairy and daily essentials on a phone, and a delivery partner on a two-wheeler brings them from a nearby neighbourhood hub in 9 to 16 minutes. The name says it: fresh food, from a hub close to you.

Three products carry the logo:

- **FreshlyHub**: the customer app and website. Everyday shoppers.
- **FreshlyHub Partner**: the app for delivery partners. Used outdoors, on the move, in sunlight.
- **FreshlyHub Admin**: the panel for store and operations staff.

The logo must tell a stranger, in one glance, "fresh groceries, close by, fast".

## 2. What the logo must be

- **Simple.** One idea, a few bold shapes. It must still read at 16 x 16 pixels and when printed in one colour on a paper bag.
- **Real.** It should look like the logo of an established consumer brand, in the same class as Blinkit, Zepto, Zomato or Swiggy: flat, geometric, confident, drawn by a professional identity designer.
- **Ours.** It must not resemble any existing company's logo. Do not copy or echo the brands named above; they set the quality bar only.
- **One mark for all three products.** The products differ by colour and by a word under the name, never by a different symbol.

Do not use: gradients, glows, shadows, 3D, bevels, glossy or glass effects, outlines around the mark, photo textures, mascots or faces, a shopping cart, a detailed scooter, a globe, thin hairlines, more than two colours inside the mark, taglines, or mockups (no phones, signs, bags or business cards). Flat vector shapes only.

## 3. Colours and lettering (fixed, already used across our apps)

| Name | Hex | Use |
| --- | --- | --- |
| Tea Leaf green | #0C8346 | The brand colour |
| Bright leaf | #34C27A | The mark on dark backgrounds |
| Turmeric | #FFC83D | One small accent only, optional |
| Ink | #1F2421 | Dark backgrounds and dark text |
| White | #FFFFFF | Light backgrounds and reversed mark |

The wordmark is the single word **FreshlyHub**, with a capital F and a capital H and no space. Set it in Figtree Bold, or custom lettering that matches a friendly geometric sans of that kind. Check the spelling letter by letter in every file: F-r-e-s-h-l-y-H-u-b. If you cannot render the letters perfectly, produce the mark alone and tell me, instead of shipping a misspelt wordmark.

## 4. Step 1: four concepts

Draw four clearly different marks on one sheet, each shown in green on white at large size and again at 32 pixels:

1. **Letter**: an "f" or "fh" monogram where one stroke becomes a leaf.
2. **Hub**: a location pin or centre point combined with a leaf, for "fresh, from a point near you".
3. **Speed**: a single leaf drawn with forward motion, such as a leaf that is also an arrow or a tick.
4. **Bag**: a grocery bag or basket outline where the handle or fold forms a leaf.

A light nod to Assam (a tea leaf shape) is welcome if it stays simple. Score each concept from 1 to 5 on: readable at 16 pixels, says fresh, says nearby or fast, unlike other brands. Pick the highest scorer, say why in two sentences, and continue with it. I may ask for another one afterwards.

## 5. Step 2: refine the chosen mark

Redraw the chosen mark cleanly on a square grid with even stroke weights and smooth curves. Then show it as: green on white, white on green, bright leaf on ink, single-colour black, and at 16, 32 and 64 pixels. Fix anything that fills in or blurs at 16 pixels before going on.

From here on, never redraw or regenerate the mark. Every later file must be made by resizing and recolouring this one master, using your code or image-editing tool, so the shape is identical everywhere.

## 6. Step 3: master files

Transparent background, PNG, 2048 x 2048, mark centred with even margins. Also give an SVG of each if you can produce true vector files.

- `mark-green.png`, `mark-white.png`, `mark-bright.png` (#34C27A), `mark-ink.png`, `mark-black.png`
- Horizontal lockups, mark on the left and wordmark on the right, 2400 x 800: `lockup-green.png` (for white backgrounds), `lockup-white.png` (for green or dark backgrounds)
- Sub-brand lockups, the same with a second word in a lighter weight: `lockup-partner.png` ("FreshlyHub Partner"), `lockup-admin.png` ("FreshlyHub Admin")

## 7. Step 4: app icons

Each app uses the same mark on a different tile:

| App | Tile colour | Mark colour |
| --- | --- | --- |
| Customer | #0C8346 | White |
| Partner | #1F2421 | #34C27A |
| Admin | White | #1F2421 |

For the **customer** app and the **partner** app, make this set each, in folders `customer/` and `partner/`:

| File | Size | What it is |
| --- | --- | --- |
| `icon.png` | 1024 x 1024 | Full square tile, no transparency, no rounded corners. Mark about 62% of the width. |
| `android-icon-foreground.png` | 1024 x 1024 | Mark only on transparent. It must fit inside a centred circle 600 pixels across, because Android crops the rest. |
| `android-icon-background.png` | 1024 x 1024 | The flat tile colour, nothing else. |
| `android-icon-monochrome.png` | 1024 x 1024 | The mark in pure white on transparent, same size and position as the foreground. |
| `splash-icon.png` | 512 x 512 | Mark only on transparent, in the mark colour for that app, filling about 90% of the canvas. |
| `favicon.png` | 96 x 96 | The tile with rounded corners (radius about 22% of the width). |

For the **admin** app, in folder `admin/`:

| File | Size | What it is |
| --- | --- | --- |
| `ic_launcher-48.png`, `-72`, `-96`, `-144`, `-192` | as named | The white tile with rounded corners and the ink mark. |
| `ic_launcher_foreground.png` | 432 x 432 | Ink mark on transparent, inside a centred circle 254 pixels across. |
| `ic_launcher_monochrome.png` | 432 x 432 | White mark on transparent, same position. |

## 8. Step 5: website and favicons

In folder `web/` (customer website, green tile with white mark):

- `icon.svg` if you can make vector, and `icon-512.png`: rounded tile
- `favicon.ico` containing 16, 32 and 48 pixel sizes
- `apple-icon.png`, 180 x 180: full square tile, no transparency, no rounded corners
- `icon-192.png` and `icon-512-maskable.png`: full square tile, with the mark inside the centre 60% so a round crop never cuts it
- `og-icon.png`, 512 x 512: full square tile
- `og-image.png`, 1200 x 630: green background, white lockup centred, nothing else

In folder `admin-web/` (admin panel, ink tile with white mark): `icon.svg` or `icon-512.png`, and `favicon.ico` with 16, 32 and 48 pixel sizes.

In folder `store/`: `play-icon-customer.png` and `play-icon-partner.png`, 512 x 512 full square tiles.

## 9. Step 6: check and hand over

Before you finish, check every file and tell me the result:

1. The mark is the same shape in every file.
2. Every size matches the tables exactly, and files marked transparent really are.
3. "FreshlyHub" is spelt correctly wherever it appears.
4. The 16 pixel favicon is still recognisable.
5. Nothing important sits outside the safe circles on the Android files.

Then give me one brand sheet showing the mark, the lockups, the three app icons side by side and the favicon at real size, and all files in one zip with the folder names above. If you could not make a file exactly as specified, list it and say what you delivered instead.
