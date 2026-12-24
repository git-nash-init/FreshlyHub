const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

// Watch workspace packages across the npm-workspaces monorepo
config.watchFolders = [monorepoRoot];

// Resolve dependencies from app node_modules first, then hoisted root node_modules
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(monorepoRoot, 'node_modules'),
];

// Explicit alias map so @freshlyhub/* workspace packages resolve seamlessly in Metro
config.resolver.extraNodeModules = {
  '@freshlyhub/design-tokens': path.resolve(monorepoRoot, 'packages/design-tokens'),
  '@freshlyhub/icons': path.resolve(monorepoRoot, 'packages/icons'),
  '@freshlyhub/shared': path.resolve(monorepoRoot, 'packages/shared'),
  '@': path.resolve(projectRoot, 'src'),
};

module.exports = config;
