import type { NextConfig } from 'next';

// ADMIN_EXPORT=1 builds the static copy that the Android app carries (npm run android:assets -w @freshlyhub/admin).
const forAndroid = !!process.env.ADMIN_EXPORT;

const nextConfig: NextConfig = {
  ...(forAndroid ? { output: 'export' as const, images: { unoptimized: true } } : {}),
  // Workspace packages ship TypeScript source, so Next compiles them with the app.
  transpilePackages: ['@freshlyhub/core', '@freshlyhub/tokens', '@freshlyhub/ui-web', '@freshlyhub/assets'],
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
