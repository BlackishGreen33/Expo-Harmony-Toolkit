import {
  EXPERIMENTAL_CAPABILITY_DEFINITIONS,
  PREVIEW_CAPABILITY_DEFINITIONS,
  PUBLIC_CURRENT_VERSION,
  VERIFIED_JS_UI_CAPABILITY_NAMES,
} from '../data/publicDocs';
import { RNOH_VERSION, SUPPORTED_EXPO_SDKS } from '../core/constants';
import { DEFAULT_VALIDATED_MATRIX_ID, VALIDATED_RELEASE_MATRICES } from '../data/validatedMatrices';
import { UI_STACK_VALIDATED_ADAPTERS, getUiStackAdapterSpecifier } from '../data/uiStack';
import type { CapabilityDefinition } from '../types';

export type DocsLocale = 'zh' | 'en';

const verified = VALIDATED_RELEASE_MATRICES[DEFAULT_VALIDATED_MATRIX_ID];

function code(value: string | number | undefined): string {
  if (value === undefined) {
    throw new Error('A required documentation value is missing from the support matrix.');
  }
  return `\`${value}\``;
}

function table(headers: string[], rows: string[][]): string {
  return [headers, headers.map(() => '---'), ...rows]
    .map((row) => `| ${row.join(' | ')} |`)
    .join('\n');
}

export function renderReadmeCurrentStatus(locale: DocsLocale): string {
  const version = code(`v${PUBLIC_CURRENT_VERSION}`);
  const sdks = SUPPORTED_EXPO_SDKS.join(locale === 'zh' ? '、' : ', ');
  return locale === 'zh'
    ? `${version} 可以检查 Expo SDK ${sdks} 项目。通过完整验收的版本组合只有 ${code(verified.id)}。`
    : `${version} checks projects on Expo SDKs ${sdks}. Only ${code(verified.id)} has passed the full set of checks.`;
}

function projectVersions(locale: DocsLocale, includeId: boolean): string {
  const zh = locale === 'zh';
  return table(
    [
      ...(includeId ? [zh ? '报告中的矩阵' : 'Matrix ID'] : []),
      'Expo SDK', 'React', 'React Native', 'RNOH / CLI', zh ? '支持级别' : 'Tier',
    ],
    Object.values(VALIDATED_RELEASE_MATRICES).map(({ id, expoSdkVersion, dependencyRules, supportTier }) => [
      ...(includeId ? [code(id)] : []),
      code(expoSdkVersion),
      code(dependencyRules.react.version),
      code(dependencyRules['react-native'].version),
      code(dependencyRules['@react-native-oh/react-native-harmony'].version),
      code(supportTier),
    ]),
  );
}

export function renderReadmeSupportMatrixSection(locale: DocsLocale): string {
  const names = VERIFIED_JS_UI_CAPABILITY_NAMES.map(code).join(locale === 'zh' ? '、' : ', ');
  return [
    projectVersions(locale, false),
    '',
    locale === 'zh'
      ? `官方样例在 \`verified\` 组合上验证了 ${names}。`
      : `The official samples exercise ${names} on the \`verified\` combination.`,
  ].join('\n');
}

export function renderSupportMatrixVerifiedMatrix(locale: DocsLocale): string {
  const alias = code(verified.dependencyRules['@harmony-js/react'].specifier);
  return [
    projectVersions(locale, true),
    '',
    locale === 'zh'
      ? `表中的 React 和 React Native 版本属于应用。预览组合还需要安装别名 \`@harmony-js/react\`（${alias}）。鸿蒙 Metro 配置把 React 和 JSX 运行时指向该别名，以匹配 RNOH ${RNOH_VERSION} 的渲染器。`
      : `The table lists the app’s React and React Native versions. Preview projects also need \`@harmony-js/react\` (${alias}). Harmony Metro resolves React and the JSX runtime through that alias for the RNOH ${RNOH_VERSION} renderer.`,
  ].join('\n');
}

export function renderSupportMatrixVerifiedAllowlist(): string {
  return table(
    ['依赖', '版本或声明', '要求'],
    verified.allowedDependencies.map((name) => {
      const rule = verified.dependencyRules[name];
      return [
        code(name),
        rule?.specifiers ? '见下方适配包配对表' : rule ? code(rule.version ?? rule.specifier) : '随项目安装',
        rule?.required ? '必需' : '按需',
      ];
    }),
  );
}

