# FreshlyHub 2.0

Groceries in minutes across Guwahati. This repository holds the complete front end: four apps on one shared design system and one shared mock data layer.

| App | Folder | What it is | Tech |
| --- | --- | --- | --- |
| Customer app | `apps/customer` | Android and iOS shopping app (`com.freshlyhub.app`) | Expo SDK 58, React Native, expo-router |
| Delivery partner app | `apps/rider` | Android and iOS app for riders (`com.freshlyhub.rider`) | Expo SDK 58, React Native, expo-router |
| Website and web app | `apps/web` | Marketing site at `/`, shopping web app at `/shop` | Next.js 16, Tailwind v4 |
| Admin panel | `apps/admin` | Back-office console | Next.js 16, Tailwind v4 |

Shared packages:

| Package | Purpose |
| --- | --- |
| `packages/core` | Types, seeded catalogue and demo data, state stores, mock API client, pricing rules, translations (English, Hindi, Bengali) |
| `packages/tokens` | Design tokens as TypeScript and CSS variables |
| `packages/assets` | Logo, app icons, product photos |
| `packages/ui-native` | React Native component kit (customer and rider apps) |
| `packages/ui-web` | Web component kit (website, web app, admin) |

The design system is documented in [DESIGN.md](DESIGN.md). It follows the schema of the Airbnb file from `awesome-design-md`, kept for reference in `docs/design/reference/`.

## This is a front-end build

There is no backend yet. Every app reads and writes through the mock layer in `packages/core`:

- Data is seeded (88 products, 10 categories, 5 stores, 10 service areas in Guwahati) and saved on the device or in the browser.
- The four apps do not sync with each other. An order placed in the customer app does not appear in the rider app or the admin panel.
- Payments, OTPs, notifications, uploads and maps are simulated. No money moves and nothing is sent anywhere.
- All data access goes through `ApiClient` in `packages/core/src/api.ts` and the stores in `packages/core/src/store/`, so a real backend can replace the mock without changing screens.

## Run it

Requires Node 20.19 or newer.

```
npm install
```

| Command | Opens |
| --- | --- |
| `npm run web` | Website and web app at http://localhost:3000 |
| `npm run admin` | Admin panel at http://localhost:3100 |
| `npm run customer` | Expo dev server for the customer app (press `a` for Android, scan the QR for a phone) |
| `npm run rider` | Expo dev server for the delivery partner app |

To preview a mobile app in a desktop browser:

```
npm run web --workspace=@freshlyhub/customer
npm run web --workspace=@freshlyhub/rider -- --port 8082
```

### Demo sign-ins

| Where | Use | Result |
| --- | --- | --- |
| Customer app and web app | Phone `98640 12345`, any 4-digit code | Demo account with past orders, wallet balance and points |
| Customer app and web app | Any other 10-digit number | A new, empty account |
| Any OTP screen | Code `0000` | Shows the wrong-code state |
| Delivery partner app | Phone `97070 11223`, any 4-digit code | An approved partner with earnings history |
| Delivery partner app | Any other number | Starts registration and KYC |
| Admin panel | "Use demo login" on the sign-in page | Owner access |

The Android apps skip all of this on first launch: they open straight into the demo account. That happens once, on a new install; after signing out, the sign-in screens are back. To get the real first-run screens in a build, put `EXPO_PUBLIC_DEMO_SIGN_IN=off` in the app's `.env` (customer and partner apps). The admin Android app signs in the same way because its packaged copy is built with `NEXT_PUBLIC_DEMO_SIGN_IN=on`.

Settings in the customer app and web app have a "Demo tools" group that switches the mock network between online, slow, offline and server error, so loading and error states can be seen.

## Build

### Android

Needs the Android SDK and JDK 17 or newer. The first build downloads the Android NDK (about 2 GB).

```
cd apps/customer
npx expo prebuild --platform android
cd android
.\gradlew.bat assembleRelease -PreactNativeArchitectures=armeabi-v7a,arm64-v8a,x86_64 "-Pexpo.useLegacyPackaging=true"
```

