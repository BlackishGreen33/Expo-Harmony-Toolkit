import fs from 'fs-extra';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { runInNewContext } from 'node:vm';
import { createHarmonyPackageResolver } from '../src/metro';
import { renderMetroConfig } from '../src/core/template/metro';

it('generated Metro configs use installed Harmony aliases before canonical package roots', async () => {
  const root = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), 'harmony-generated-metro-')));
  try {
    const source = '@harmony-js/react-native-screens';
    const adapter = '@react-native-oh-tpl/react-native-screens';
    await fs.outputJson(path.join(root, 'package.json'), { name: 'app' });
    await fs.outputJson(path.join(root, 'node_modules', source, 'package.json'), { name: 'react-native-screens', version: '4.8.0' });
    await fs.outputJson(path.join(root, 'node_modules', adapter, 'package.json'), {
      name: adapter, peerDependencies: { 'react-native-screens': '4.8.0' }, harmony: { alias: 'react-native-screens' },
    });
    const routerRoot = path.join(root, 'node_modules/expo-router');
    await fs.outputJson(path.join(routerRoot, 'package.json'), { name: 'expo-router' });
    const standardStackFallback = path.join(routerRoot, 'build/layouts/experimental-stack/index.web.js');
    await fs.outputFile(standardStackFallback, 'module.exports = {};');
    const module = { exports: {} as any };
    const context = { originModulePath: path.join(root, 'app.ts'), resolveRequest: (_context: unknown, name: string) => ({ filePath: name }) };
    runInNewContext(renderMetroConfig([], {
      devDependencies: { [source]: 'npm:react-native-screens@4.8.0' },
      dependencies: { 'react-native-screens': '~4.27.0', [adapter]: '4.8.1-rc.3' },
    }), {
      module, __dirname: root, process: { env: {} },
      require: (name: string) => {
        if (name === 'fs') return fs;
        if (name === 'path') return path;
        if (name === 'expo/metro-config') return { getDefaultConfig: () => ({}) };
        if (name === '@react-native-oh/react-native-harmony/metro.config') return { createHarmonyMetroConfig: () => ({}) };
        if (name === 'expo-harmony-toolkit/metro') return { createHarmonyPackageResolver };
        throw new Error(`Unexpected import ${name}`);
      },
    });
    const resolve = module.exports.resolver.resolveRequest;
    expect(resolve(context, 'react-native-screens', 'harmony').filePath).toBe(path.join(root, 'node_modules', adapter));
    const routerContext = { ...context, originModulePath: path.join(routerRoot, 'build/exports.js') };
    expect(resolve(routerContext, './layouts/experimental-stack', 'harmony').filePath).toBe(standardStackFallback);
    expect(resolve(context, './layouts/experimental-stack', 'harmony').filePath).toBe('./layouts/experimental-stack');
    for (const platform of ['ios', 'android']) {
      expect(resolve(context, 'react-native-screens', platform).filePath).toBe('react-native-screens');
      expect(resolve(routerContext, './layouts/experimental-stack', platform).filePath).toBe('./layouts/experimental-stack');
    }
  } finally {
    await fs.remove(root);
  }
});