export function renderSupportMatrixCapabilityTelemetry(locale: DocsLocale): string {
  return locale === 'zh'
    ? [
        '`doctor` 把每个模块的支持级别写入 `capabilities[].supportTier`。`runtimeMode` 标明实现方式，`adapter` 表示已有适配层，`shim` 表示只提供部分接口或替代行为。',
        '',
        '下表的“验证记录”来自 `evidence` 和 `evidenceSource`。`automated` 表示自动化检查，`manual-doc` 表示人工记录，空缺项用“待验证”标出。报告引用仓库已有的记录，不会在本机重新运行这些检查。',
      ].join('\n')
    : [
        '`capabilities[].supportTier` reports support. `runtimeMode` describes the implementation. An `adapter` provides an integration layer. A `shim` implements a subset or a fallback.',
        '',
        'The tables use `evidence` and `evidenceSource`. `automated` marks automated checks and `manual-doc` marks manual records. The report reads existing evidence. It does not rerun these checks.',
      ].join('\n');
}

function capabilityTable(definitions: readonly CapabilityDefinition[], locale: DocsLocale): string {
  const zh = locale === 'zh';
  const evidenceKeys = ['bundle', 'debugBuild', 'device', 'release'] as const;
  const headers = zh
    ? ['模块', '实现', '样例路径', '原生依赖参考', '声明的权限', '验证记录']
    : ['Module', 'Mode', 'Sample path', 'Native dependencies', 'Permissions', 'Evidence'];
  const automated = evidenceKeys.filter((key) =>
    definitions.every((item) => item.evidence[key] && item.evidenceSource[key] === 'automated'),
  );
  const perModule = evidenceKeys.filter((key) => !automated.includes(key));
  const rows = definitions.map((item) => {
    const records = perModule.map((key) => {
      const source = item.evidence[key] ? item.evidenceSource[key] : (zh ? '待验证' : 'pending');
      return `${code(key)} ${source}`;
    });
    return [
      code(item.packageName),
      code(item.runtimeMode),
      code(item.sampleRoute),
      item.nativePackageNames.map(code).join('<br>') || (zh ? '内置桥接' : 'Built-in bridge'),
      item.harmonyPermissions.map(code).join('<br>') || '—',
      records.join('<br>') || (zh ? '全部自动验证' : 'All automated'),
    ];
  });
  const names = automated.map(code).join(zh ? '、' : ', ');
  const caption = zh
    ? `本表所有模块都有 ${names} 的自动化记录。`
    : `All modules in this table have automated evidence for ${names}.`;
  return automated.length ? [caption, '', table(headers, rows)].join('\n') : table(headers, rows);
}

export function renderSupportMatrixPreviewCapabilities(locale: DocsLocale): string {
  return capabilityTable(PREVIEW_CAPABILITY_DEFINITIONS, locale);
}

export function renderSupportMatrixExperimentalCapabilities(locale: DocsLocale): string {
  return capabilityTable(EXPERIMENTAL_CAPABILITY_DEFINITIONS, locale);
}

export function renderSupportMatrixUiStackRules(locale: DocsLocale): string {
  return table(
    locale === 'zh' ? ['应用依赖', '应用版本', '鸿蒙适配包', 'npm 精确版本'] : ['App package', 'Version', 'Adapter', 'Exact npm version'],
    UI_STACK_VALIDATED_ADAPTERS.map((adapter) => [
      code(adapter.canonicalPackageName),
      code(verified.dependencyRules[adapter.canonicalPackageName].version),
      code(adapter.adapterPackageName),
      code(getUiStackAdapterSpecifier(adapter)),
    ]),
  );
}

export function renderSupportMatrixReleaseTracks(locale: DocsLocale): string {
  return locale === 'zh'
    ? 'npm 用 `latest` 分发正式版，用 `next` 分发预发布版。安装正式版也能试用预览和实验模块。只有 `verified` 组合内通过验收的行为属于正式支持范围。'
    : 'npm uses `latest` for stable releases and `next` for prereleases. A stable package can include preview and experimental modules. The support commitment covers validated behavior on `verified` combinations.';
}
