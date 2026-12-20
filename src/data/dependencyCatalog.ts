import { CompatibilityRecord } from '../types';
import { TOOLKIT_PACKAGE_NAME } from '../core/constants';
import { CAPABILITY_DEFINITIONS } from './capabilities';
import {
  HARMONY_NATIVE_ADAPTERS,
  UI_STACK_VALIDATED_ADAPTERS,
  getUiStackAdapterRepositorySpecifier,
  getUiStackAdapterSpecifier,
} from './uiStack';

const UI_STACK_COMPATIBILITY_RECORDS = Object.fromEntries(
  UI_STACK_VALIDATED_ADAPTERS.flatMap((entry) => [
    [
      entry.canonicalPackageName,
      {
        status: 'supported',
        supportTier: 'verified',
        note: `Supported in the validated UI-stack matrix when paired with ${entry.adapterPackageName} and the managed Harmony autolinking output.`,
        replacement: entry.adapterPackageName,
        docsUrl: entry.docsUrl,
      } satisfies CompatibilityRecord,
    ],
    [
      entry.adapterPackageName,
      {
        status: 'supported',
        supportTier: 'verified',
        note: `Harmony adapter pinned to the published exact spec ${getUiStackAdapterSpecifier(entry)}. The legacy repository spec ${getUiStackAdapterRepositorySpecifier(entry)} remains accepted for migration.`,
        replacement: entry.canonicalPackageName,
        docsUrl: entry.docsUrl,
      } satisfies CompatibilityRecord,
    ],
  ]),
) as Record<string, CompatibilityRecord>;

const UI_STACK_ADAPTER_PACKAGE_NAME_SET = new Set<string>(
  UI_STACK_VALIDATED_ADAPTERS.map((entry) => entry.adapterPackageName),
);

const HARMONY_NATIVE_ADAPTER_COMPATIBILITY_RECORDS = Object.fromEntries(
  HARMONY_NATIVE_ADAPTERS.filter(
    (entry) => !UI_STACK_ADAPTER_PACKAGE_NAME_SET.has(entry.adapterPackageName),
  ).flatMap((entry) => [
    [
      entry.canonicalPackageName,
      {
        status: 'manual',
        supportTier: 'experimental',
        note: `Harmony runtime support is tracked through ${entry.adapterPackageName}. Keep it on the experimental lane until bundle, debug HAP, and device evidence are recorded for the consuming app.`,
        replacement: entry.adapterPackageName,
        docsUrl: entry.docsUrl,
      } satisfies CompatibilityRecord,
    ],
    [
      entry.adapterPackageName,
      {
        status: 'manual',
        supportTier: 'experimental',
        note: `Harmony adapter package pinned by the ccnubox intake catalog. The toolkit can link its HAR when ${entry.harmonyHarFileName} is installed, but runtime behavior still needs app-level evidence.`,
        replacement: entry.canonicalPackageName,
        docsUrl: entry.docsUrl,
      } satisfies CompatibilityRecord,
    ],
  ]),
) as Record<string, CompatibilityRecord>;

