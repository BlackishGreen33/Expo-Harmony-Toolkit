import vm from 'node:vm';
import { renderMetroConfig } from '../src/core/template/metro';
import fs from 'fs-extra';
import JSON5 from 'json5';
import os from 'os';
import path from 'path';
import ts from 'typescript';
import { runInNewContext } from 'node:vm';
import { TOOLKIT_VERSION } from '../src/core/constants';
import { initProject, syncProjectTemplate } from '../src/core/template';
import { readManifest, readToolkitConfig, writeBuildReport } from '../src/core/metadata';

const fixtureRoot = path.join(__dirname, '..', 'fixtures', 'managed-app');
const nativePreviewFixtureRoot = path.join(__dirname, '..', 'fixtures', 'native-preview-app');
const appFoundationFixtureRoot = path.join(__dirname, '..', 'fixtures', 'app-foundation-modules-app');
const ccnuboxLikeFixtureRoot = path.join(__dirname, '..', 'fixtures', 'ccnubox-like-app');

async function createTempFixture(): Promise<string> {
  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'expo-harmony-toolkit-'));
  await fs.copy(fixtureRoot, tempRoot);
  return tempRoot;
}

async function createTempPreviewFixture(): Promise<string> {
  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'expo-harmony-preview-toolkit-'));
  await fs.copy(nativePreviewFixtureRoot, tempRoot);
  return tempRoot;
}

async function createTempAppFoundationFixture(): Promise<string> {
  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'expo-harmony-foundation-toolkit-'));
  await fs.copy(appFoundationFixtureRoot, tempRoot);
  return tempRoot;
}

async function createTempCcnuboxLikeFixture(): Promise<string> {
  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'expo-harmony-ccnubox-like-'));
  await fs.copy(ccnuboxLikeFixtureRoot, tempRoot);
  return tempRoot;
}

async function writeLocalSigningConfig(projectRoot: string): Promise<void> {
  await fs.outputJson(
    path.join(projectRoot, '.expo-harmony', 'signing.local.json'),
    {
      signingConfigs: [
        {
          name: 'default',
          type: 'HarmonyOS',
          material: {
            storeFile: './signing/release.p12',
            storePassword: 'release-store-password',
            keyAlias: 'release-key',
            keyPassword: 'release-key-password',
          },
        },
      ],
      products: [
        {
          name: 'default',
          signingConfig: 'default',
        },
      ],
    },
    { spaces: 2 },
  );
}

