// Signs a built APK with the FreshlyHub release key, using every signature
// scheme (v1, v2 and v3) so it installs on old and new Android versions alike.
//
//   node scripts/sign-apk.mjs <built.apk> <signed.apk>
//
// The key and its password are kept outside the repository:
//   FH_KEYSTORE            keystore file      (default D:\fh-build\keys\freshlyhub-release.jks)
//   FH_KEYSTORE_PASS_FILE  password text file (default D:\fh-build\keys\release-keystore-password.txt)
//   FH_KEY_ALIAS           key alias          (default freshlyhub)
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error('Usage: node scripts/sign-apk.mjs <built.apk> <signed.apk>');
  process.exit(1);
}

const keystore = process.env.FH_KEYSTORE ?? 'D:\\fh-build\\keys\\freshlyhub-release.jks';
const passFile =
  process.env.FH_KEYSTORE_PASS_FILE ?? 'D:\\fh-build\\keys\\release-keystore-password.txt';
const alias = process.env.FH_KEY_ALIAS ?? 'freshlyhub';
for (const file of [input, keystore, passFile]) {
  if (!existsSync(file)) {
    console.error(`Not found: ${file}`);
    process.exit(1);
  }
}

const sdk = process.env.ANDROID_HOME ?? 'D:\\Android\\Sdk';
const toolsRoot = join(sdk, 'build-tools');
const version = readdirSync(toolsRoot)
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
  .at(-1);
const apksigner = join(toolsRoot, version, 'lib', 'apksigner.jar');
const java = process.env.JAVA_HOME ? join(process.env.JAVA_HOME, 'bin', 'java') : 'java';
const run = (args) => execFileSync(java, ['-jar', apksigner, ...args], { encoding: 'utf8' });

run([
  'sign',
  '--ks', keystore,
  '--ks-key-alias', alias,
  '--ks-pass', `file:${passFile}`,
  '--v1-signing-enabled', 'true',
  '--v2-signing-enabled', 'true',
  '--v3-signing-enabled', 'true',
  '--out', output,
  input,
]);

// Checked as an Android 5 phone would: the v1 signature is only verified below Android 7.
const report = run(['verify', '--verbose', '--min-sdk-version', '21', output]);
const schemes = ['v1', 'v2', 'v3'].filter((scheme) =>
  new RegExp(`Verified using ${scheme} scheme[^\\n]*: true`).test(report),
);
if (schemes.length !== 3) {
  console.error(`Signature check failed. Verified schemes: ${schemes.join(', ') || 'none'}`);
  process.exit(1);
}
console.log(`Signed ${output} (${schemes.join(' + ')})`);