export const DEPENDENCY_CATALOG: Record<string, CompatibilityRecord> = {
  [TOOLKIT_PACKAGE_NAME]: {
    status: 'supported',
    supportTier: 'verified',
    note: 'The published toolkit package may be installed locally to provide the CLI and config plugin inside a validated project.',
  },
  expo: {
    status: 'supported',
    supportTier: 'verified',
    note: 'Toolkit can parse Expo config and scaffold Harmony sidecar files for managed/CNG projects.',
  },
  '@expo/metro-runtime': {
    status: 'supported',
    supportTier: 'verified',
    note: 'Metro runtime is part of the validated managed Expo routing/bundling chain and keeps Expo workspace peers aligned.',
  },
  'react-native-gesture-handler-legacy': {
    status: 'supported',
    supportTier: 'experimental',
    note: 'JavaScript 2.14.1 internals required by the experimental Harmony Gesture Handler adapter; the application keeps canonical Gesture Handler 3.',
  },
  '@harmony-js/react': {
    status: 'supported',
    supportTier: 'preview',
    note: 'Harmony-only React 19.1.1 alias matching the RNOH 0.82 renderer. The canonical React dependency remains unchanged for iOS, Android and web.',
  },
  'babel-preset-expo': {
    status: 'supported',
    supportTier: 'preview',
    note: 'Expo SDK 55–57 Babel presets participate in the preview bundle matrix; Harmony must use the Babel plugin matching its native animation runtime.',
  },
  'expo-modules-core': {
    status: 'manual',
    supportTier: 'preview',
    note: 'Harmony resolves this package to the toolkit compatibility shim. Only implemented modules are available; importing this package does not provide arbitrary Expo native modules.',
  },
  '@expo/dom-webview': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'Expo installs this peer for DOM components. Apps using use-dom must validate their WebView bridge on Harmony; installation alone does not establish DOM component support.',
  },
  '@babel/runtime': {
    status: 'supported',
    supportTier: 'verified',
    note: 'Runtime helpers are used by the official minimal sample bundling chain.',
  },
  '@react-native-community/cli': {
    status: 'supported',
    supportTier: 'verified',
    note: 'The React Native CLI exposes the bundle-harmony command used by the official sample.',
  },
  '@react-native-oh/react-native-harmony': {
    status: 'supported',
    supportTier: 'verified',
    note: 'This is the RNOH runtime package used by the vendored Harmony sidecar template.',
  },
  '@react-native-oh/react-native-harmony-cli': {
    status: 'supported',
    supportTier: 'verified',
    note: 'This package provides the bundle-harmony command used by the official minimal sample.',
  },
  react: {
    status: 'supported',
    supportTier: 'verified',
    note: 'React is treated as a baseline JavaScript dependency.',
  },
  'react-dom': {
    status: 'supported',
    supportTier: 'verified',
    note: 'React DOM is treated as a workspace peer for Expo Router and web-capable managed Expo projects inside the validated matrix.',
  },
  'react-native': {
    status: 'supported',
    supportTier: 'verified',
    note: 'React Native is supported as managed Expo input, but runtime portability is only promised inside the validated matrix.',
  },
  metro: {
    status: 'supported',
    supportTier: 'verified',
    note: 'Metro is part of the official sample bundling chain.',
  },
  'expo-status-bar': {
    status: 'supported',
    supportTier: 'verified',
    note: 'Status bar rendering stays in the JavaScript/UI layer for the official minimal sample.',
  },
  'expo-asset': {
    status: 'manual',
    supportTier: 'preview',
    note: 'Toolkit-managed native asset loading resolves Metro resources, HTTP downloads and base64 data into cache files; device and release acceptance remain pending.',
  },
  'expo-build-properties': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'Native property overrides should be reviewed manually because Harmony uses a separate sidecar project.',
  },
  'expo-constants': {
    status: 'supported',
    supportTier: 'verified',
    note: 'Constants reads are treated as part of the validated App Shell matrix when they stay in the JavaScript layer.',
  },
  'expo-linking': {
    status: 'supported',
    supportTier: 'verified',
    note: 'URL generation and JS-layer linking are treated as part of the validated App Shell matrix.',
  },
  'expo-router': {
    status: 'supported',
    supportTier: 'verified',
    note: 'File-based routing is treated as part of the validated App Shell matrix when router peers, scheme, and plugin config are present.',
  },
  '@react-native-async-storage/async-storage': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'v1.9.2 Wave A tracks Async Storage through its Harmony adapter, but persistence behavior still needs device and release evidence before verified promotion.',
    docsUrl: 'https://github.com/react-native-oh-library',
  },
  'react-native-safe-area-context': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'Toolkit safe-area APIs use RNOH measured insets and native change events; device and release layout acceptance remain outside the verified matrix.',
    docsUrl: 'https://github.com/react-native-oh-library',
  },
  'react-native-screens': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'v1.9.2 Wave A tracks Screens through its Harmony adapter metadata; navigation-stack runtime behavior still needs device and release evidence.',
    docsUrl: 'https://github.com/react-native-oh-library',
  },
  'react-native-webview': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'v1.9.3 Wave B tracks ccnubox WebView usage through the Harmony adapter, but navigation, injected scripts, and release runtime behavior remain experimental evidence.',
    docsUrl: 'https://github.com/react-native-oh-library',
  },
  ...UI_STACK_COMPATIBILITY_RECORDS,
  ...HARMONY_NATIVE_ADAPTER_COMPATIBILITY_RECORDS,
  ...Object.fromEntries(
    [
      '@react-native-ohos/jpush-react-native',
      '@react-native-ohos/react-native-blob-util',
      '@react-native-ohos/react-native-inappbrowser-reborn',
      '@react-native-ohos/react-native-linear-gradient',
      '@react-native-ohos/react-native-pdf',
    ].map((name) => [name, {
      status: 'manual',
      supportTier: 'experimental',
      note: 'App-managed Harmony native adapter. The consuming sidecar must register its ETS/C++ packages, link its HAR, and validate permissions and runtime behavior. The toolkit does not generate this integration.',
    } satisfies CompatibilityRecord]),
  ),
  'react-native-gesture-handler': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'Gesture Handler is not part of the current public matrix. Device-side runtime validation is still blocked by the current Harmony adapter and RNOH combination.',
    replacement: '@react-native-oh-tpl/react-native-gesture-handler',
    docsUrl: 'https://github.com/react-native-oh-library/react-native-harmony-gesture-handler',
  },
  '@react-native-oh-tpl/react-native-gesture-handler': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'The current Gesture Handler adapter remains experimental and is outside the validated matrix until its ArkTS turbo module path runs cleanly on device.',
    replacement: 'react-native-gesture-handler',
    docsUrl: 'https://github.com/react-native-oh-library/react-native-harmony-gesture-handler',
  },
  '@ant-design/icons-react-native': {
    status: 'supported',
    supportTier: 'experimental',
    note: 'Icon font rendering is accepted for the ccnubox intake path; font asset registration still needs bundle/debug validation on Harmony.',
  },
  '@ant-design/react-native': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'React Native UI components are JS-heavy, but the app must still validate modal, picker, and gesture surfaces on Harmony.',
  },
  '@bacons/apple-targets': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'iOS widget build tooling may be excluded from Harmony doctor because it does not participate in the Harmony runtime.',
  },
  '@expo/vector-icons': {
    status: 'supported',
    supportTier: 'experimental',
    note: 'Vector icon rendering is accepted when paired with bundled icon fonts and a working Expo font path.',
  },
  '@lottiefiles/dotlottie-react': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'dotLottie usage remains an experimental animation surface until the app records Harmony runtime evidence.',
  },
  '@react-navigation/bottom-tabs': {
    status: 'supported',
    supportTier: 'experimental',
    note: 'React Navigation tabs are accepted for the ccnubox app-shell path when paired with screens, safe-area, gesture, and reanimated validation.',
  },
  '@react-navigation/elements': {
    status: 'supported',
    supportTier: 'experimental',
    note: 'React Navigation elements stay in the JS/UI layer but inherit the navigation-stack runtime evidence requirements.',
  },
  '@react-navigation/native': {
    status: 'supported',
    supportTier: 'experimental',
    note: 'React Navigation native is accepted for managed Harmony intake when linking, safe-area, screens, and gesture dependencies are present.',
  },
  '@rneui/base': {
    status: 'supported',
    supportTier: 'experimental',
    note: 'RNE base components are accepted as JS/UI dependencies and should be covered by app-level visual smoke tests.',
  },
  '@rneui/themed': {
    status: 'supported',
    supportTier: 'experimental',
    note: 'RNE themed components are accepted as JS/UI dependencies and should be covered by app-level visual smoke tests.',
  },
  axios: {
    status: 'supported',
    supportTier: 'verified',
    note: 'HTTP client dependency with no native surface.',
  },
  'expo-application': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'Application metadata reads require Harmony verification because Expo native modules are outside the verified UI-stack matrix.',
  },
  'expo-blur': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'Blur effects need visual verification on Harmony and are not part of the verified UI-stack matrix.',
  },
  'expo-clipboard': {
    status: 'manual',
    supportTier: 'preview',
    note: 'Toolkit-managed Harmony pasteboard supports awaited text, HTML, URL and image operations, permission-aware reads and change events.',
  },
  'expo-device': {
    status: 'manual',
    supportTier: 'preview',
    note: 'Device metadata comes from Harmony OS APIs, including emulator detection and system memory; physical-device acceptance remains pending.',
  },
  'expo-dev-client': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'Dev-client native behavior is outside release eligibility; it may exist in the project without blocking experimental intake.',
  },
  'expo-font': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'Font loading is accepted for ccnubox intake but must be validated with bundled icon/font assets in the Harmony HAP.',
  },
  'expo-haptics': {
    status: 'manual',
    supportTier: 'preview',
    note: 'Toolkit-managed haptics invoke the Harmony vibrator and propagate errors; physical feedback requires device validation.',
  },
  'expo-image': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'Image rendering and cache behavior require Harmony bundle and device validation.',
  },
  'expo-image-manipulator': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'Image manipulation remains an experimental ccnubox requirement for timetable screenshot/export flows.',
  },
  'expo-insights': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'Telemetry should not block bundle intake, but Harmony runtime behavior remains outside the verified matrix.',
  },
  'expo-linear-gradient': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'Gradient rendering requires visual smoke validation on Harmony.',
  },
  'expo-media-library': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'v1.9.3 Wave B tracks media-library screenshot save flows through the Harmony camera-roll adapter; gallery write/read behavior still needs signed runtime evidence.',
    replacement: '@react-native-oh-tpl/camera-roll',
  },
  'expo-secure-store': {
    status: 'manual',
    supportTier: 'preview',
    note: 'Harmony Asset Store backs async/sync secure storage with service isolation and device-local persistence; unsupported biometric protection rejects explicitly.',
  },
  'expo-splash-screen': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'Splash behavior is accepted for ccnubox intake but remains native-side runtime evidence.',
  },
  'expo-symbols': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'Symbols are platform-specific visual assets and require Harmony fallback/runtime verification.',
  },
  'expo-system-ui': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'System UI updates touch native chrome and need Harmony runtime validation.',
  },
  'expo-updates': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'OTA update checks remain experimental on Harmony until update metadata and launch behavior are validated.',
  },
  'expo-web-browser': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'In-app browser flows need Harmony runtime validation; they must not replace WebView parity for pages that require injected scripts.',
  },
  'jcore-react-native': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'v1.9.3 Wave B keeps JCore visible as the JPush runtime foundation, but SDK registration and delivery still need signed runtime evidence.',
    docsUrl: 'https://docs.jiguang.cn/jpush/client/HarmonyOS/hmos_guide',
  },
  'jpush-react-native': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'v1.9.3 Wave B keeps JPush in formal telemetry for ccnubox; registrationId, arrival, click, and cold-start payloads require signed runtime evidence.',
    docsUrl: 'https://docs.jiguang.cn/jpush/client/HarmonyOS/hmos_guide',
  },
  'mx-jpush-expo': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'v1.9.3 Wave B treats this config plugin as JPush intake metadata; it may be excluded from config processing while runtime JPush dependencies stay visible in doctor reports.',
    docsUrl: 'https://docs.jiguang.cn/jpush/client/HarmonyOS/hmos_guide',
  },
  'react-native-draggable-grid': {
    status: 'supported',
    supportTier: 'experimental',
    note: 'Drag-grid behavior is accepted for the ccnubox homepage intake and requires gesture/runtime smoke validation.',
  },
  'react-native-edge-to-edge': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'Android edge-to-edge native configuration can be excluded as a config plugin; runtime chrome behavior remains Harmony-specific.',
  },
  'react-native-keyboard-aware-scroll-view': {
    status: 'supported',
    supportTier: 'experimental',
    note: 'Keyboard-aware scrolling is accepted as JS/UI behavior but requires form-flow validation on Harmony.',
  },
  'react-native-pdf-renderer': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'PDF rendering is a native-looking app requirement and remains experimental until a Harmony renderer or adapter is validated.',
  },
  'react-native-reanimated-carousel': {
    status: 'supported',
    supportTier: 'experimental',
    note: 'Carousel behavior is accepted when paired with the validated reanimated Harmony adapter and homepage smoke tests.',
  },
  'react-native-element-dropdown': {
    status: 'manual',
    supportTier: 'experimental',
    note: 'JavaScript dropdown components use React Native views, modals and gestures; validate interaction and layout in the consuming Harmony app.',
  },
  'react-native-svg-transformer': {
    status: 'supported',
    supportTier: 'experimental',
    note: 'Metro SVG transformation is accepted for bundling when paired with the validated react-native-svg Harmony adapter.',
  },
  'react-native-web': {
    status: 'supported',
    supportTier: 'verified',
    note: 'Web support dependency has no Harmony native runtime surface.',
  },
  zustand: {
    status: 'supported',
    supportTier: 'verified',
    note: 'State management dependency with no native surface.',
  },
  ...Object.fromEntries(
    CAPABILITY_DEFINITIONS.map((definition) => [
      definition.packageName,
      {
        status: definition.status,
        supportTier: definition.supportTier,
        note: definition.note,
        docsUrl: definition.docsUrl,
      } satisfies CompatibilityRecord,
    ]),
  ),
};