describe('init project', () => {
  it('initializes ArkWeb before the RNOH worker only for WebView projects', async () => {
    for (const withWebView of [false, true]) {
      const projectRoot = await (withWebView ? createTempCcnuboxLikeFixture() : createTempFixture());
      await initProject(projectRoot, false);
      const entry = await fs.readFile(path.join(projectRoot, 'harmony/entry/src/main/ets/entryability/EntryAbility.ets'), 'utf8');
      const calls: string[] = [];
      const exports: Record<string, any> = {};
      runInNewContext(ts.transpileModule(entry, {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
      }).outputText, { exports, require: (name: string) => {
        if (name === '@ohos.web.webview') return { WebviewController: { initializeWebEngine: () => calls.push('arkweb') } };
        return { RNAbility: class { onCreate() { calls.push('worker'); } } };
      } });
      new exports.default().onCreate({}, {});
      expect(calls).toEqual(withWebView ? ['arkweb', 'worker'] : ['worker']);
      if (!withWebView) expect(entry).not.toContain('@ohos.web.webview');
    }
  });

  it('registers Expo schemes for implicit native deep links without changing the Expo config', async () => {
    const projectRoot = await createTempFixture();
    const configPath = path.join(projectRoot, 'app.json');
    const config = await fs.readJson(configPath);
    config.expo.scheme = ['sample-preview', 'sample', 'sample'];
    await fs.writeJson(configPath, config);
    await initProject(projectRoot, false);
    const modulePath = path.join(projectRoot, 'harmony/entry/src/main/module.json5');
    const moduleConfig = JSON5.parse(await fs.readFile(modulePath, 'utf8'));
    expect(moduleConfig.module.abilities[0].skills).toContainEqual({
      actions: ['ohos.want.action.viewData'],
      entities: ['entity.system.browsable'],
      uris: [{ scheme: 'sample' }, { scheme: 'sample-preview' }],
    });
    expect(moduleConfig.module.querySchemes).toEqual(['http', 'https', 'sample', 'sample-preview']);
    expect(await fs.readJson(configPath)).toEqual(config);
    const secondRun = await syncProjectTemplate(projectRoot, false);
    expect(secondRun.writtenFiles).not.toContain('harmony/entry/src/main/module.json5');
    config.expo.scheme = 'invalid://path';
    await fs.writeJson(configPath, config);
    await expect(syncProjectTemplate(projectRoot, false)).rejects.toThrow('valid URI schemes');
  });

  it('copies the Expo PNG icon into Harmony resources without overwriting a custom sidecar', async () => {
    const projectRoot = await createTempFixture();
    const configPath = path.join(projectRoot, 'app.json');
    const config = await fs.readJson(configPath);
    config.expo.icon = './icon.png';
    await fs.writeJson(configPath, config);
    const icon = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+X8rsAAAAASUVORK5CYII=', 'base64');
    await fs.writeFile(path.join(projectRoot, 'icon.png'), icon);
    await initProject(projectRoot, false);
    const outputs = [
      'harmony/AppScope/resources/base/media/app_icon.png',
      'harmony/entry/src/main/resources/base/media/foreground.png',
      'harmony/entry/src/main/resources/base/media/startIcon.png',
    ];
    for (const output of outputs) {
      expect(await fs.readFile(path.join(projectRoot, output))).toEqual(icon);
    }
    const custom = Buffer.concat([icon, Buffer.from('custom sidecar')]);
    await fs.writeFile(path.join(projectRoot, outputs[0]), custom);
    const result = await syncProjectTemplate(projectRoot, false);
    expect(result.skippedFiles).toContain(outputs[0]);
    expect(await fs.readFile(path.join(projectRoot, outputs[0]))).toEqual(custom);
    expect(await fs.readJson(configPath)).toEqual(config);

    await fs.writeFile(path.join(projectRoot, 'icon.png'), '<svg/>');
    await expect(syncProjectTemplate(projectRoot, false)).rejects.toThrow('local PNG');
    config.expo.icon = 'https://example.invalid/icon.png';
    await fs.writeJson(configPath, config);
    await expect(syncProjectTemplate(projectRoot, false)).rejects.toThrow('local PNG');
  });

  it('writes scaffold files and remains idempotent on the second run', async () => {
    const projectRoot = await createTempFixture();

    const firstRun = await initProject(projectRoot, false);
    const secondRun = await initProject(projectRoot, false);
    const packageJson = await fs.readJson(path.join(projectRoot, 'package.json'));
    const manifest = await readManifest(projectRoot);
    const toolkitConfig = await readToolkitConfig(projectRoot);
    const moduleConfig = JSON5.parse(await fs.readFile(path.join(projectRoot, 'harmony/entry/src/main/module.json5'), 'utf8'));
    expect(moduleConfig.module.querySchemes).toEqual(['http', 'https', 'com.example.expoharmonyfixture']);
    expect(moduleConfig.module.abilities[0].skills[0].uris).toEqual([{ scheme: 'com.example.expoharmonyfixture' }]);
    const appScope = JSON5.parse(await fs.readFile(path.join(projectRoot, 'harmony/AppScope/app.json5'), 'utf8'));
    // The module label is inherited from its main ability; PhotoAccessHelper matches it to the app label.
    const mainAbility = moduleConfig.module.abilities.find((ability: { name: string }) => ability.name === moduleConfig.module.mainElement);
    expect(mainAbility.label).toBe(appScope.app.label);

    expect(firstRun.sync.writtenFiles).toContain('harmony/README.md');
    expect(await fs.pathExists(path.join(projectRoot, 'metro.harmony.config.js'))).toBe(true);
    expect(await fs.readFile(path.join(projectRoot, 'metro.harmony.config.js'), 'utf8')).toContain("'@harmony-js/react/package.json'");
    expect(packageJson.scripts['harmony:init']).toBe('expo-harmony init');
    expect(packageJson.scripts['harmony:env']).toBe('expo-harmony env');
    expect(packageJson.scripts['harmony:bundle']).toBe('expo-harmony bundle');
    expect(packageJson.scripts['harmony:build:debug']).toBe('expo-harmony build-hap --mode debug');
    expect(packageJson.pnpm?.overrides).toBeUndefined();
    expect(
      await fs.pathExists(path.join(projectRoot, '.expo-harmony', 'signing.local.example.json')),
    ).toBe(true);
    expect(manifest?.toolkitVersion).toBe(TOOLKIT_VERSION);
    expect(manifest?.matrixId).toBe('expo55-rnoh082-ui-stack');
    expect(toolkitConfig?.toolkitVersion).toBe(TOOLKIT_VERSION);
    expect(toolkitConfig?.matrixId).toBe('expo55-rnoh082-ui-stack');
    expect(toolkitConfig?.coverageProfile).toBe('managed-native-heavy');
    expect(toolkitConfig?.nextActions).toContain(
      'Align Expo SDK, React Native, RNOH, and validated adapter versions to expo55-rnoh082-ui-stack, then rerun `expo-harmony doctor --project-root . --strict`.',
    );
    expect(await fs.pathExists(path.join(projectRoot, 'harmony', 'entry', 'src', 'main', 'ets', 'RNOHPackagesFactory.ets'))).toBe(true);
    expect(await fs.pathExists(path.join(projectRoot, 'harmony', 'entry', 'src', 'main', 'cpp', 'RNOHPackagesFactory.h'))).toBe(true);
    expect(await fs.pathExists(path.join(projectRoot, 'harmony', 'entry', 'src', 'main', 'cpp', 'autolinking.cmake'))).toBe(true);
    expect(await fs.pathExists(path.join(projectRoot, 'harmony', 'oh_modules', '@rnoh', 'react-native-openharmony', 'ts.ts'))).toBe(true);
    expect(await fs.readFile(path.join(projectRoot, 'harmony', 'build-profile.json5'), 'utf8')).toContain(
      'useNormalizedOHMUrl',
    );
    expect(await fs.readFile(path.join(projectRoot, 'harmony', 'entry', 'build-profile.json5'), 'utf8')).toContain(
      '**/librnoh_core.so',
    );
    expect(await fs.readFile(path.join(projectRoot, 'harmony', 'entry', 'hvigorfile.ts'), 'utf8')).toContain(
      'autolinking: null',
    );
    expect(await fs.readFile(path.join(projectRoot, 'harmony', 'entry', 'src', 'main', 'ets', 'PackageProvider.ets'), 'utf8')).toContain(
      'RNPackage',
    );
    expect(secondRun.sync.writtenFiles).toHaveLength(0);
    expect(secondRun.sync.skippedFiles).toHaveLength(0);
    expect(secondRun.sync.unchangedFiles.length).toBeGreaterThan(0);
  });

  it('detects drifted managed files without force', async () => {
    const projectRoot = await createTempFixture();

    await initProject(projectRoot, false);
    await fs.writeFile(path.join(projectRoot, 'metro.harmony.config.js'), '// drifted\n');

    const result = await syncProjectTemplate(projectRoot, false);

    expect(result.skippedFiles).toContain('metro.harmony.config.js');
    expect(result.warnings).toContain(
      '[sidecar.drift.requires-force] Skipped managed sidecar file metro.harmony.config.js because it drifted from the last generated version. Re-run expo-harmony sync-template --force or expo-harmony init --force to overwrite it.',
    );
  });

  it('rejects symlinked managed outputs before writing outside the project root', async () => {
    const projectRoot = await createTempFixture();
    const outsideRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'expo-harmony-outside-'));
    const outsideTarget = path.join(outsideRoot, 'escaped-readme.md');

    await fs.ensureDir(path.join(projectRoot, 'harmony'));
    await fs.writeFile(outsideTarget, 'outside\n');
    await fs.symlink(outsideTarget, path.join(projectRoot, 'harmony', 'README.md'));

    await expect(syncProjectTemplate(projectRoot, true)).rejects.toThrow(
      'Project output path contains a symlink: harmony/README.md',
    );
    await expect(fs.readFile(outsideTarget, 'utf8')).resolves.toBe('outside\n');
  });

  it('rejects symlinked default report outputs before writing outside the project root', async () => {
    const projectRoot = await createTempFixture();
    const outsideRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'expo-harmony-outside-'));
    const outsideTarget = path.join(outsideRoot, 'escaped-build-report.json');

    await fs.ensureDir(path.join(projectRoot, '.expo-harmony'));
    await fs.writeFile(outsideTarget, 'outside\n');
    await fs.symlink(outsideTarget, path.join(projectRoot, '.expo-harmony', 'build-report.json'));

    await expect(
      writeBuildReport(projectRoot, {
        generatedAt: new Date(0).toISOString(),
        projectRoot,
        toolkitVersion: TOOLKIT_VERSION,
        command: 'bundle',
        mode: null,
        status: 'succeeded',
        harmonyProjectRoot: null,
        entryFile: null,
        bundleOutputPath: null,
        assetsDestPath: null,
        artifactPaths: [],
        blockingIssues: [],
        warnings: [],
        steps: [],
      }),
    ).rejects.toThrow('Project output path contains a symlink: .expo-harmony/build-report.json');
    await expect(fs.readFile(outsideTarget, 'utf8')).resolves.toBe('outside\n');
  });

  it('escapes Expo config values before rendering JSON and JSON5 templates', async () => {
    const projectRoot = await createTempFixture();
    const appJsonPath = path.join(projectRoot, 'app.json');
    const appJson = await fs.readJson(appJsonPath);

    appJson.expo.name = "Template PoC', injected: true, broken: '\nnext";
    appJson.expo.version = "1.0.0', injectedVersion: 'owned";
    await fs.writeJson(appJsonPath, appJson, { spaces: 2 });

    await syncProjectTemplate(projectRoot, true);

    const harmonyRootPackage = JSON5.parse(
      await fs.readFile(path.join(projectRoot, 'harmony', 'oh-package.json5'), 'utf8'),
    ) as Record<string, unknown>;
    const appScopeConfig = JSON5.parse(
      await fs.readFile(path.join(projectRoot, 'harmony', 'AppScope', 'app.json5'), 'utf8'),
    ) as { app: Record<string, unknown> };
    const entryPackage = JSON5.parse(
      await fs.readFile(path.join(projectRoot, 'harmony', 'entry', 'oh-package.json5'), 'utf8'),
    ) as Record<string, unknown>;

    expect(harmonyRootPackage).not.toHaveProperty('injected');
    expect(harmonyRootPackage).not.toHaveProperty('injectedVersion');
    expect(harmonyRootPackage.description).toContain("Template PoC', injected: true");
    expect(appScopeConfig.app.versionName).toBe("1.0.0', injectedVersion: 'owned");
    expect(entryPackage).not.toHaveProperty('injectedVersion');
    expect(entryPackage.version).toBe("1.0.0', injectedVersion: 'owned");
  });

  it('merges non-secret local signing input into the managed Harmony build profile', async () => {
    const projectRoot = await createTempFixture();
    await writeLocalSigningConfig(projectRoot);

    await initProject(projectRoot, true);

    const buildProfileContents = await fs.readFile(
      path.join(projectRoot, 'harmony', 'build-profile.json5'),
      'utf8',
    );
    const signingExampleContents = await fs.readFile(
      path.join(projectRoot, '.expo-harmony', 'signing.local.example.json'),
      'utf8',
    );

    expect(buildProfileContents).toContain('"signingConfigs"');
    expect(buildProfileContents).toContain('"storeFile": "./signing/release.p12"');
    expect(buildProfileContents).toContain('"keyAlias": "release-key"');
    expect(buildProfileContents).not.toContain('release-store-password');
    expect(buildProfileContents).not.toContain('release-key-password');
    expect(buildProfileContents).not.toContain('"storePassword"');
    expect(buildProfileContents).not.toContain('"keyPassword"');
    expect(buildProfileContents).toContain('"signingConfig": "default"');
    expect(signingExampleContents).toContain('<replace-with-store-password>');
  });

  it('surfaces metadata matrix drift in doctor and sync warnings', async () => {
    const projectRoot = await createTempFixture();

    await initProject(projectRoot, false);
    const manifestPath = path.join(projectRoot, '.expo-harmony', 'manifest.json');
    const manifest = await fs.readJson(manifestPath);

    manifest.matrixId = 'legacy-v0.2';
    await fs.writeJson(manifestPath, manifest, { spaces: 2 });

    const syncResult = await syncProjectTemplate(projectRoot, false);

    expect(syncResult.warnings.some((warning) => warning.includes('Existing manifest matrix legacy-v0.2'))).toBe(
      true,
    );
  });

  it('injects preview capability permissions and shims into managed outputs', async () => {
    const projectRoot = await createTempPreviewFixture();

    await syncProjectTemplate(projectRoot, true);

    const moduleConfig = await fs.readFile(
      path.join(projectRoot, 'harmony', 'entry', 'src', 'main', 'module.json5'),
      'utf8',
    );
    const metroConfig = await fs.readFile(path.join(projectRoot, 'metro.harmony.config.js'), 'utf8');
    const fileSystemShim = await fs.readFile(
      path.join(projectRoot, '.expo-harmony', 'shims', 'expo-file-system', 'index.js'),
      'utf8',
    );
    const imagePickerShim = await fs.readFile(
      path.join(projectRoot, '.expo-harmony', 'shims', 'expo-image-picker', 'index.js'),
      'utf8',
    );
    const locationShim = await fs.readFile(
      path.join(projectRoot, '.expo-harmony', 'shims', 'expo-location', 'index.js'),
      'utf8',
    );
    const cameraShim = await fs.readFile(
      path.join(projectRoot, '.expo-harmony', 'shims', 'expo-camera', 'index.js'),
      'utf8',
    );
    const fileSystemNativeModule = await fs.readFile(
      path.join(
        projectRoot,
        'harmony',
        'entry',
        'src',
        'main',
        'ets',
        'expoHarmony',
        'ExpoHarmonyFileSystemTurboModule.ts',
      ),
      'utf8',
    );
    const toolkitConfig = await readToolkitConfig(projectRoot);

    expect(moduleConfig).toContain('ohos.permission.CAMERA');
    expect(moduleConfig).not.toContain('ohos.permission.READ_IMAGEVIDEO');
    expect(moduleConfig).toContain('ohos.permission.LOCATION');
    expect(moduleConfig).toContain('ohos.permission.APPROXIMATELY_LOCATION');
    expect(moduleConfig).toContain('ohos.permission.MICROPHONE');
    expect(moduleConfig).toContain('ohos.permission.LOCATION_IN_BACKGROUND');
    expect(moduleConfig).toContain('ohos.permission.ACCELEROMETER');
    expect(metroConfig).toContain(".expo-harmony/shims/expo-file-system");
    expect(metroConfig).toContain(".expo-harmony/shims/expo-image-picker");
    expect(metroConfig).toContain(".expo-harmony/shims/expo-location");
    expect(metroConfig).toContain(".expo-harmony/shims/expo-camera");
    expect(fileSystemShim).toContain('ExpoHarmonyFileSystem');
    expect(fileSystemShim).toContain('downloadAsync(url, fileUri, options)');
    expect(fileSystemShim).not.toContain('ERR_EXPO_HARMONY_PREVIEW');
    expect(fileSystemNativeModule).toContain('fs.openSync(');
    expect(fileSystemNativeModule).toContain('fs.writeSync(');
    expect(fileSystemNativeModule).toContain('fs.readSync(');
    expect(fileSystemNativeModule).toContain('fs.closeSync(');
    expect(fileSystemNativeModule).toContain('this.assertValidBase64(contents);');
    expect(imagePickerShim).toContain('launchImageLibraryAsync');
    expect(imagePickerShim).toContain('getPendingResultAsync');
    expect(locationShim).toContain('ExpoHarmonyLocationWatch');
    expect(locationShim).toContain('getHeadingAsync');
    expect(cameraShim).toContain("requireNativeComponent('ExpoHarmonyCameraView')");
    expect(cameraShim).toContain("invokeNative('pausePreview', 'CameraView.pausePreview'");
    expect(cameraShim).toContain("invokeNative('startRecording', 'CameraView.recordAsync'");
    expect(toolkitConfig?.capabilities.map((capability) => capability.id)).toEqual([
      'expo-camera',
      'expo-file-system',
      'expo-image-picker',
      'expo-location',
    ]);
    expect(toolkitConfig?.coverageProfile).toBe('managed-native-heavy');
    expect(toolkitConfig?.capabilities.every((capability) => capability.runtimeMode === 'adapter')).toBe(
      true,
    );
    expect(toolkitConfig?.capabilities.every((capability) => capability.evidence.bundle)).toBe(true);
    expect(toolkitConfig?.capabilities.every((capability) => capability.evidence.debugBuild)).toBe(true);
    expect(toolkitConfig?.capabilities.every((capability) =>
      capability.evidence.device === (capability.id !== 'expo-camera'),
    )).toBe(true);
    expect(toolkitConfig?.capabilities.every((capability) => capability.evidence.release === false)).toBe(
      true,
    );
    expect(toolkitConfig?.capabilities.every((capability) => capability.evidenceSource.bundle === 'automated')).toBe(
      true,
    );
    expect(
      toolkitConfig?.capabilities.every((capability) => capability.evidenceSource.debugBuild === 'automated'),
    ).toBe(true);
    expect(toolkitConfig?.capabilities.every((capability) =>
      capability.evidenceSource.device === (capability.id === 'expo-camera' ? 'none' : 'manual-doc'),
    )).toBe(true);
    expect(toolkitConfig?.capabilities.every((capability) => capability.evidenceSource.release === 'none')).toBe(
      true,
    );
    expect(toolkitConfig?.requestedHarmonyPermissions).toEqual(
      expect.arrayContaining([
        'ohos.permission.CAMERA',
        'ohos.permission.MICROPHONE',
        'ohos.permission.LOCATION',
        'ohos.permission.APPROXIMATELY_LOCATION',
        'ohos.permission.LOCATION_IN_BACKGROUND',
        'ohos.permission.ACCELEROMETER',
      ]),
    );
    expect(toolkitConfig?.nextActions).toContain(
      'Use `expo-harmony doctor --project-root . --target-tier preview` to measure the current preview-capability baseline while keeping `latest` pinned to verified-only releases.',
    );
    expect(toolkitConfig?.nextActions).toContain(
      'Keep combined sample smoke for regression coverage, but track bundle/debug/device/release evidence separately for each preview capability before promotion.',
    );
  });

  it('injects v1.9 app foundation shims and telemetry into managed outputs', async () => {
    const projectRoot = await createTempAppFoundationFixture();

    await syncProjectTemplate(projectRoot, true);

    const metroConfig = await fs.readFile(path.join(projectRoot, 'metro.harmony.config.js'), 'utf8');
    const secureStoreShim = await fs.readFile(
      path.join(projectRoot, '.expo-harmony', 'shims', 'expo-secure-store', 'index.js'),
      'utf8',
    );
    const assetShim = await fs.readFile(
      path.join(projectRoot, '.expo-harmony', 'shims', 'expo-asset', 'index.js'),
      'utf8',
    );
    const deviceShim = await fs.readFile(
      path.join(projectRoot, '.expo-harmony', 'shims', 'expo-device', 'index.js'),
      'utf8',
    );
    const clipboardShim = await fs.readFile(
      path.join(projectRoot, '.expo-harmony', 'shims', 'expo-clipboard', 'index.js'),
      'utf8',
    );
    const hapticsShim = await fs.readFile(
      path.join(projectRoot, '.expo-harmony', 'shims', 'expo-haptics', 'index.js'),
      'utf8',
    );
    const toolkitConfig = await readToolkitConfig(projectRoot);

    expect(metroConfig).toContain(".expo-harmony/shims/expo-secure-store");
    expect(metroConfig).toContain(".expo-harmony/shims/expo-asset");
    expect(metroConfig).toContain(".expo-harmony/shims/expo-device");
    expect(metroConfig).toContain(".expo-harmony/shims/expo-clipboard");
    expect(metroConfig).toContain(".expo-harmony/shims/expo-haptics");
    expect(secureStoreShim).toContain('setItemAsync');
    expect(secureStoreShim).toContain('getItemAsync');
    expect(assetShim).toContain('class Asset');
    expect(assetShim).toContain('loadAsync(moduleIds)');
    expect(await fs.readFile(path.join(projectRoot, '.expo-harmony', 'shims', 'expo-file-system', 'legacy.js'), 'utf8')).toBe("module.exports = require('./index');\n");
    expect(deviceShim).toContain('ExpoHarmonyAppFoundation');
    expect(await fs.pathExists(path.join(projectRoot, 'harmony', 'entry', 'src', 'main', 'ets', 'expoHarmony', 'ExpoHarmonySecureStoreTurboModule.ts'))).toBe(true);
    expect(clipboardShim).toContain('setStringAsync');
    expect(clipboardShim).toContain('getUrlAsync');
    expect(hapticsShim).toContain('selectionAsync');
    expect(hapticsShim).toContain('NotificationFeedbackType');
    expect(toolkitConfig?.capabilities.map((capability) => capability.id)).toEqual([
      'expo-asset',
      'expo-clipboard',
      'expo-device',
      'expo-haptics',
      'expo-secure-store',
    ]);
    expect(toolkitConfig?.capabilities.every((capability) => capability.supportTier === 'preview')).toBe(true);
    expect(toolkitConfig?.capabilities.every((capability) => capability.runtimeMode === 'adapter')).toBe(true);
    expect(toolkitConfig?.capabilities.every((capability) => capability.evidence.bundle)).toBe(true);
    expect(toolkitConfig?.capabilities.every((capability) => capability.evidence.debugBuild)).toBe(true);
    expect(toolkitConfig?.capabilities.every((capability) => capability.evidence.device === false)).toBe(true);
    expect(toolkitConfig?.requestedHarmonyPermissions).toEqual([
      'ohos.permission.READ_PASTEBOARD',
      'ohos.permission.VIBRATE',
    ]);
  });

  it('persists doctor overrides into toolkit metadata for ccnubox-like sidecar intake fixtures', async () => {
    const projectRoot = await createTempCcnuboxLikeFixture();

    await syncProjectTemplate(projectRoot, true);

    const toolkitConfig = await readToolkitConfig(projectRoot);
    const metroConfig = await fs.readFile(path.join(projectRoot, 'metro.harmony.config.js'), 'utf8');
    const mediaLibraryShim = await fs.readFile(
      path.join(projectRoot, '.expo-harmony', 'shims', 'expo-media-library', 'index.js'),
      'utf8',
    );

    expect(toolkitConfig?.coverageProfile).toBe('managed-native-heavy');
    expect(toolkitConfig?.doctorConfig.coverageProfile).toBe('managed-native-heavy');
    expect(toolkitConfig?.doctorConfig.excludePlugins).toEqual([
      './plugins/config-android-url-scheme.js',
      '@bacons/apple-targets',
      'mx-jpush-expo',
      'react-native-edge-to-edge',
    ]);
    expect(toolkitConfig?.doctorConfig.excludeDependencies).toEqual(['@bacons/apple-targets']);
    expect(toolkitConfig?.nextActions).toContain(
      'After every native-capability change, rerun `expo-harmony sync-template --project-root .`, `expo-harmony bundle --project-root .`, and `expo-harmony build-hap --project-root . --mode debug` to keep the managed sidecar and preview evidence aligned.',
    );
    expect(toolkitConfig?.capabilities.map((capability) => capability.id)).toEqual(
      expect.arrayContaining([
        'async-storage',
        'expo-media-library',
        'expo-notifications',
        'jpush-react-native',
        'lottie-react-native',
        'react-native-skia',
        'react-native-webview',
      ]),
    );
    const entryConfig = await fs.readFile(
      path.join(projectRoot, 'harmony', 'entry', 'src', 'main', 'module.json5'),
      'utf8',
    );
    for (const permission of [
      'ohos.permission.NOTIFICATION_CONTROLLER',
      'ohos.permission.READ_IMAGEVIDEO',
      'ohos.permission.WRITE_IMAGEVIDEO',
    ]) {
      expect(toolkitConfig?.requestedHarmonyPermissions).not.toContain(permission);
      expect(entryConfig).not.toContain(permission);
    }
    expect(metroConfig).toContain('.expo-harmony/shims/expo-media-library');
    expect(mediaLibraryShim).toContain("require('@react-native-camera-roll/camera-roll')");
    expect(mediaLibraryShim).toContain('getPermissionsAsync');
    expect(mediaLibraryShim).toContain('createAssetAsync');
    expect(mediaLibraryShim).not.toContain('ERR_EXPO_HARMONY_PREVIEW');
  });
});


