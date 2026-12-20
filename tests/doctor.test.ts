import fs from 'fs-extra';
import os from 'os';
import path from 'path';
import { TOOLKIT_PACKAGE_NAME, TOOLKIT_VERSION } from '../src/core/constants';
import { UI_STACK_VALIDATED_ADAPTERS, getUiStackAdapterSpecifier } from '../src/data/uiStack';
import { buildDoctorReport } from '../src/core/report';

const managedFixtureRoot = path.join(__dirname, '..', 'fixtures', 'managed-app');
const sampleRoot = path.join(__dirname, '..', 'examples', 'official-minimal-sample');
const appShellSampleRoot = path.join(__dirname, '..', 'examples', 'official-app-shell-sample');
const uiStackSampleRoot = path.join(__dirname, '..', 'examples', 'official-ui-stack-sample');
const nativeCapabilitiesSampleRoot = path.join(
  __dirname,
  '..',
  'examples',
  'official-native-capabilities-sample',
);
const missingIdentifiersRoot = path.join(__dirname, '..', 'fixtures', 'missing-identifiers-app');
const nativePreviewRoot = path.join(__dirname, '..', 'fixtures', 'native-preview-app');
const appFoundationFixtureRoot = path.join(__dirname, '..', 'fixtures', 'app-foundation-modules-app');
const verifiedFixtureRoot = path.join(__dirname, '..', 'fixtures', 'verified-app');
const bareFixtureRoot = path.join(__dirname, '..', 'fixtures', 'bare-app');
const ccnuboxLikeFixtureRoot = path.join(__dirname, '..', 'fixtures', 'ccnubox-like-app');
const gestureHandlerFixtureRoot = path.join(__dirname, '..', 'fixtures', 'gesture-handler-app');
const v110CatalogManagedRoot = path.join(__dirname, '..', 'fixtures', 'v110-catalog-managed-app');
const v110BareRoot = path.join(__dirname, '..', 'fixtures', 'v110-bare-app');
const v110UnknownJsOnlyRoot = path.join(__dirname, '..', 'fixtures', 'v110-unknown-js-only-app');
const v110UnknownNativeLookingRoot = path.join(
  __dirname,
  '..',
  'fixtures',
  'v110-unknown-native-looking-app',
);
const v110MixedIntakeRoot = path.join(__dirname, '..', 'fixtures', 'v110-mixed-intake-app');
const thirdPartyWaveAFixtureRoot = path.join(__dirname, '..', 'fixtures', 'third-party-wave-a-app');
const thirdPartyWaveBFixtureRoot = path.join(__dirname, '..', 'fixtures', 'third-party-wave-b-app');
const missingAsyncStorageAdapterRoot = path.join(
  __dirname,
  '..',
  'fixtures',
  'third-party-wave-a-missing-async-storage-adapter-app',
);
const missingScreensAdapterRoot = path.join(
  __dirname,
  '..',
  'fixtures',
  'third-party-wave-a-missing-screens-adapter-app',
);
const missingWebViewAdapterRoot = path.join(
  __dirname,
  '..',
  'fixtures',
  'third-party-wave-b-missing-webview-adapter-app',
);
const missingMediaLibraryAdapterRoot = path.join(
  __dirname,
  '..',
  'fixtures',
  'third-party-wave-b-missing-media-library-adapter-app',
);
const missingLottieAdapterRoot = path.join(
  __dirname,
  '..',
  'fixtures',
  'third-party-wave-b-missing-lottie-adapter-app',
);
const missingSkiaAdapterRoot = path.join(
  __dirname,
  '..',
  'fixtures',
  'third-party-wave-b-missing-skia-adapter-app',
);
const thirdPartyNativeGapRoot = path.join(__dirname, '..', 'fixtures', 'third-party-native-gap-app');
const minimalRouterRoot = path.join(__dirname, '..', 'fixtures', 'minimal-router-app');
const routerMissingPluginRoot = path.join(__dirname, '..', 'fixtures', 'router-missing-plugin-app');
const missingReanimatedAdapterRoot = path.join(
  __dirname,
  '..',
  'fixtures',
  'ui-stack-missing-reanimated-adapter-app',
);
const missingSvgAdapterRoot = path.join(
  __dirname,
  '..',
  'fixtures',
  'ui-stack-missing-svg-adapter-app',
);
const missingGestureAdapterRoot = path.join(
  __dirname,
  '..',
  'fixtures',
  'ui-stack-missing-gesture-adapter-app',
);
const specifierMismatchRoot = path.join(
  __dirname,
  '..',
  'fixtures',
  'ui-stack-specifier-mismatch-app',
);

async function cleanupGeneratedArtifacts(projectRoot: string) {
  await fs.remove(path.join(projectRoot, 'harmony'));
  await fs.remove(path.join(projectRoot, '.expo-harmony'));
  await fs.remove(path.join(projectRoot, 'index.harmony.js'));
  await fs.remove(path.join(projectRoot, 'metro.harmony.config.js'));
}

async function createDoctorFixtureFromSample(): Promise<string> {
  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'expo-harmony-doctor-'));
  await fs.copy(sampleRoot, tempRoot, {
    filter: (source) =>
      !source.includes(`${path.sep}node_modules${path.sep}`) &&
      !source.endsWith(`${path.sep}node_modules`) &&
      !source.includes(`${path.sep}harmony${path.sep}`) &&
      !source.endsWith(`${path.sep}harmony`) &&
      !source.includes(`${path.sep}.expo-harmony${path.sep}`) &&
      !source.endsWith(`${path.sep}.expo-harmony`) &&
      !source.endsWith(`${path.sep}index.harmony.js`) &&
      !source.endsWith(`${path.sep}metro.harmony.config.js`),
  });
  return tempRoot;
}

async function addFakeDependency(
  projectRoot: string,
  packageName: string,
  version: string,
  options: {
    packageJson?: Record<string, unknown>;
    extraPaths?: string[];
  } = {},
): Promise<void> {
  const packageJsonPath = path.join(projectRoot, 'package.json');
  const packageJson = await fs.readJson(packageJsonPath);
  packageJson.dependencies = {
    ...(packageJson.dependencies ?? {}),
    [packageName]: version,
  };
  await fs.writeJson(packageJsonPath, packageJson, { spaces: 2 });

  if (!options.packageJson) {
    return;
  }

  const dependencyRoot = path.join(projectRoot, 'node_modules', ...packageName.split('/'));
  await fs.outputJson(
    path.join(dependencyRoot, 'package.json'),
    {
      name: packageName,
      version,
      ...options.packageJson,
    },
    { spaces: 2 },
  );

  for (const extraPath of options.extraPaths ?? []) {
    await fs.ensureDir(path.join(dependencyRoot, extraPath));
  }
}

function expectActionFragmentsInOrder(actions: string[], expectedFragments: string[]) {
  const indexes = expectedFragments.map((fragment) =>
    actions.findIndex((action) => action.includes(fragment)),
  );

  expect(indexes).not.toContain(-1);

  for (let index = 1; index < indexes.length; index += 1) {
    expect(indexes[index]).toBeGreaterThan(indexes[index - 1]);
  }
}