it('keeps native platforms intact and overlays only the pinned Harmony JS version', async () => {
  const root = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), 'harmony-metro-')));
  const originalRoot = path.join(root, 'node_modules/animation');
  const sourceRoot = path.join(root, 'node_modules/@harmony-js/animation');
  const adapterRoot = path.join(root, 'node_modules/animation-harmony');
  try {
    await fs.outputJson(path.join(root, 'package.json'), { name: 'app' });
    await fs.outputJson(path.join(originalRoot, 'package.json'), { name: 'animation', version: '4.0.0' });
    await fs.outputJson(path.join(sourceRoot, 'package.json'), { name: 'animation', version: '3.0.0' });
    await fs.outputJson(path.join(adapterRoot, 'package.json'), { name: 'animation-harmony', peerDependencies: { animation: '3.0.0' }, harmony: { alias: 'animation', redirectInternalImports: true } });
    const resolve = createHarmonyPackageResolver(root, { animation: { source: '@harmony-js/animation', adapter: 'animation-harmony' } });
    const context = {
      originModulePath: path.join(root, 'app.ts'),
      resolveRequest: jest.fn((_context, name: string) => {
        if (name === path.join(adapterRoot, 'src/shared')) throw new Error('no overlay');
        return { type: 'sourceFile', filePath: name };
      }),
    };
    expect(resolve(context, 'animation', 'ios')).toBeNull();
    expect(resolve(context, 'animation', 'android')).toBeNull();
    expect(context.resolveRequest).not.toHaveBeenCalled();
    expect(resolve(context, 'animation', 'harmony')).toMatchObject({ filePath: adapterRoot });
    expect(resolve(context, 'animation/src/shared', 'harmony')).toMatchObject({ filePath: path.join(sourceRoot, 'src/shared') });
    expect(resolve({ ...context, originModulePath: path.join(adapterRoot, 'src/index.ts') }, 'animation', 'harmony')).toMatchObject({ filePath: sourceRoot });
    expect(resolve({ ...context, originModulePath: path.join(sourceRoot, 'src/index.ts') }, './native', 'harmony')).toMatchObject({ filePath: path.join(adapterRoot, 'src/native') });
    expect(resolve(context, 'another-package', 'harmony')).toBeNull();
    expect(() => createHarmonyPackageResolver(root, { wrong: { source: '@harmony-js/animation', adapter: 'animation-harmony' } })).toThrow('must pair');
    expect(() => createHarmonyPackageResolver(root, { animation: { source: 'animation', adapter: 'animation-harmony' } })).toThrow('requires animation@3.0.0');
  } finally {
    await fs.remove(root);
  }
});

it('resolves adapter and source imports through symlinked pnpm packages', async () => {
  const root = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), 'harmony-metro-symlinks-')));
  try {
    const modules = path.join(root, 'node_modules');
    const source = path.join(modules, '.pnpm/react-native-screens@4.8.0/node_modules/react-native-screens');
    const adapter = path.join(modules, '.pnpm/screens-adapter@1.0.0/node_modules/screens-adapter');
    const sourceAlias = path.join(modules, '@harmony-js/react-native-screens');
    const adapterAlias = path.join(modules, 'screens-adapter');
    const canonical = path.join(modules, 'react-native-screens');
    const appPath = path.join(root, 'app.js');

    await fs.outputJson(path.join(root, 'package.json'), { name: 'app' });
    await fs.outputJson(path.join(source, 'package.json'), { name: 'react-native-screens', version: '4.8.0' });
    await fs.outputJson(path.join(adapter, 'package.json'), {
      name: 'screens-adapter',
      peerDependencies: { 'react-native-screens': '4.8.0' },
      harmony: { alias: 'react-native-screens', redirectInternalImports: true },
    });
    await Promise.all(
      [source, adapter, canonical].map((directory) => fs.outputFile(path.join(directory, 'index.js'), '')),
    );
    await fs.outputFile(path.join(source, 'shared.js'), '');
    await fs.outputFile(path.join(adapter, 'native.js'), '');
    await fs.ensureSymlink(source, sourceAlias, 'dir');
    await fs.ensureSymlink(adapter, adapterAlias, 'dir');

    const projectRequire = createRequire(appPath);
    const context = {
      originModulePath: appPath,
      resolveRequest: (_context: unknown, name: string) => projectRequire.resolve(name),
    };
    const resolve = createHarmonyPackageResolver(root, {
      'react-native-screens': { source: '@harmony-js/react-native-screens', adapter: 'screens-adapter' },
    });
    expect(projectRequire.resolve('react-native-screens')).toBe(path.join(canonical, 'index.js'));
    expect(resolve(context, 'react-native-screens', 'harmony')).toBe(path.join(adapter, 'index.js'));
    expect(resolve(context, 'react-native-screens/shared', 'harmony')).toBe(path.join(source, 'shared.js'));
    expect(resolve({ ...context, originModulePath: path.join(adapterAlias, 'index.js') }, 'react-native-screens', 'harmony'))
      .toBe(path.join(source, 'index.js'));
    expect(resolve({ ...context, originModulePath: path.join(sourceAlias, 'index.js') }, './native', 'harmony'))
      .toBe(path.join(adapter, 'native.js'));
    expect(resolve(context, 'react-native-screens', 'ios')).toBeNull();
    expect(resolve(context, 'react-native-screens', 'android')).toBeNull();
  } finally {
    await fs.remove(root);
  }
});