it('routes only Harmony adapter deep imports to its pinned Gesture Handler internals', () => {
  const projectRoot = path.resolve('/metro-fixture');
  const legacyRoot = path.join(projectRoot, 'node_modules/react-native-gesture-handler-legacy');
  const canonicalRoot = path.join(projectRoot, 'node_modules/react-native-gesture-handler');
  const adapterOrigin = path.join(projectRoot, 'node_modules/@react-native-oh-tpl/react-native-gesture-handler/src/index.ts');
  let legacyAvailable = true;
  const module = { exports: {} as { resolver: { resolveRequest: Function } } };
  vm.runInNewContext(renderMetroConfig([], {
    dependencies: {
      'react-native-gesture-handler': '3.0.2',
      'react-native-gesture-handler-legacy': 'npm:react-native-gesture-handler@2.14.1',
      '@react-native-oh-tpl/react-native-gesture-handler': '2.14.17-rc.2',
    },
  }), {
    __dirname: projectRoot,
    module,
    process: { env: {} },
    require: (name: string) => {
      if (name === 'path') return path;
      if (name === 'fs') return { existsSync: (file: string) => file === legacyRoot && legacyAvailable };
      if (name === 'expo-harmony-toolkit/metro') throw new Error('Adapter-only dependencies are not package overlays');
      if (name === 'expo/metro-config') return { getDefaultConfig: () => ({}) };
      return { createHarmonyMetroConfig: () => ({}) };
    },
  });
  const resolve = (originModulePath: string, moduleName: string, platform: string) =>
    module.exports.resolver.resolveRequest({ originModulePath, resolveRequest: (_context: unknown, filePath: string) => ({ type: 'sourceFile', filePath }) }, moduleName, platform).filePath;
  const deepImport = 'react-native-gesture-handler/src/EnableNewWebImplementation';
  const canonicalPath = path.join(canonicalRoot, 'src/EnableNewWebImplementation');
  expect(resolve(adapterOrigin, deepImport, 'harmony')).toBe(path.join(legacyRoot, 'src/EnableNewWebImplementation'));
  expect(resolve(path.join(projectRoot, 'App.tsx'), deepImport, 'harmony')).toBe(canonicalPath);
  expect(resolve(path.join(projectRoot, '@react-native-oh-tpl/react-native-gesture-handler/index.ts'), deepImport, 'harmony')).toBe(canonicalPath);
  expect(resolve(adapterOrigin, deepImport, 'ios')).toBe(deepImport);
  expect(resolve(adapterOrigin, 'react-native-gesture-handler', 'harmony')).toBe(canonicalRoot);
  legacyAvailable = false;
  expect(resolve(adapterOrigin, deepImport, 'harmony')).toBe(canonicalPath);
});
