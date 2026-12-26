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

Settings in the customer app and web app have a "Demo tools" group that switches the mock network between online, slow, offline and server error, so loading and error states can be seen.

## Build

### Android

Needs the Android SDK and JDK 17 or newer. The first build downloads the Android NDK (about 2 GB).

```
cd apps/customer
npx expo prebuild --platform android
cd android
.\gradlew.bat assembleRelease -PreactNativeArchitectures=arm64-v8a,x86_64
```

The same steps work in `apps/rider`. The APK is written to `android/app/build/outputs/apk/release/app-release.apk`. `arm64-v8a` covers current phones and `x86_64` covers the desktop emulator.

These release APKs are signed with the Android debug key, which is fine for installing on test phones. A Play Store upload needs your own upload key, or an EAS build (`eas build -p android`).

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
.\gradlew.bat :app:createBundleReleaseJsAndAssets --rerun assembleRelease -PreactNativeArchitectures=arm64-v8a,x86_64
```

Copies of the APKs built on this machine are kept in `builds/` (`FreshlyHub-customer-2.0.0.apk` and `FreshlyHub-partner-2.0.0.apk`). The folder is ignored by git.

On a machine with a small system drive, set `GRADLE_USER_HOME` to a folder on another drive before building. The Gradle cache and the build output take several gigabytes.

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

## Checks

```
npm run typecheck
npm run lint
```

## Product photos

Photos come from Wikimedia Commons under free licences and are credited in `docs/image-credits.md`. They are stand-ins, and 89 of the 107 image slots have one; the rest show a tinted tile with the category icon. To replace them, put the real files in `packages/assets/images/` using the same file names (the product id) and run `npm run images` to regenerate the lists, or change `image` on a product in `packages/core/src/data/catalog.ts`.

## Brand assets

`node scripts/build-brand.mjs` regenerates the logo files, app icons, splash images and favicons from the mark defined in the script.