The same steps work in `apps/rider`. The APK is written to `android/app/build/outputs/apk/release/app-release.apk`. `arm64-v8a` covers current phones, `armeabi-v7a` covers budget and older phones that run 32-bit Android, and `x86_64` covers the desktop emulator. `expo.useLegacyPackaging=true` stores the native libraries compressed, which roughly halves the download.

Gradle signs that APK with the public React Native debug key, which some phones refuse. Sign it with the FreshlyHub release key before sharing it:

```powershell
node scripts/sign-apk.mjs apps\customer\android\app\build\outputs\apk\release\app-release.apk builds\FreshlyHub-customer-2.0.0.apk
```

The script signs with all three Android signature schemes and checks the result. The key lives outside the repository, in `D:\fh-build\keys` (`freshlyhub-release.jks` and its password file); set `FH_KEYSTORE` and `FH_KEYSTORE_PASS_FILE` to use another location. Keep a backup of both files: an installed app only accepts updates signed with the same key. A phone that still has a copy signed with the old debug key must uninstall it first.

Before each published build, raise `android.versionCode` in the app's `app.json`; Android refuses to install a lower number over a higher one. A Play Store upload can use this key as its upload key, or an EAS build (`eas build -p android`).

On Windows, keep the repository in a short folder such as `D:\fh`. In a long path the native build stops with "Filename longer than 260 characters". If the repository has to stay where it is, make two changes to the generated `android/app/build.gradle`. Inside the `android { }` block, point the native build at any short folder:

```
externalNativeBuild { cmake { buildStagingDirectory = file("D:/b/c") } }
```

Inside `defaultConfig { }`, let CMake shorten long object file names. Without this line the short folder alone is not enough:

```
externalNativeBuild { cmake { arguments "-DCMAKE_OBJECT_PATH_MAX=240" } }
```

`npx expo prebuild --clean` regenerates the `android` folder and removes both lines, so add them again after it.

Gradle only notices changes inside the app's own folder. After a change that touches only `packages/`, a rebuild reports success but reuses the old app code. Force the code bundle to refresh:

```powershell
.\gradlew.bat :app:createBundleReleaseJsAndAssets --rerun assembleRelease -PreactNativeArchitectures=armeabi-v7a,arm64-v8a,x86_64 "-Pexpo.useLegacyPackaging=true"
```

Copies of the APKs built on this machine are kept in `builds/` (`FreshlyHub-customer-2.0.0.apk` and `FreshlyHub-partner-2.0.0.apk`). The folder is ignored by git.

On a machine with a small system drive, set `GRADLE_USER_HOME` to a folder on another drive before building. The Gradle cache and the build output take several gigabytes.

### Google map and directions in the partner app

Directions need no setup. When a partner heads to the store or the customer, the app opens Google Maps in turn-by-turn navigation, from the phone's live location to the map pin of the destination. Account has a switch to turn the automatic start off.

The map inside the delivery screens is a drawn illustration until the build has a Google Maps key. With a key, Android shows a real Google map with the partner's live position, the destination pin and the straight-line distance. To add one:

1. In the Google Cloud console, create a project with billing turned on, enable **Maps SDK for Android**, and create an API key.
2. Restrict the key to Android apps: package `com.freshlyhub.rider`, with the SHA-1 of the certificate that signs the APK. For the APKs signed here, read it with `keytool -list -v -keystore D:\fh-build\keys\freshlyhub-release.jks -alias freshlyhub` and enter the password from the file beside it.
3. Copy `apps/rider/.env.example` to `apps/rider/.env` and put the key after `EXPO_PUBLIC_GOOGLE_MAPS_KEY=`. Git ignores `.env`.
4. In `apps/rider`, run `npx expo prebuild --platform android`, then build the APK as above. Prebuild writes the key into the Android project and regenerates the `android` folder, so on Windows add the two `build.gradle` lines again.

