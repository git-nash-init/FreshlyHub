// Adds what cannot live in app.json: values that come from the environment, and a fix to the generated Android project.
const fs = require('node:fs');
const path = require('node:path');
const { withDangerousMod } = require('expo/config-plugins');

// The map library brings in Android's WorkManager, which opens its database by looking a class up by name.
// The release build's code shrinker (R8) removes that class unless told to keep it, and the app then stops at launch.
const KEEP_RULES = `
# WorkManager's database (comes with react-native-maps). Room finds these classes by name.
-keep class androidx.work.impl.WorkDatabase { *; }
-keep class androidx.work.impl.WorkDatabase_Impl { *; }
-keep class * extends androidx.room.RoomDatabase { <init>(...); }
`;

const withKeepRules = (config) =>
  withDangerousMod(config, [
    'android',
    (cfg) => {
      const file = path.join(cfg.modRequest.platformProjectRoot, 'app', 'proguard-rules.pro');
      const rules = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
      if (!rules.includes('androidx.work.impl.WorkDatabase_Impl')) fs.writeFileSync(file, rules + KEEP_RULES);
      return cfg;
    },
  ]);

// EXPO_PUBLIC_GOOGLE_MAPS_KEY is a Google Maps key with "Maps SDK for Android" enabled (see the README).
// Put it in apps/rider/.env, which git ignores. With it, the delivery screens show a real Google map;
// without it they keep the drawn map, because a Google map with no key fails to load.
module.exports = ({ config }) => {
  const key = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY;
  const plugins = [...(config.plugins ?? [])];
  if (key) plugins.push(['react-native-maps', { androidGoogleMapsApiKey: key }]);
  return withKeepRules({ ...config, plugins });
};
