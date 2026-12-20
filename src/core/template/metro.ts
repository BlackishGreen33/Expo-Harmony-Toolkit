import { HARMONY_NATIVE_ADAPTERS } from '../../data/uiStack';
import { CapabilityDefinition, PackageJson } from '../../types';

const LEGACY_GESTURE_HANDLER_ALIAS = 'react-native-gesture-handler-legacy';

export function renderMetroConfig(
  enabledCapabilities: readonly CapabilityDefinition[],
  packageJson: PackageJson = {},
): string {
  const dependencies = {
    ...packageJson.peerDependencies,
    ...packageJson.devDependencies,
    ...packageJson.dependencies,
  };
  const packageAliases: Record<string, { source: string; adapter: string }> = {};
  for (const { canonicalPackageName, adapterPackageName } of HARMONY_NATIVE_ADAPTERS) {
    const source = Object.keys(dependencies).find((name) =>
      name !== canonicalPackageName &&
      name !== LEGACY_GESTURE_HANDLER_ALIAS &&
      dependencies[name].startsWith(`npm:${canonicalPackageName}@`),
    );
    if (source && dependencies[adapterPackageName]) {
      packageAliases[canonicalPackageName] = { source, adapter: adapterPackageName };
    }
  }
  const hasPackageAliases = Object.keys(packageAliases).length > 0;
  const reactNativeGestureHandlerRootAlias = enabledCapabilities.some(
    (capability) => capability.packageName === 'react-native-gesture-handler',
  )
    ? ''
    : "  'react-native-gesture-handler': path.resolve(__dirname, 'node_modules/react-native-gesture-handler'),\n";
  const reactNativeScreensRootAlias = enabledCapabilities.some(
    (capability) => capability.packageName === 'react-native-screens',
  )
    ? "  'react-native-screens': path.resolve(__dirname, 'node_modules/react-native-screens'),\n"
    : '';
  const previewCapabilityAliases = enabledCapabilities
    .filter(
      (capability) =>
        capability.packageName !== 'react-native-safe-area-context' &&
        (capability.packageName.startsWith('expo-') || capability.runtimeMode === 'shim') &&
        (capability.supportTier === 'preview' ||
          capability.supportTier === 'experimental'),
    )
    .map(
      (capability) =>
        `  '${capability.packageName}': path.resolve(__dirname, '.expo-harmony/shims/${capability.packageName}'),`,
    )
    .join('\n');

  return `const fs = require('fs');
const path = require('path');

process.env.EXPO_ROUTER_APP_ROOT = process.env.EXPO_ROUTER_APP_ROOT ?? 'app';

const { getDefaultConfig } = require('expo/metro-config');
const { createHarmonyMetroConfig } = require('@react-native-oh/react-native-harmony/metro.config');
${hasPackageAliases ? `const { createHarmonyPackageResolver } = require('expo-harmony-toolkit/metro');
const resolveHarmonyPackage = createHarmonyPackageResolver(__dirname, ${JSON.stringify(packageAliases, null, 2)});
` : ''}

const defaultConfig = getDefaultConfig(__dirname);
const harmonyConfig = createHarmonyMetroConfig({
  reactNativeHarmonyPackageName: '@react-native-oh/react-native-harmony',
});
const expoHarmonyShims = {
  'expo-modules-core': path.resolve(__dirname, '.expo-harmony/shims/expo-modules-core'),
  'react-native-safe-area-context': path.resolve(
    __dirname,
    '.expo-harmony/shims/react-native-safe-area-context',
  ),
${previewCapabilityAliases ? `${previewCapabilityAliases}\n` : ''}};
const uiStackRootModuleAliases = {
  ...(fs.existsSync(path.join(__dirname, 'node_modules/@harmony-js/react/package.json'))
    ? { react: path.dirname(require.resolve('@harmony-js/react/package.json')) }
    : {}),
${reactNativeGestureHandlerRootAlias}  'react-native-reanimated': path.resolve(__dirname, 'node_modules/react-native-reanimated'),
${reactNativeScreensRootAlias}  'react-native-svg': path.resolve(__dirname, 'node_modules/react-native-svg'),
};
const resolvePackageAlias = (context, moduleName, platform, aliases) => {
  if (platform !== 'harmony') return null;
  for (const [aliasedModuleName, aliasedModulePath] of Object.entries(aliases)) {
    if (moduleName === aliasedModuleName) {
      return context.resolveRequest(context, aliasedModulePath, platform);
    }

    if (moduleName.startsWith(\`\${aliasedModuleName}/\`)) {
      return context.resolveRequest(
        context,
        path.join(aliasedModulePath, moduleName.slice(aliasedModuleName.length + 1)),
        platform,
      );
    }
  }

  return null;
};
const resolveUiStackModuleAlias = (context, moduleName, platform) =>
  resolvePackageAlias(context, moduleName, platform, uiStackRootModuleAliases);
const resolveExpoHarmonyModuleAlias = (context, moduleName, platform) =>
  resolvePackageAlias(context, moduleName, platform, expoHarmonyShims);
const reactNativeCompatibilitySourceExts = ['js', 'jsx', 'ts', 'tsx', 'mjs', 'cjs', 'json'];
const reactNativeCompatibilityPackageMarkers = [
  path.sep + '@react-native-oh' + path.sep + 'react-native-harmony' + path.sep,
  path.sep + 'react-native' + path.sep,
];
const findFirstExistingCompatibilityModule = (candidateBasePath, platforms) => {
  for (const candidatePlatform of platforms) {
    for (const candidateExtension of reactNativeCompatibilitySourceExts) {
      const candidatePath = candidatePlatform
        ? \`\${candidateBasePath}.\${candidatePlatform}.\${candidateExtension}\`
        : \`\${candidateBasePath}.\${candidateExtension}\`;

      if (fs.existsSync(candidatePath)) {
        return { candidatePath, candidatePlatform };
      }
    }
  }

  return null;
};
const resolveReactNativeCompatibilityWrapper = (context, moduleName, platform) => {
  if (platform !== 'harmony' || !context.originModulePath || !moduleName.startsWith('.')) {
    return null;
  }

  const originModulePath = context.originModulePath;
  const isReactNativeCompatibilityWrapper = reactNativeCompatibilityPackageMarkers.some((marker) =>
    originModulePath.includes(marker),
  );

  if (!isReactNativeCompatibilityWrapper) {
    return null;
  }

  const originExtension = path.extname(originModulePath);
  const originBasename = path.basename(originModulePath, originExtension);
  const candidateModulePath = path.resolve(path.dirname(originModulePath), moduleName);
  const candidateModuleExtension = path.extname(candidateModulePath);
  const candidateBasename = path.basename(candidateModulePath, candidateModuleExtension);

  const candidateBasePath = candidateModuleExtension
    ? candidateModulePath.slice(0, -candidateModuleExtension.length)
    : candidateModulePath;

  if (candidateBasename === originBasename) {
    const compatibilityWrapperCandidate = findFirstExistingCompatibilityModule(candidateBasePath, [
      'harmony',
      'native',
      'android',
      'ios',
    ]);

    if (compatibilityWrapperCandidate) {
      return context.resolveRequest(
        context,
        compatibilityWrapperCandidate.candidatePath,
        compatibilityWrapperCandidate.candidatePlatform || platform,
      );
    }

    return null;
  }

  const standardResolutionCandidate = findFirstExistingCompatibilityModule(candidateBasePath, [
    'harmony',
    'native',
    '',
  ]);

  if (standardResolutionCandidate) {
    return null;
  }

  const compatibilityFallbackCandidate = findFirstExistingCompatibilityModule(candidateBasePath, [
    'android',
    'ios',
  ]);

  if (compatibilityFallbackCandidate) {
    return context.resolveRequest(
      context,
      compatibilityFallbackCandidate.candidatePath,
      compatibilityFallbackCandidate.candidatePlatform || platform,
    );
  }

  return null;
};
const resolveExpoHarmonyShim = (context, moduleName, platform) => {
${hasPackageAliases ? `  const packageResolution = resolveHarmonyPackage(context, moduleName, platform);
  if (packageResolution) return packageResolution;

` : ''}  // The Harmony 2.14 adapter needs 2.x internals when the app uses Gesture Handler 3.
  const legacyGestureRoot = path.resolve(__dirname, 'node_modules/${LEGACY_GESTURE_HANDLER_ALIAS}');
  if (
    platform === 'harmony' &&
    context.originModulePath?.includes(path.sep + 'node_modules' + path.sep + '@react-native-oh-tpl' + path.sep + 'react-native-gesture-handler' + path.sep) &&
    moduleName.startsWith('react-native-gesture-handler/') &&
    fs.existsSync(legacyGestureRoot)
  ) {
    return context.resolveRequest(context, path.join(legacyGestureRoot, moduleName.slice('react-native-gesture-handler/'.length)), platform);
  }

  const uiStackModuleAliasResolution = resolveUiStackModuleAlias(context, moduleName, platform);

  if (uiStackModuleAliasResolution) {
    return uiStackModuleAliasResolution;
  }

  const expoHarmonyModuleAliasResolution = resolveExpoHarmonyModuleAlias(context, moduleName, platform);

  if (expoHarmonyModuleAliasResolution) {
    return expoHarmonyModuleAliasResolution;
  }

  const compatibilityWrapperResolution = resolveReactNativeCompatibilityWrapper(
    context,
    moduleName,
    platform,
  );

  if (compatibilityWrapperResolution) {
    return compatibilityWrapperResolution;
  }

  const harmonyResolveRequest = harmonyConfig.resolver?.resolveRequest;

  if (typeof harmonyResolveRequest === 'function') {
    return harmonyResolveRequest(context, moduleName, platform);
  }

  return context.resolveRequest(context, moduleName, platform);
};

module.exports = {
  ...defaultConfig,
  ...harmonyConfig,
  projectRoot: __dirname,
  server: {
    ...(defaultConfig.server ?? {}),
    ...(harmonyConfig.server ?? {}),
    unstable_serverRoot: __dirname,
  },
  transformer: {
    ...(defaultConfig.transformer ?? {}),
    ...(harmonyConfig.transformer ?? {}),
  },
  serializer: {
    ...(defaultConfig.serializer ?? {}),
    ...(harmonyConfig.serializer ?? {}),
  },
  resolver: {
    ...(defaultConfig.resolver ?? {}),
    ...(harmonyConfig.resolver ?? {}),
    extraNodeModules: {
      ...((defaultConfig.resolver?.extraNodeModules ?? {})),
      ...((harmonyConfig.resolver?.extraNodeModules ?? {})),
      ...uiStackRootModuleAliases,
      ...expoHarmonyShims,
    },
    resolveRequest: resolveExpoHarmonyShim,
    sourceExts: [
      'harmony.ts',
      'harmony.tsx',
      'harmony.js',
      'harmony.jsx',
      ...((harmonyConfig.resolver?.sourceExts ??
        defaultConfig.resolver?.sourceExts ?? ['ts', 'tsx', 'js', 'jsx', 'json'])),
    ],
  },
};
`;
}