The key is stored inside the APK, which is normal for a Maps key; the restriction in step 2 is what stops others from using it. Road-by-road routes drawn inside the app would need Google's Routes API called from a backend, which this front-end build does not have. iOS uses Apple Maps for the in-app map and needs no key; that path is untested.

### Admin panel as an Android app

`apps/admin-android` is a small plain Android project (no React Native). It carries the admin panel as a static site and shows it in a WebView, so it works with no connection and keeps its demo data between launches.

```powershell
npm run android:assets -w @freshlyhub/admin
```

That builds the panel as a static export and copies it into the Android project. Then, in `apps/admin-android`:

```powershell
.\gradlew.bat assembleRelease
```

The APK is written to `app/build/outputs/apk/release/app-release.apk`. Record pages such as `/orders/order-1043` are exported once under the placeholder id `_`; the app serves that copy for every record and the page reads the real id from the address (`apps/admin/src/components/RouteId.tsx`).

### Download page for the APKs

`apps/download` is a one-page site with a download button for each of the three APKs. The app logos are drawn inside the page, and its buttons point at the APKs in `builds/`, so the file also works when opened straight from this folder.

To try it the way it will be hosted, on this computer only:

```powershell
node scripts/serve-download-site.mjs
```

Then open http://localhost:3200. To make the folder for a host:

```powershell
node scripts/build-download-site.mjs D:\fh-build\site
```

That copies the page and the three APKs from `builds/` into one folder, which any static host can serve. The page is marked not to be indexed by search engines, but anyone who has the link can download the apps.

### iOS

iOS apps cannot be compiled on Windows. Two ways to run them:

1. Install Expo Go on an iPhone, run `npm run customer` (or `rider`) and scan the QR code.
2. Build in Expo's cloud with your own Expo and Apple Developer accounts:

```
npm install -g eas-cli
eas login
cd apps/customer
eas build -p ios
```

### Web

```
npm run build --workspace=@freshlyhub/web
npm run build --workspace=@freshlyhub/admin
```

### Live sites

Three Vercel projects serve the demo. The website and the admin panel are connected to the GitHub repository `git-nash-init/FreshlyHub`: a push to `fresh-start` redeploys both to production, and a push to any other branch makes a preview deployment. The download site is not in the repository (the APKs are too large for Git) and is published from this computer.

| What | Address | Vercel project | Source |
| --- | --- | --- | --- |
| Website and web app | https://freshlyhub-web.vercel.app | `freshlyhub-web` (root directory `apps/web`) | this repo |
| Admin panel | https://freshlyhub-admin.vercel.app | `freshlyhub-admin` (root directory `apps/admin`) | this repo |
| App downloads | https://freshlyhub-demo-apps.vercel.app | `freshlyhub-demo-apps` | folder made by `scripts/build-download-site.mjs` |

To redeploy the website or the admin panel, push to `fresh-start`. The production branch is set per project in Vercel under Settings, Environments, Production. To deploy without a push, run this from the repo root with the project's ids (they are on the project's Settings page in Vercel):

```powershell
$env:VERCEL_ORG_ID='<team id>'; $env:VERCEL_PROJECT_ID='<project id>'; npx vercel deploy --prod --yes
```

To publish new APKs, build them into `builds/`, then:

```powershell
node scripts/build-download-site.mjs D:\fh-build\freshlyhub-demo-apps; Set-Location D:\fh-build\freshlyhub-demo-apps; npx vercel deploy --prod --yes
```

Notes:

- **Download links.** The website's buttons point at `/latest/customer.apk` and `/latest/partner.apk` on the download site (`/latest/admin.apk` exists too). Those addresses always serve the newest build, so the website does not change when the apps do. The base address is `NEXT_PUBLIC_APP_DOWNLOAD_BASE` in [appDownloads.ts](apps/web/src/components/site/appDownloads.ts). The apps are test builds and are not on Google Play, so the button says "Download for Android".
- **Admin panel.** The hosted panel is built with `NEXT_PUBLIC_DEMO_SIGN_IN=on` and opens straight into the demo owner account. Its data lives in each visitor's browser. It is marked not to be indexed.
- **Linux builds in the lockfile.** npm on Windows records only the Windows build of native packages (Tailwind's engine, lightningcss, Next's compiler), and a Linux host then fails to build. After any install that rewrites `package-lock.json`, run `node scripts/lock-add-linux.mjs` to add the Linux builds back (`--check` only reports).