describe('doctor report', () => {
  it('classifies app-managed Harmony adapters without promoting their runtime evidence', async () => {
    const projectRoot = await createDoctorFixtureFromSample();
    const adapters = [
      '@react-native-ohos/jpush-react-native',
      '@react-native-ohos/react-native-blob-util',
      '@react-native-ohos/react-native-inappbrowser-reborn',
      '@react-native-ohos/react-native-linear-gradient',
      '@react-native-ohos/react-native-pdf',
    ];
    try {
      for (const name of adapters) await addFakeDependency(projectRoot, name, '1.0.0');
      await addFakeDependency(projectRoot, 'expo-modules-core', '55.0.0');
      await addFakeDependency(projectRoot, 'babel-preset-expo', '55.0.0');
      const report = await buildDoctorReport(projectRoot, { targetTier: 'experimental' });
      expect(report.eligibility).toBe('eligible');
      for (const name of adapters) {
        expect(report.dependencies.find((entry) => entry.name === name)).toMatchObject({
          status: 'manual', supportTier: 'experimental', blocking: false,
        });
      }
      const strict = await buildDoctorReport(projectRoot);
      expect(strict.eligibility).toBe('ineligible');
      expect(strict.blockingIssues.filter((issue) => adapters.includes(issue.subject ?? ''))).toHaveLength(adapters.length);
    } finally {
      await fs.remove(projectRoot);
    }
  });
  it('classifies known Expo and third-party dependencies and marks the legacy fixture as ineligible', async () => {
    const report = await buildDoctorReport(managedFixtureRoot);
    const byName = new Map(report.dependencies.map((dependency) => [dependency.name, dependency]));
    const issueCodes = report.blockingIssues.map((issue) => issue.code);

    expect(report.matrixId).toBe('expo55-rnoh082-ui-stack');
    expect(report.eligibility).toBe('ineligible');
    expect(report.expoSdkVersion).toBe(53);
    expect(byName.get('expo')?.status).toBe('supported');
    expect(byName.get('expo-constants')?.status).toBe('supported');
    expect(byName.get('expo-camera')?.status).toBe('manual');
    expect(byName.get('expo-camera')?.supportTier).toBe('preview');
    expect(byName.get('react-native-reanimated')?.status).toBe('supported');
    expect(byName.get('expo-camera')?.blocking).toBe(true);
    expect(report.summary.manual).toBeGreaterThan(0);
    expect(report.supportSummary.preview).toBeGreaterThan(0);
    expect(issueCodes).toContain('matrix.expo_sdk.unsupported');
    expect(issueCodes).toContain('dependency.not_allowed');
    expect(issueCodes).toContain('dependency.required_missing');
    expect(report.nextActions[0]).toContain('Align Expo SDK, React Native, RNOH');
    expect(report.warnings).toContain(
      'Preview-tier dependencies were detected. The toolkit can scaffold and bundle them, but runtime behavior is not part of the verified public promise yet.',
    );
  });

  it.each([
    ['7.29.2', false],
    ['8.0.5', false],
    ['9.0.0', true],
  ])('checks Babel runtime %s against the supported helper versions', async (version, blocking) => {
    const tempRoot = await createDoctorFixtureFromSample();
    try {
      const packageJsonPath = path.join(tempRoot, 'package.json');
      const packageJson = await fs.readJson(packageJsonPath);
      packageJson.dependencies['@babel/runtime'] = version;
      await fs.writeJson(packageJsonPath, packageJson, { spaces: 2 });
      const report = await buildDoctorReport(tempRoot);
      expect(report.blockingIssues.some((issue) =>
        issue.code === 'dependency.version_mismatch' && issue.subject === '@babel/runtime',
      )).toBe(blocking);
    } finally {
      await fs.remove(tempRoot);
    }
  });

  it('marks the official sample as eligible for the validated matrix', async () => {
    await cleanupGeneratedArtifacts(sampleRoot);
    const report = await buildDoctorReport(sampleRoot);

    expect(report.expoSdkVersion).toBe(55);
    expect(report.eligibility).toBe('eligible');
    expect(report.coverageProfile).toBe('managed-core');
    expect(report.blockingIssues).toHaveLength(0);
    expect(report.nextActions).toContain(
      'Stay on the verified lane: rerun `expo-harmony sync-template --project-root .`, `expo-harmony bundle --project-root .`, and `expo-harmony build-hap --project-root . --mode debug` before claiming release readiness.',
    );
    expect(report.dependencies.every((dependency) => dependency.blocking === false)).toBe(true);
  });

  it.each([
    {
      expoSdkVersion: 55,
      expoVersion: '^55.0.31',
      reactVersion: '19.2.0',
      reactNativeVersion: '0.83.10',
      matrixId: 'expo55-rn083-rnoh082-preview',
    },
    {
      expoSdkVersion: 56,
      expoVersion: '^56.0.21',
      reactVersion: '19.2.3',
      reactNativeVersion: '0.85.3',
      matrixId: 'expo56-rn085-rnoh082-preview',
    },
    {
      expoSdkVersion: 57,
      expoVersion: '^57.0.19',
      reactVersion: '19.2.3',
      reactNativeVersion: '0.86.3',
      matrixId: 'expo57-rn086-rnoh082-preview',
    },
  ])(
    'accepts the Expo $expoSdkVersion project shape on the preview lane',
    async ({ expoSdkVersion, expoVersion, reactVersion, reactNativeVersion, matrixId }) => {
      const tempRoot = await createDoctorFixtureFromSample();

      try {
        const packageJsonPath = path.join(tempRoot, 'package.json');
        const packageJson = await fs.readJson(packageJsonPath);
        packageJson.dependencies = {
          ...packageJson.dependencies,
          expo: expoVersion,
          '@expo/metro-runtime': `^${expoSdkVersion}.0.0`,
          'expo-constants': `^${expoSdkVersion}.0.0`,
          react: reactVersion,
          'react-dom': reactVersion,
          'react-native': reactNativeVersion,
          '@harmony-js/react': 'npm:react@19.1.1',
        };
        await fs.writeJson(packageJsonPath, packageJson, { spaces: 2 });

        const report = await buildDoctorReport(tempRoot, { targetTier: 'preview' });

        expect(report.matrixId).toBe(matrixId);
        expect(report.matrixSupportTier).toBe('preview');
        expect(report.expoSdkVersion).toBe(expoSdkVersion);
        expect(report.eligibility).toBe('eligible');
        expect(report.blockingIssues).toHaveLength(0);

        packageJson.dependencies['expo-status-bar'] = `^${expoSdkVersion}.0.0`;
        await fs.writeJson(packageJsonPath, packageJson, { spaces: 2 });
        const sdkModules = await buildDoctorReport(tempRoot, { targetTier: 'preview' });
        expect(sdkModules.eligibility).toBe('eligible');

        packageJson.dependencies['expo-status-bar'] = `^${expoSdkVersion + 1}.0.0`;
        await fs.writeJson(packageJsonPath, packageJson, { spaces: 2 });
        const wrongSdk = await buildDoctorReport(tempRoot, { targetTier: 'preview' });
        expect(wrongSdk.blockingIssues.some((issue) => issue.subject === 'expo-status-bar')).toBe(true);

        packageJson.dependencies['expo-status-bar'] = `^${expoSdkVersion}.0.0`;
        delete packageJson.dependencies['@harmony-js/react'];
        await fs.writeJson(packageJsonPath, packageJson, { spaces: 2 });
        const unpaired = await buildDoctorReport(tempRoot, { targetTier: 'preview' });
        expect(unpaired.eligibility).toBe('ineligible');
        expect(unpaired.blockingIssues.some((issue) => issue.message.includes('@harmony-js/react'))).toBe(true);
      } finally {
        await fs.remove(tempRoot);
      }
    },
  );

  it('keeps the Expo 56 compatibility matrix outside strict verified eligibility', async () => {
    const tempRoot = await createDoctorFixtureFromSample();

    try {
      const packageJsonPath = path.join(tempRoot, 'package.json');
      const packageJson = await fs.readJson(packageJsonPath);
      packageJson.dependencies = {
        ...packageJson.dependencies,
        expo: '^56.0.21',
        '@expo/metro-runtime': '^56.0.0',
        'expo-constants': '^56.0.0',
        react: '19.2.3',
        'react-dom': '19.2.3',
        'react-native': '0.85.3',
      };
      await fs.writeJson(packageJsonPath, packageJson, { spaces: 2 });

      const report = await buildDoctorReport(tempRoot);

      expect(report.matrixId).toBe('expo56-rn085-rnoh082-preview');
      expect(report.eligibility).toBe('ineligible');
      expect(report.blockingIssues).toContainEqual(
        expect.objectContaining({ code: 'matrix.support_tier.unsupported' }),
      );
    } finally {
      await fs.remove(tempRoot);
    }
  });

  it('classifies the dedicated verified fixture as managed-core with matrix-drift dependency buckets', async () => {
    const report = await buildDoctorReport(verifiedFixtureRoot);
    const expoDependency = report.dependencies.find((dependency) => dependency.name === 'expo');

    expect(report.eligibility).toBe('eligible');
    expect(report.coverageProfile).toBe('managed-core');
    expect(expoDependency?.gapCategory).toBe('matrix-drift');
    expect(report.nextActions[0]).toContain('Stay on the verified lane');
  });

  it('marks the official app-shell sample as eligible and exposes schemes/plugins in the report', async () => {
    await cleanupGeneratedArtifacts(appShellSampleRoot);
    const report = await buildDoctorReport(appShellSampleRoot);

    expect(report.matrixId).toBe('expo55-rnoh082-ui-stack');
    expect(report.eligibility).toBe('eligible');
    expect(report.expoConfig.schemes).toEqual(['expoharmonyappshell']);
    expect(report.expoConfig.plugins).toContain('expo-router');
    expect(report.blockingIssues).toHaveLength(0);
  });

  it('marks the official ui-stack sample as eligible for the validated matrix', async () => {
    await cleanupGeneratedArtifacts(uiStackSampleRoot);
    const report = await buildDoctorReport(uiStackSampleRoot);
    const byName = new Map(report.dependencies.map((dependency) => [dependency.name, dependency]));

    expect(report.matrixId).toBe('expo55-rnoh082-ui-stack');
    expect(report.eligibility).toBe('eligible');
    expect(byName.get('react-native-reanimated')?.status).toBe('supported');
    expect(byName.get('@react-native-oh-tpl/react-native-reanimated')?.status).toBe('supported');
    expect(byName.get('react-native-svg')?.status).toBe('supported');
    expect(byName.get('@react-native-oh-tpl/react-native-svg')?.status).toBe('supported');
    expect(report.blockingIssues).toHaveLength(0);
  });

  it('keeps preview native capabilities outside verified eligibility but classifies their support tier explicitly', async () => {
    const report = await buildDoctorReport(nativePreviewRoot);
    const byName = new Map(report.dependencies.map((dependency) => [dependency.name, dependency]));

    expect(report.targetTier).toBe('verified');
    expect(report.eligibility).toBe('ineligible');
    expect(report.coverageProfile).toBe('managed-native-heavy');
    expect(byName.get('expo-file-system')?.status).toBe('manual');
    expect(byName.get('expo-file-system')?.supportTier).toBe('preview');
    expect(byName.get('expo-file-system')?.gapCategory).toBe('official-module-gap');
    expect(byName.get('expo-image-picker')?.supportTier).toBe('preview');
    expect(byName.get('expo-location')?.supportTier).toBe('preview');
    expect(byName.get('expo-camera')?.supportTier).toBe('preview');
    expect(report.capabilities.map((capability) => capability.id)).toEqual(
      expect.arrayContaining([
        'expo-file-system',
        'expo-image-picker',
        'expo-location',
        'expo-camera',
      ]),
    );
    expect(report.capabilities.find((capability) => capability.id === 'expo-file-system')?.runtimeMode).toBe(
      'adapter',
    );
    expect(report.capabilities.find((capability) => capability.id === 'expo-image-picker')?.runtimeMode).toBe(
      'adapter',
    );
    expect(report.capabilities.every((capability) => capability.runtimeMode === 'adapter')).toBe(true);
    expect(report.capabilities.every((capability) => capability.evidence.bundle)).toBe(true);
    expect(report.capabilities.every((capability) => capability.evidence.debugBuild)).toBe(true);
    expect(report.capabilities.find((capability) => capability.id === 'expo-camera')?.evidence.device).toBe(false);
    expect(report.capabilities.filter((capability) => capability.id !== 'expo-camera').every((capability) => capability.evidence.device)).toBe(true);
    expect(report.capabilities.every((capability) => capability.evidence.release === false)).toBe(true);
    expect(report.capabilities.every((capability) => capability.evidenceSource.bundle === 'automated')).toBe(
      true,
    );
    expect(report.capabilities.every((capability) => capability.evidenceSource.debugBuild === 'automated')).toBe(
      true,
    );
    expect(report.capabilities.find((capability) => capability.id === 'expo-camera')?.evidenceSource.device).toBe('none');
    expect(report.capabilities.filter((capability) => capability.id !== 'expo-camera').every((capability) => capability.evidenceSource.device === 'manual-doc')).toBe(
      true,
    );
    expect(report.capabilities.every((capability) => capability.evidenceSource.release === 'none')).toBe(
      true,
    );
    expect(report.supportSummary.preview).toBeGreaterThan(0);
    expect(
      report.blockingIssues.some(
        (issue) => issue.code === 'dependency.not_allowed' && issue.subject === 'expo-file-system',
      ),
    ).toBe(true);
    expect(
      report.blockingIssues.some(
        (issue) => issue.code === 'dependency.not_allowed' && issue.subject === 'expo-location',
      ),
    ).toBe(true);
    expect(report.nextActions).toContain(
      'Use `expo-harmony doctor --project-root . --target-tier preview` to measure the current preview-capability baseline while keeping `latest` pinned to verified-only releases.',
    );
    expect(report.nextActions).toContain(
      'Keep combined sample smoke for regression coverage, but track bundle/debug/device/release evidence separately for each preview capability before promotion.',
    );
  });

  it('marks preview native capabilities as eligible when the doctor target tier is preview', async () => {
    const report = await buildDoctorReport(nativePreviewRoot, {
      targetTier: 'preview',
    });
    const capabilityById = new Map(report.capabilities.map((capability) => [capability.id, capability]));

    expect(report.targetTier).toBe('preview');
    expect(report.eligibility).toBe('eligible');
    expect(report.coverageProfile).toBe('managed-native-heavy');
    expect(report.blockingIssues).toHaveLength(0);
    expect(report.capabilities).toHaveLength(4);
    expect(capabilityById.get('expo-file-system')?.harmonyPermissions).toEqual([]);
    expect(capabilityById.get('expo-image-picker')?.harmonyPermissions).toEqual(
      expect.arrayContaining([
        'ohos.permission.CAMERA',
        'ohos.permission.MICROPHONE',
      ]),
    );
    expect(capabilityById.get('expo-image-picker')?.harmonyPermissions).not.toContain(
      'ohos.permission.READ_IMAGEVIDEO',
    );
    expect(capabilityById.get('expo-location')?.harmonyPermissions).toEqual(
      expect.arrayContaining([
        'ohos.permission.LOCATION',
        'ohos.permission.APPROXIMATELY_LOCATION',
        'ohos.permission.LOCATION_IN_BACKGROUND',
        'ohos.permission.ACCELEROMETER',
      ]),
    );
    expect(capabilityById.get('expo-camera')?.harmonyPermissions).toEqual(
      expect.arrayContaining(['ohos.permission.CAMERA', 'ohos.permission.MICROPHONE']),
    );
    expect(capabilityById.get('expo-file-system')?.runtimeMode).toBe('adapter');
    expect(capabilityById.get('expo-image-picker')?.evidence.bundle).toBe(true);
    expect(capabilityById.get('expo-location')?.evidence.device).toBe(true);
    expect(capabilityById.get('expo-camera')?.evidence.release).toBe(false);
    expect(capabilityById.get('expo-file-system')?.evidenceSource.bundle).toBe('automated');
    expect(capabilityById.get('expo-location')?.evidenceSource.device).toBe('manual-doc');
    expect(capabilityById.get('expo-camera')?.evidenceSource.release).toBe('none');
    expect(report.nextActions).not.toContain(
      'Use `expo-harmony doctor --project-root . --target-tier preview` to measure the current preview-capability baseline while keeping `latest` pinned to verified-only releases.',
    );
  });

  it('classifies app foundation modules as preview native bridges without claiming device acceptance', async () => {
    const strictReport = await buildDoctorReport(appFoundationFixtureRoot);
    const report = await buildDoctorReport(appFoundationFixtureRoot, {
      targetTier: 'preview',
    });
    const capabilityById = new Map(report.capabilities.map((capability) => [capability.id, capability]));
    const expectedCapabilityIds = [
      'expo-asset',
      'expo-clipboard',
      'expo-device',
      'expo-haptics',
      'expo-secure-store',
    ];

    expect(strictReport.eligibility).toBe('ineligible');
    expect(strictReport.blockingIssues.some((issue) => issue.subject === 'expo-secure-store')).toBe(true);
    expect(report.eligibility).toBe('eligible');
    expect(report.coverageProfile).toBe('managed-native-heavy');
    expect(report.capabilities.map((capability) => capability.id)).toEqual(expectedCapabilityIds);

    for (const capabilityId of expectedCapabilityIds) {
      const capability = capabilityById.get(capabilityId);
      expect(capability?.supportTier).toBe('preview');
      expect(capability?.runtimeMode).toBe('adapter');
      expect(capability?.evidence.bundle).toBe(true);
      expect(capability?.evidence.debugBuild).toBe(true);
      expect(capability?.evidence.device).toBe(false);
      expect(capability?.evidence.release).toBe(false);
      expect(capability?.evidenceSource.bundle).toBe('automated');
      expect(capability?.evidenceSource.debugBuild).toBe('automated');
      expect(capability?.evidenceSource.device).toBe('none');
      expect(capability?.evidenceSource.release).toBe('none');
    }

    expect(capabilityById.get('expo-secure-store')?.sampleRoute).toBe('/secure-store');
    expect(capabilityById.get('expo-asset')?.sampleRoute).toBe('/asset');
    expect(capabilityById.get('expo-device')?.sampleRoute).toBe('/device');
    expect(capabilityById.get('expo-clipboard')?.nativePackageNames).toEqual([]);
    expect(capabilityById.get('expo-clipboard')?.harmonyPermissions).toContain('ohos.permission.READ_PASTEBOARD');
    expect(capabilityById.get('expo-haptics')?.sampleRoute).toBe('/haptics');
  });

  it('keeps the official ui-stack sample adapter specs aligned with the validated source of truth', async () => {
    const packageJson = await fs.readJson(path.join(uiStackSampleRoot, 'package.json'));
    const dependencies = packageJson.dependencies ?? {};

    for (const adapter of UI_STACK_VALIDATED_ADAPTERS) {
      expect(dependencies[adapter.canonicalPackageName]).toBe(adapter.canonicalVersion);
      expect(dependencies[adapter.adapterPackageName]).toBe(getUiStackAdapterSpecifier(adapter));
    }
  });

  it('allows the published toolkit package to be installed as a local devDependency', async () => {
    const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'expo-harmony-toolkit-self-hosted-'));
    await fs.copy(uiStackSampleRoot, tempRoot, {
      filter: (source) =>
        !source.includes(`${path.sep}node_modules${path.sep}`) &&
        !source.endsWith(`${path.sep}node_modules`) &&
        !source.includes(`${path.sep}harmony${path.sep}`) &&
        !source.endsWith(`${path.sep}harmony`) &&
        !source.includes(`${path.sep}.expo-harmony${path.sep}`) &&
        !source.endsWith(`${path.sep}.expo-harmony`) &&
        !source.endsWith(`${path.sep}index.harmony.js`) &&
        !source.endsWith(`${path.sep}metro.harmony.config.js`),
    });

    const packageJsonPath = path.join(tempRoot, 'package.json');
    const packageJson = await fs.readJson(packageJsonPath);
    packageJson.devDependencies = {
      ...(packageJson.devDependencies ?? {}),
      [TOOLKIT_PACKAGE_NAME]: TOOLKIT_VERSION,
    };
    await fs.writeJson(packageJsonPath, packageJson, { spaces: 2 });

    const report = await buildDoctorReport(tempRoot);
    const toolkitDependency = report.dependencies.find((dependency) => dependency.name === TOOLKIT_PACKAGE_NAME);

    expect(toolkitDependency?.status).toBe('supported');
    expect(report.eligibility).toBe('eligible');
  });

  it('does not block runtime eligibility on unsupported devDependencies', async () => {
    const tempRoot = await createDoctorFixtureFromSample();
    const packageJsonPath = path.join(tempRoot, 'package.json');
    const packageJson = await fs.readJson(packageJsonPath);
    packageJson.devDependencies = {
      ...(packageJson.devDependencies ?? {}),
      'custom-build-tool': '1.0.0',
    };
    await fs.writeJson(packageJsonPath, packageJson, { spaces: 2 });

    const report = await buildDoctorReport(tempRoot);
    const dependency = report.dependencies.find((entry) => entry.name === 'custom-build-tool');

    expect(dependency?.source).toBe('devDependency');
    expect(dependency?.blocking).toBe(false);
    expect(report.blockingIssues.some((issue) => issue.subject === 'custom-build-tool')).toBe(false);
    expect(report.eligibility).toBe('eligible');
  });

  it('flags missing native identifiers as a blocking issue', async () => {
    const report = await buildDoctorReport(missingIdentifiersRoot);

    expect(report.eligibility).toBe('ineligible');
    expect(report.blockingIssues.some((issue) => issue.code === 'config.native_identifier.missing')).toBe(true);
  });

  it('flags router peer and scheme issues for the incomplete router fixture', async () => {
    const report = await buildDoctorReport(minimalRouterRoot);
    const issueCodes = report.blockingIssues.map((issue) => issue.code);

    expect(report.eligibility).toBe('ineligible');
    expect(issueCodes).toContain('dependency.router_peer_missing');
    expect(issueCodes).toContain('config.scheme.missing');
  });

  it('flags router plugin issues for the router fixture without plugins config', async () => {
    const report = await buildDoctorReport(routerMissingPluginRoot);

    expect(report.eligibility).toBe('ineligible');
    expect(report.blockingIssues.some((issue) => issue.code === 'config.router_plugin.missing')).toBe(true);
  });

  it('flags outdated router bundle scripts that still point to index.js', async () => {
    const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'expo-harmony-router-script-'));
    await fs.copy(appShellSampleRoot, tempRoot, {
      filter: (source) =>
        !source.includes(`${path.sep}node_modules${path.sep}`) &&
        !source.endsWith(`${path.sep}node_modules`),
    });

    const packageJsonPath = path.join(tempRoot, 'package.json');
    const packageJson = await fs.readJson(packageJsonPath);
    delete packageJson.scripts['harmony:bundle'];
    packageJson.scripts['bundle:harmony'] =
      'node ./node_modules/react-native/cli.js bundle-harmony --dev false --entry-file "$PWD/index.js" --bundle-output "$PWD/harmony/entry/src/main/resources/rawfile/bundle.harmony.js" --assets-dest "$PWD/harmony/entry/src/main/resources/rawfile/assets" --config "$PWD/metro.harmony.config.js"';
    await fs.writeJson(packageJsonPath, packageJson, { spaces: 2 });

    const report = await buildDoctorReport(tempRoot);

    expect(report.eligibility).toBe('ineligible');
    expect(report.blockingIssues.some((issue) => issue.code === 'config.bundle_script.mismatch')).toBe(true);
  }, 15000);

  it('flags router bundle scripts that bypass the toolkit bundle command', async () => {
    const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'expo-harmony-router-command-'));
    await fs.copy(appShellSampleRoot, tempRoot, {
      filter: (source) =>
        !source.includes(`${path.sep}node_modules${path.sep}`) &&
        !source.endsWith(`${path.sep}node_modules`),
    });

    const packageJsonPath = path.join(tempRoot, 'package.json');
    const packageJson = await fs.readJson(packageJsonPath);
    packageJson.scripts['harmony:bundle'] =
      'react-native bundle-harmony --dev false --entry-file index.harmony.js --bundle-output harmony/entry/src/main/resources/rawfile/bundle.harmony.js --assets-dest harmony/entry/src/main/resources/rawfile/assets --config ./metro.harmony.config.js';
    await fs.writeJson(packageJsonPath, packageJson, { spaces: 2 });

    const report = await buildDoctorReport(tempRoot);

    expect(report.eligibility).toBe('ineligible');
    expect(report.blockingIssues.some((issue) => issue.code === 'config.bundle_script.mismatch')).toBe(true);
  }, 15000);

  it('flags a missing reanimated adapter as a blocking issue', async () => {
    const report = await buildDoctorReport(missingReanimatedAdapterRoot);

    expect(report.eligibility).toBe('ineligible');
    expect(
      report.blockingIssues.some(
        (issue) =>
          issue.code === 'dependency.required_missing' &&
          issue.subject === '@react-native-oh-tpl/react-native-reanimated',
      ),
    ).toBe(true);
  });

  it('flags a missing svg adapter as a blocking issue', async () => {
    const report = await buildDoctorReport(missingSvgAdapterRoot);

    expect(report.eligibility).toBe('ineligible');
    expect(
      report.blockingIssues.some(
        (issue) =>
          issue.code === 'dependency.required_missing' &&
          issue.subject === '@react-native-oh-tpl/react-native-svg',
      ),
    ).toBe(true);
  });

  it('classifies the dedicated gesture-handler fixture as a third-party-native-heavy unblocker', async () => {
    const report = await buildDoctorReport(gestureHandlerFixtureRoot);
    const experimentalReport = await buildDoctorReport(gestureHandlerFixtureRoot, {
      targetTier: 'experimental',
    });

    expect(report.eligibility).toBe('ineligible');
    expect(report.coverageProfile).toBe('third-party-native-heavy');
    expect(
      report.dependencies.find((dependency) => dependency.name === 'react-native-gesture-handler')?.gapCategory,
    ).toBe('third-party-native-gap');
    expect(
      report.blockingIssues.some(
        (issue) =>
          issue.code === 'dependency.not_allowed' && issue.subject === 'react-native-gesture-handler',
      ),
    ).toBe(true);
    expect(report.nextActions).toContain(
      'Isolate third-party native packages and onboard them through the mainline capability catalog one by one; start with `react-native-gesture-handler` if it is present, and treat unknown native surfaces as explicit unblockers rather than matrix drift.',
    );
    expect(report.nextActions).toContain(
      'Keep `react-native-gesture-handler` on the formal experimental slice until its Harmony adapter path closes device and release evidence.',
    );
    expect(experimentalReport.eligibility).toBe('eligible');
    expect(
      experimentalReport.capabilities.find(
        (capability) => capability.id === 'react-native-gesture-handler',
      )?.sampleRoute,
    ).toBe('/gesture-handler');
    expect(experimentalReport.capabilities.find((capability) => capability.id === 'react-native-gesture-handler')?.runtimeMode).toBe(
      'adapter',
    );
    expect(
      experimentalReport.capabilities.find((capability) => capability.id === 'react-native-gesture-handler')?.evidence.device,
    ).toBe(false);
  });

  it('still flags the matrix regression fixture when the gesture-handler adapter is missing', async () => {
    const report = await buildDoctorReport(missingGestureAdapterRoot);

    expect(report.eligibility).toBe('ineligible');
    expect(
      report.blockingIssues.some(
        (issue) =>
          issue.code === 'dependency.required_missing' &&
          issue.subject === '@react-native-oh-tpl/react-native-gesture-handler',
      ),
    ).toBe(true);
    expect(
      report.blockingIssues.some(
        (issue) =>
          issue.code === 'dependency.not_allowed' && issue.subject === 'react-native-gesture-handler',
      ),
    ).toBe(true);
  });

  it('classifies third-party Wave A as formal experimental capabilities without widening preview', async () => {
    const strictReport = await buildDoctorReport(thirdPartyWaveAFixtureRoot);
    const previewReport = await buildDoctorReport(thirdPartyWaveAFixtureRoot, {
      targetTier: 'preview',
    });
    const experimentalReport = await buildDoctorReport(thirdPartyWaveAFixtureRoot, {
      targetTier: 'experimental',
    });
    const capabilityById = new Map(
      experimentalReport.capabilities.map((capability) => [capability.id, capability]),
    );

    expect(strictReport.eligibility).toBe('ineligible');
    expect(previewReport.eligibility).toBe('ineligible');
    expect(experimentalReport.eligibility).toBe('eligible');
    expect(experimentalReport.coverageProfile).toBe('third-party-native-heavy');
    expect(experimentalReport.capabilities.map((capability) => capability.id)).toEqual([
      'async-storage',
      'react-native-safe-area-context',
      'react-native-screens',
    ]);

    expect(capabilityById.get('async-storage')?.runtimeMode).toBe('adapter');
    expect(capabilityById.get('async-storage')?.nativePackageNames).toEqual([
      '@react-native-oh-tpl/async-storage',
    ]);
    expect(capabilityById.get('react-native-screens')?.runtimeMode).toBe('adapter');
    expect(capabilityById.get('react-native-screens')?.nativePackageNames).toEqual([
      '@react-native-oh-tpl/react-native-screens',
    ]);
    expect(capabilityById.get('react-native-safe-area-context')?.runtimeMode).toBe('adapter');
    expect(capabilityById.get('react-native-safe-area-context')?.nativePackageNames).toEqual([]);

    for (const capability of experimentalReport.capabilities) {
      expect(capability.supportTier).toBe('experimental');
      expect(capability.evidence.bundle).toBe(true);
      expect(capability.evidence.debugBuild).toBe(true);
      expect(capability.evidence.device).toBe(false);
      expect(capability.evidence.release).toBe(false);
      expect(capability.evidenceSource.bundle).toBe('automated');
      expect(capability.evidenceSource.debugBuild).toBe('automated');
      expect(capability.evidenceSource.device).toBe('none');
      expect(capability.evidenceSource.release).toBe('none');
    }

    expect(
      strictReport.blockingIssues.some(
        (issue) =>
          issue.code === 'dependency.not_allowed' &&
          issue.subject === '@react-native-async-storage/async-storage',
      ),
    ).toBe(true);
    expect(
      previewReport.blockingIssues.some(
        (issue) =>
          issue.code === 'dependency.not_allowed' &&
          issue.subject === 'react-native-screens',
      ),
    ).toBe(true);
    expect(
      experimentalReport.blockingIssues.some((issue) => issue.code === 'dependency.not_allowed'),
    ).toBe(false);
    expect(experimentalReport.nextActions).toContain(
      'Keep Third-party Native Wave A on `doctor --target-tier experimental`: pair async-storage and screens with their Harmony adapters, keep safe-area on the toolkit shim, and record fallback paths before any promotion when device/release evidence cannot close in v1.11.x.',
    );
  });

  it('requires formal Wave A adapters for async-storage and screens in both directions', async () => {
    const missingAsyncStorageReport = await buildDoctorReport(missingAsyncStorageAdapterRoot, {
      targetTier: 'experimental',
    });
    const missingScreensReport = await buildDoctorReport(missingScreensAdapterRoot, {
      targetTier: 'experimental',
    });
    const asyncStorageAdapterOnlyRoot = await createDoctorFixtureFromSample();
    const screensAdapterOnlyRoot = await createDoctorFixtureFromSample();

    await addFakeDependency(
      asyncStorageAdapterOnlyRoot,
      '@react-native-oh-tpl/async-storage',
      '1.21.0-0.2.2',
    );
    await addFakeDependency(
      screensAdapterOnlyRoot,
      '@react-native-oh-tpl/react-native-screens',
      '4.8.1-rc.3',
    );

    const asyncStorageAdapterOnlyReport = await buildDoctorReport(asyncStorageAdapterOnlyRoot, {
      targetTier: 'experimental',
    });
    const screensAdapterOnlyReport = await buildDoctorReport(screensAdapterOnlyRoot, {
      targetTier: 'experimental',
    });

    expect(
      missingAsyncStorageReport.blockingIssues.some(
        (issue) =>
          issue.code === 'dependency.required_missing' &&
          issue.subject === '@react-native-oh-tpl/async-storage',
      ),
    ).toBe(true);
    expect(
      missingScreensReport.blockingIssues.some(
        (issue) =>
          issue.code === 'dependency.required_missing' &&
          issue.subject === '@react-native-oh-tpl/react-native-screens',
      ),
    ).toBe(true);
    expect(
      asyncStorageAdapterOnlyReport.blockingIssues.some(
        (issue) =>
          issue.code === 'dependency.required_missing' &&
          issue.subject === '@react-native-async-storage/async-storage',
      ),
    ).toBe(true);
    expect(
      screensAdapterOnlyReport.blockingIssues.some(
        (issue) =>
          issue.code === 'dependency.required_missing' &&
          issue.subject === 'react-native-screens',
      ),
    ).toBe(true);
  });

  it('classifies third-party Wave B as ccnubox-first formal experimental capabilities without widening preview', async () => {
    const strictReport = await buildDoctorReport(thirdPartyWaveBFixtureRoot);
    const previewReport = await buildDoctorReport(thirdPartyWaveBFixtureRoot, {
      targetTier: 'preview',
    });
    const experimentalReport = await buildDoctorReport(thirdPartyWaveBFixtureRoot, {
      targetTier: 'experimental',
    });
    const capabilityById = new Map(
      experimentalReport.capabilities.map((capability) => [capability.id, capability]),
    );

    expect(strictReport.eligibility).toBe('ineligible');
    expect(previewReport.eligibility).toBe('ineligible');
    expect(experimentalReport.eligibility).toBe('eligible');
    expect(experimentalReport.coverageProfile).toBe('third-party-native-heavy');
    expect(experimentalReport.capabilities.map((capability) => capability.id)).toEqual([
      'react-native-skia',
      'expo-media-library',
      'expo-notifications',
      'jpush-react-native',
      'lottie-react-native',
      'react-native-webview',
    ]);

    expect(capabilityById.get('react-native-webview')?.runtimeMode).toBe('adapter');
    expect(capabilityById.get('react-native-webview')?.nativePackageNames).toEqual([
      '@react-native-oh-tpl/react-native-webview',
    ]);
    expect(capabilityById.get('expo-media-library')?.nativePackageNames).toEqual([
      '@react-native-oh-tpl/camera-roll',
    ]);
    expect(capabilityById.get('expo-notifications')?.runtimeMode).toBe('shim');
    expect(capabilityById.get('jpush-react-native')?.nativePackageNames).toEqual([
      'jcore-react-native',
    ]);
    expect(capabilityById.get('lottie-react-native')?.nativePackageNames).toEqual([
      '@react-native-oh-tpl/lottie-react-native',
    ]);
    expect(capabilityById.get('react-native-skia')?.nativePackageNames).toEqual([
      '@react-native-oh-tpl/react-native-skia',
    ]);

    for (const capability of experimentalReport.capabilities) {
      expect(capability.supportTier).toBe('experimental');
      expect(capability.evidence.bundle).toBe(true);
      expect(capability.evidence.debugBuild).toBe(true);
      expect(capability.evidence.device).toBe(false);
      expect(capability.evidence.release).toBe(false);
      expect(capability.evidenceSource.bundle).toBe('automated');
      expect(capability.evidenceSource.debugBuild).toBe('automated');
      expect(capability.evidenceSource.device).toBe('none');
      expect(capability.evidenceSource.release).toBe('none');
    }

    expect(
      strictReport.blockingIssues.some(
        (issue) => issue.code === 'dependency.not_allowed' && issue.subject === 'react-native-webview',
      ),
    ).toBe(true);
    expect(
      previewReport.blockingIssues.some(
        (issue) => issue.code === 'dependency.not_allowed' && issue.subject === 'expo-media-library',
      ),
    ).toBe(true);
    expect(
      experimentalReport.blockingIssues.some((issue) => issue.code === 'dependency.not_allowed'),
    ).toBe(false);
    expect(experimentalReport.nextActions).toContain(
      'Keep Third-party Native Wave B on `doctor --target-tier experimental`: pair ccnubox WebView, media-library, Lottie, and Skia surfaces with their Harmony adapters, keep JPush runtime evidence separate, and record fallback paths if release/runtime evidence cannot close in v1.11.x.',
    );
  });

  it('requires formal Wave B adapters for ccnubox native surfaces in both directions', async () => {
    const missingWebViewReport = await buildDoctorReport(missingWebViewAdapterRoot, {
      targetTier: 'experimental',
    });
    const missingMediaLibraryReport = await buildDoctorReport(missingMediaLibraryAdapterRoot, {
      targetTier: 'experimental',
    });
    const missingLottieReport = await buildDoctorReport(missingLottieAdapterRoot, {
      targetTier: 'experimental',
    });
    const missingSkiaReport = await buildDoctorReport(missingSkiaAdapterRoot, {
      targetTier: 'experimental',
    });
    const webViewAdapterOnlyRoot = await createDoctorFixtureFromSample();
    const mediaLibraryAdapterOnlyRoot = await createDoctorFixtureFromSample();
    const lottieAdapterOnlyRoot = await createDoctorFixtureFromSample();
    const skiaAdapterOnlyRoot = await createDoctorFixtureFromSample();

    await addFakeDependency(
      webViewAdapterOnlyRoot,
      '@react-native-oh-tpl/react-native-webview',
      '13.10.3',
    );
    await addFakeDependency(
      mediaLibraryAdapterOnlyRoot,
      '@react-native-oh-tpl/camera-roll',
      '7.8.4-rc.2',
    );
    await addFakeDependency(
      lottieAdapterOnlyRoot,
      '@react-native-oh-tpl/lottie-react-native',
      '6.4.1-0.1.9-1',
    );
    await addFakeDependency(
      skiaAdapterOnlyRoot,
      '@react-native-oh-tpl/react-native-skia',
      '1.3.8-rc.1',
    );

    const webViewAdapterOnlyReport = await buildDoctorReport(webViewAdapterOnlyRoot, {
      targetTier: 'experimental',
    });
    const mediaLibraryAdapterOnlyReport = await buildDoctorReport(mediaLibraryAdapterOnlyRoot, {
      targetTier: 'experimental',
    });
    const lottieAdapterOnlyReport = await buildDoctorReport(lottieAdapterOnlyRoot, {
      targetTier: 'experimental',
    });
    const skiaAdapterOnlyReport = await buildDoctorReport(skiaAdapterOnlyRoot, {
      targetTier: 'experimental',
    });

    expect(
      missingWebViewReport.blockingIssues.some(
        (issue) =>
          issue.code === 'dependency.required_missing' &&
          issue.subject === '@react-native-oh-tpl/react-native-webview',
      ),
    ).toBe(true);
    expect(
      missingMediaLibraryReport.blockingIssues.some(
        (issue) =>
          issue.code === 'dependency.required_missing' &&
          issue.subject === '@react-native-oh-tpl/camera-roll',
      ),
    ).toBe(true);
    expect(
      missingLottieReport.blockingIssues.some(
        (issue) =>
          issue.code === 'dependency.required_missing' &&
          issue.subject === '@react-native-oh-tpl/lottie-react-native',
      ),
    ).toBe(true);
    expect(
      missingSkiaReport.blockingIssues.some(
        (issue) =>
          issue.code === 'dependency.required_missing' &&
          issue.subject === '@react-native-oh-tpl/react-native-skia',
      ),
    ).toBe(true);
    expect(
      webViewAdapterOnlyReport.blockingIssues.some(
        (issue) =>
          issue.code === 'dependency.required_missing' &&
          issue.subject === 'react-native-webview',
      ),
    ).toBe(true);
    expect(
      mediaLibraryAdapterOnlyReport.blockingIssues.some(
        (issue) =>
          issue.code === 'dependency.required_missing' &&
          issue.subject === 'expo-media-library',
      ),
    ).toBe(true);
    expect(
      lottieAdapterOnlyReport.blockingIssues.some(
        (issue) =>
          issue.code === 'dependency.required_missing' &&
          issue.subject === 'lottie-react-native',
      ),
    ).toBe(true);
    expect(
      skiaAdapterOnlyReport.blockingIssues.some(
        (issue) =>
          issue.code === 'dependency.required_missing' &&
          issue.subject === '@shopify/react-native-skia',
      ),
    ).toBe(true);
  });

  it('flags adapter Git spec drift as a blocking issue', async () => {
    const report = await buildDoctorReport(specifierMismatchRoot);

    expect(report.eligibility).toBe('ineligible');
    expect(report.blockingIssues.some((issue) => issue.code === 'dependency.specifier_mismatch')).toBe(true);
  });

  it('classifies the official native capabilities sample as preview-eligible', async () => {
    await cleanupGeneratedArtifacts(nativeCapabilitiesSampleRoot);
    const report = await buildDoctorReport(nativeCapabilitiesSampleRoot, {
      targetTier: 'preview',
    });

    expect(report.matrixId).toBe('expo55-rnoh082-ui-stack');
    expect(report.eligibility).toBe('eligible');
    expect(report.capabilities.map((capability) => capability.id)).toEqual(
      expect.arrayContaining([
        'expo-file-system',
        'expo-image-picker',
        'expo-location',
        'expo-camera',
      ]),
    );
  });

  it('classifies unresolved unknown dependencies separately from native-risk packages', async () => {
    const tempRoot = await createDoctorFixtureFromSample();
    await addFakeDependency(tempRoot, 'left-pad', '1.3.0');

    const report = await buildDoctorReport(tempRoot);
    const dependency = report.dependencies.find((entry) => entry.name === 'left-pad');

    expect(dependency?.status).toBe('unknown');
    expect(dependency?.buildabilityRisk).toBe('unresolved');
    expect(
      report.warnings.includes(
        'Some unknown dependencies could not be inspected because their installed package metadata was unavailable. Install dependencies before treating the doctor report as a buildability signal.',
      ),
    ).toBe(true);
  });

  it('treats unknown JavaScript-only dependencies as lower buildability risk', async () => {
    const tempRoot = await createDoctorFixtureFromSample();
    await addFakeDependency(tempRoot, 'left-pad', '1.3.0', {
      packageJson: {
        main: 'index.js',
      },
    });

    const report = await buildDoctorReport(tempRoot);
    const dependency = report.dependencies.find((entry) => entry.name === 'left-pad');

    expect(dependency?.status).toBe('unknown');
    expect(dependency?.buildabilityRisk).toBe('js-only-unknown');
    expect(dependency?.gapCategory).toBe('matrix-drift');
    expect(dependency?.blocking).toBe(false);
    expect(report.blockingIssues.some((issue) => issue.subject === 'left-pad')).toBe(false);
    expect(
      report.warnings.includes(
        'Some unknown dependencies look JavaScript-only. They remain outside the public matrix, but they are less likely to block bundling or a debug HAP build outright.',
      ),
    ).toBe(true);
  });

  it('treats unknown dependencies with native markers as native-risk', async () => {
    const tempRoot = await createDoctorFixtureFromSample();
    await addFakeDependency(tempRoot, 'mystery-native-module', '1.0.0', {
      packageJson: {
        main: 'index.js',
      },
      extraPaths: ['android'],
    });

    const report = await buildDoctorReport(tempRoot);
    const dependency = report.dependencies.find((entry) => entry.name === 'mystery-native-module');

    expect(dependency?.status).toBe('unknown');
    expect(dependency?.buildabilityRisk).toBe('native-risk');
    expect(dependency?.gapCategory).toBe('third-party-native-gap');
    expect(
      report.warnings.includes(
        'Some unknown dependencies appear to carry native surfaces. Treat them as real Harmony portability risks until they are explicitly onboarded.',
      ),
    ).toBe(true);
  });

  it('classifies the dedicated bare fixture onto the bare workflow track', async () => {
    const report = await buildDoctorReport(bareFixtureRoot);
    const expoBuildProperties = report.dependencies.find(
      (dependency) => dependency.name === 'expo-build-properties',
    );

    expect(report.eligibility).toBe('ineligible');
    expect(report.coverageProfile).toBe('bare');
    expect(expoBuildProperties?.gapCategory).toBe('bare-workflow-gap');
    expect(report.nextActions).toContain(
      'Keep this project on the bare workflow track for now: preserve the native directories, use `expo-harmony doctor --project-root .` for classification, keep release HAP/runtime evidence as the v1.11.x blocker, and do not call it release-ready until that evidence closes.',
    );
  });

  it('supports ccnubox-like intake overrides so sidecar-bound projects are not forced onto the bare lane', async () => {
    const report = await buildDoctorReport(ccnuboxLikeFixtureRoot, {
      targetTier: 'experimental',
    });

    expect(report.eligibility).toBe('eligible');
    expect(report.coverageProfile).toBe('managed-native-heavy');
    expect(report.expoConfig.plugins).toEqual(['expo-router']);
    expect(report.dependencies.some((dependency) => dependency.name === '@ant-design/react-native')).toBe(true);
    expect(report.dependencies.some((dependency) => dependency.name === 'mx-jpush-expo')).toBe(true);
    expect(report.dependencies.some((dependency) => dependency.name === 'jpush-react-native')).toBe(true);
    expect(
      report.dependencies.some((dependency) => dependency.name === '@react-native-async-storage/async-storage'),
    ).toBe(true);
    expect(report.dependencies.some((dependency) => dependency.name === '@react-native-oh-tpl/async-storage')).toBe(
      true,
    );
    expect(report.dependencies.some((dependency) => dependency.name === '@shopify/react-native-skia')).toBe(true);
    expect(report.dependencies.some((dependency) => dependency.name === '@react-native-oh-tpl/react-native-skia')).toBe(true);
    expect(report.dependencies.some((dependency) => dependency.name === 'react-native-webview')).toBe(true);
    expect(report.dependencies.some((dependency) => dependency.name === '@react-native-oh-tpl/react-native-webview')).toBe(true);
    expect(report.dependencies.some((dependency) => dependency.name === 'lottie-react-native')).toBe(true);
    expect(report.dependencies.some((dependency) => dependency.name === '@react-native-oh-tpl/lottie-react-native')).toBe(true);
    expect(report.dependencies.some((dependency) => dependency.name === 'expo-media-library')).toBe(true);
    expect(report.dependencies.some((dependency) => dependency.name === '@react-native-oh-tpl/camera-roll')).toBe(true);
    expect(report.dependencies.some((dependency) => dependency.name === 'expo-notifications')).toBe(true);
    expect(report.blockingIssues).toHaveLength(0);
    expect(report.nextActions).toContain(
      'After every native-capability change, rerun `expo-harmony sync-template --project-root .`, `expo-harmony bundle --project-root .`, and `expo-harmony build-hap --project-root . --mode debug` to keep the managed sidecar and preview evidence aligned.',
    );
    expect(report.nextActions).not.toContain(
      'Keep this project on the bare workflow track for now: preserve the native directories, use `expo-harmony doctor --project-root .` for classification, and only claim verified support after bare workflow support lands in the mainline capability catalog.',
    );
    expect(report.advisories).toContain(
      'Expo Harmony doctor forced coverage profile to managed-native-heavy.',
    );
  });

  it('classifies the dedicated third-party native fixture separately from matrix drift', async () => {
    const report = await buildDoctorReport(thirdPartyNativeGapRoot);
    const dependency = report.dependencies.find((entry) => entry.name === 'mystery-native-module');

    expect(report.eligibility).toBe('ineligible');
    expect(report.coverageProfile).toBe('third-party-native-heavy');
    expect(dependency?.status).toBe('unknown');
    expect(dependency?.buildabilityRisk).toBe('native-risk');
    expect(dependency?.gapCategory).toBe('third-party-native-gap');
    expect(report.nextActions).toContain(
      'Inspect unknown native-looking dependencies and either replace them, gate them behind preview work, or onboard them explicitly before promising Harmony portability.',
    );
  });

  it('keeps the v1.10 catalog-covered fixture on the managed-core build gate', async () => {
    const report = await buildDoctorReport(v110CatalogManagedRoot);

    expect(report.eligibility).toBe('eligible');
    expect(report.coverageProfile).toBe('managed-core');
    expect(report.blockingIssues).toHaveLength(0);
    expect(report.nextActions).toEqual([
      'Stay on the verified lane: rerun `expo-harmony sync-template --project-root .`, `expo-harmony bundle --project-root .`, and `expo-harmony build-hap --project-root . --mode debug` before claiming release readiness.',
    ]);
  });

  it('classifies the v1.10 bare fixture as bare instead of managed-core', async () => {
    const report = await buildDoctorReport(v110BareRoot);
    const expoBuildProperties = report.dependencies.find(
      (dependency) => dependency.name === 'expo-build-properties',
    );

    expect(report.coverageProfile).toBe('bare');
    expect(report.coverageProfile).not.toBe('managed-core');
    expect(expoBuildProperties?.gapCategory).toBe('bare-workflow-gap');
    expect(report.nextActions[0]).toContain('Keep this project on the bare workflow track');
  });

  it('keeps v1.10 unknown JavaScript-only intake lower risk and leaves the build gate last', async () => {
    const report = await buildDoctorReport(v110UnknownJsOnlyRoot);
    const leftPad = report.dependencies.find((dependency) => dependency.name === 'left-pad');

    expect(report.coverageProfile).toBe('managed-core');
    expect(leftPad?.buildabilityRisk).toBe('js-only-unknown');
    expect(leftPad?.gapCategory).toBe('matrix-drift');
    expect(leftPad?.blocking).toBe(false);
    expectActionFragmentsInOrder(report.nextActions, [
      'Unknown JavaScript-only packages still sit outside the public matrix',
      'Stay on the verified lane',
    ]);
  });

  it('keeps v1.10 unknown native-looking intake on the third-party native blocker path', async () => {
    const report = await buildDoctorReport(v110UnknownNativeLookingRoot);
    const mysteryNative = report.dependencies.find(
      (dependency) => dependency.name === 'mystery-native-module',
    );

    expect(report.coverageProfile).toBe('third-party-native-heavy');
    expect(mysteryNative?.buildabilityRisk).toBe('native-risk');
    expect(mysteryNative?.gapCategory).toBe('third-party-native-gap');
    expect(mysteryNative?.blocking).toBe(true);
    expectActionFragmentsInOrder(report.nextActions, [
      'Isolate third-party native packages',
      'Inspect unknown native-looking dependencies',
    ]);
  });

  it('keeps v1.10 mixed intake gap categories and next-action ordering stable', async () => {
    const report = await buildDoctorReport(v110MixedIntakeRoot);
    const byName = new Map(report.dependencies.map((dependency) => [dependency.name, dependency]));

    expect(report.coverageProfile).toBe('third-party-native-heavy');
    expect(byName.get('expo-secure-store')?.gapCategory).toBe('official-module-gap');
    expect(byName.get('react-native-gesture-handler')?.gapCategory).toBe('third-party-native-gap');
    expect(byName.get('mystery-native-module')?.buildabilityRisk).toBe('native-risk');
    expect(byName.get('mystery-native-module')?.gapCategory).toBe('third-party-native-gap');
    expect(byName.get('left-pad')?.buildabilityRisk).toBe('js-only-unknown');
    expect(byName.get('left-pad')?.gapCategory).toBe('matrix-drift');
    expect(
      report.blockingIssues.some(
        (issue) => issue.code === 'dependency.not_allowed' && issue.subject === 'expo-secure-store',
      ),
    ).toBe(true);
    expect(
      report.blockingIssues.some(
        (issue) =>
          issue.code === 'dependency.not_allowed' && issue.subject === 'react-native-gesture-handler',
      ),
    ).toBe(true);
    expect(report.nextActions).toContain(
      'Isolate third-party native packages and onboard them through the mainline capability catalog one by one; start with `react-native-gesture-handler` if it is present, and treat unknown native surfaces as explicit unblockers rather than matrix drift.',
    );
    expectActionFragmentsInOrder(report.nextActions, [
      'Use `expo-harmony doctor --project-root . --target-tier preview`',
      'Keep combined sample smoke',
      'Keep `react-native-gesture-handler` on the formal experimental slice',
      'Inspect unknown native-looking dependencies',
      'Unknown JavaScript-only packages still sit outside the public matrix',
    ]);
  });
});