### Admin panel on phones

Below 768px the admin panel changes shape rather than shrinking:

- **Lists.** A table marked `fh-stack` shows each row as a card, with the column heading in front of each value (`data-label`). `DataTable` and `SimpleTable` do this themselves; the rules are in [globals.css](apps/admin/src/app/globals.css). A column can set `mobile: 'title' | 'full' | 'actions' | 'hidden'` to choose its place in the card.
- **Navigation.** A tab bar at the foot of the screen holds Home, Orders, Products, Partners and More. More opens the full menu. The bar steps aside while a field has focus, so the keyboard does not push it over the form.
- **Sorting.** Column headings are hidden on phones, so each list gets a "Sort by" control above it.
- **Touch sizes.** Small buttons grow to 40px on touch screens (`pointer-coarse:` variants in `packages/ui-web`).

### Landing page journey and site motion

The home page opens with a 3D journey that follows one order as you scroll: product photos in the market,
four aisles, the order packed into a bag, a scooter riding it across the city, and the door.

- `apps/web/src/components/landing/scene.ts` draws it with three.js. It is loaded only when the journey runs.
- `apps/web/src/components/landing/Journey.tsx` ties it to the scroll position with GSAP ScrollTrigger and
  holds the captions. `chapters.ts` has the timings, as shares of the scroll.
- `apps/web/src/components/site/SiteMotion.tsx` gives every marketing page its scroll-in motion. Add
  `data-reveal` to a block to include it, or `data-no-motion` to leave a block out.

Readers who ask for reduced motion, and browsers without WebGL, get the plain version of the page instead:
`HomeIntro` in `apps/web/src/app/(site)/page.tsx`.

## Checks

```
npm run typecheck
npm run lint
```

## Product photos

Photos come from Wikimedia Commons under free licences and are credited in `docs/image-credits.md`. They are stand-ins, and 89 of the 107 image slots have one; the rest show a tinted tile with the category icon. To replace them, put the real files in `packages/assets/images/` using the same file names (the product id) and run `npm run images` to regenerate the lists, or change `image` on a product in `packages/core/src/data/catalog.ts`.

## Brand assets

`node scripts/build-brand.mjs` regenerates the logo files, app icons, splash images and favicons from the mark defined in the script.

The mark is a location pin with a leaf tip and the hub as a hole at its centre. It is one vector path, kept in two places that must stay identical: `MARK_PATH` in `packages/assets/src/brand.ts` (what the apps and sites draw) and in `scripts/build-brand.mjs` (what the icon files are made from). After changing it, run the script, then rebuild the Android apps; the customer and partner apps need `npx expo prebuild --platform android` first so the new icons reach the Android project. The name lockups and the brand sheet are in `packages/assets/brand` and `docs/brand`. The prompt that produced the logo is `docs/brand/logo-master-prompt.md`.

The picture a shared link shows (1200 x 630) is drawn by `apps/web/src/app/opengraph-image.tsx` when the site is built: the mark, the name in Figtree and the delivery promise, with the minutes taken from the service areas. Next.js adds the matching tags to every page. The Figtree files it needs are in `apps/web/src/assets/fonts`.

The Google Play listing icons (512 x 512, full square) are in `packages/assets/brand/store`: `play-icon-customer.png` and `play-icon-partner.png`. The same script writes them.

**Light and dark theme.** Every app follows the device until the user picks a side. The sun or moon button switches it in one tap: in the website and shop headers, the admin panel header, and the Account tab of both mobile apps. The choice is saved on the device. On the two sites a small script in the page head applies it before the first paint, so a dark page never flashes white while loading.
