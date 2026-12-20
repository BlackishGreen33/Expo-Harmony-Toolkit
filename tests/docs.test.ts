import fs from 'fs-extra';
import path from 'path';
import {
  renderReadmeCurrentStatus,
  renderReadmeSupportMatrixSection,
  renderSupportMatrixCapabilityTelemetry,
  renderSupportMatrixExperimentalCapabilities,
  renderSupportMatrixPreviewCapabilities,
  renderSupportMatrixReleaseTracks,
  renderSupportMatrixUiStackRules,
  renderSupportMatrixVerifiedAllowlist,
  renderSupportMatrixVerifiedMatrix,
} from '../src/docs/render';
import { TOOLKIT_VERSION } from '../src/core/constants';
import { UI_STACK_VALIDATED_ADAPTERS, getUiStackAdapterSpecifier } from '../src/data/uiStack';

const repoRoot = path.join(__dirname, '..');
const readmeZhPath = path.join(repoRoot, 'README.md');
const readmeEnPath = path.join(repoRoot, 'README.en.md');
const licensePath = path.join(repoRoot, 'LICENSE');
const packageJsonPath = path.join(repoRoot, 'package.json');
const supportMatrixPath = path.join(repoRoot, 'docs', 'support-matrix.md');
const roadmapPath = path.join(repoRoot, 'docs', 'roadmap.md');
const npmReleasePath = path.join(repoRoot, 'docs', 'npm-release.md');
const acceptanceRootPath = path.join(repoRoot, 'acceptance');
const v1113AcceptancePath = path.join(acceptanceRootPath, 'v1.11.3-acceptance.md');
const v1114AcceptancePath = path.join(acceptanceRootPath, 'v1.11.4-acceptance.md');
const v2NonDeviceCloseoutPath = path.join(
  acceptanceRootPath,
  'v2.0.0-non-device-closeout.md',
);

function documentationLinks(contents: string): string[] {
  return Array.from(
    contents.matchAll(/(?:\]\(|href="|src=")([^)"\s]+)/g),
    ([, url]) => url,
  );
}

function shellBlocks(contents: string): string[] {
  return Array.from(contents.matchAll(/```bash\n([\s\S]*?)\n```/g), ([, commands]) => commands);
}

function extractGeneratedBlock(contents: string, markerName: string): string {
  const startMarker = `<!-- GENERATED:${markerName}:start -->`;
  const endMarker = `<!-- GENERATED:${markerName}:end -->`;
  const startIndex = contents.indexOf(startMarker);
  const endIndex = contents.indexOf(endMarker);

  if (startIndex === -1 || endIndex === -1 || endIndex < startIndex) {
    throw new Error(`Missing generated block markers for ${markerName}.`);
  }

  return contents
    .slice(startIndex + startMarker.length, endIndex)
    .trim();
}

describe('documentation metadata', () => {
  it('ships a root MIT license file', async () => {
    expect(await fs.pathExists(licensePath)).toBe(true);
    expect(await fs.readFile(licensePath, 'utf8')).toContain('MIT License');
  });

  it('keeps the two quick starts, version and release evidence in sync', async () => {
    const zh = await fs.readFile(readmeZhPath, 'utf8');
    const en = await fs.readFile(readmeEnPath, 'utf8');
    expect(documentationLinks(zh)).toContain('./README.en.md');
    expect(documentationLinks(en)).toContain('./README.md');
    expect(shellBlocks(zh)).toEqual(shellBlocks(en));
    expect(shellBlocks(zh).join('\n')).toContain('pnpm exec expo-harmony doctor');
    expect(shellBlocks(zh).join('\n')).toContain('pnpm run harmony:build:debug');
    expect(shellBlocks(zh).join('\n')).toContain('pnpm exec expo-harmony build-hap --mode debug');
    for (const contents of [zh, en]) {
      expect(contents).toContain(`\`v${TOOLKIT_VERSION}\``);
      expect(contents).toContain('img.shields.io/npm/v/expo-harmony-toolkit/latest');
      expect(contents).toContain('actions/workflows/ci.yml/badge.svg?branch=main');
      expect(contents).toContain('acceptance/v2.0.0-acceptance.md');
      expect(contents).toContain('https://github.com/Muxi-X/ccnubox_rn/pull/278');
      expect(contents).toContain('./docs/roadmap.md');
      expect(contents).toContain('./docs/support-matrix.md');
    }
  });

  it('resolves relative links inside the npm package and checks repository references', async () => {
    const { files } = await fs.readJson(packageJsonPath) as { files: string[] };
    const published = new Set(files);
    for (const file of files.filter((name) => name.endsWith('.md'))) {
      const contents = await fs.readFile(path.join(repoRoot, file), 'utf8');
      for (const link of documentationLinks(contents)) {
        const [location, anchor] = link.split('#');
        const source = location.match(/^https:\/\/github\.com\/BlackishGreen33\/Expo-Harmony-Toolkit\/(?:tree|blob)\/main\/(.+)$/);
        if (!source && /^https?:/.test(location)) continue;
        const target = source?.[1] ?? (location ? path.posix.join(path.posix.dirname(file), location) : file);
        if (!source) expect(published).toContain(target);
        await fs.access(path.join(repoRoot, target));
        if (anchor && !source) {
          const linked = await fs.readFile(path.join(repoRoot, target), 'utf8');
          const headings = Array.from(linked.matchAll(/^#+ (.+)$/gm), ([, title]) =>
            title.toLowerCase().replace(/ /g, '-'),
          );
          expect(headings).toContain(anchor);
        }
      }
    }
  });

  it('checks the documented sample commands against the workspace scripts and their build prerequisites', async () => {
    const { V2_SAMPLE_PROJECTS: projects } = require('../scripts/v2-sample-lanes.js') as {
      V2_SAMPLE_PROJECTS: Array<{ root: string; targetTier: string; expectedCoverageProfile: string }>;
    };
    const samples = await fs.readFile(path.join(repoRoot, 'docs/v2-sample-lanes.md'), 'utf8');
    for (const { root, targetTier, expectedCoverageProfile } of projects) {
      const row = samples.split('\n').find((line) => line.includes(path.basename(root)));
      expect(row).toContain(`\`${targetTier}\``);
      expect(row).toContain(`\`${expectedCoverageProfile}\``);
    }
    const { files } = await fs.readJson(packageJsonPath) as { files: string[] };
    const guides = files.filter((file) => /^README|^docs\/(official-|v2-sample-lanes)/.test(file));
    for (const file of guides) {
      const blocks = shellBlocks(await fs.readFile(path.join(repoRoot, file), 'utf8'));
      const start = blocks.find((block) => block.includes('cd examples/'));
      if (!start) throw new Error(`Missing sample setup commands in ${file}`);
      const lines = start.split('\n');
      const cd = lines.findIndex((line) => line.startsWith('cd examples/'));
      const install = lines.findIndex((line) => line.startsWith('pnpm install '));
      expect(install).toBeGreaterThanOrEqual(0);
      expect(lines.indexOf('pnpm build')).toBeGreaterThan(install);
      expect(lines.indexOf('pnpm build')).toBeLessThan(cd);
      const sample = lines[cd].slice(3);
      expect(projects.map(({ root }) => root)).toContain(sample);
      if (file.startsWith('docs/official-')) {
        expect(path.basename(sample)).toBe(path.basename(file, '.md'));
      }
      const manifest = await fs.readJson(path.join(repoRoot, sample, 'package.json'));
      const scripts = Array.from(blocks.join('\n').matchAll(/^pnpm run (\S+)$/gm), ([, name]) => name);
      expect(scripts).toContain('harmony:init');
      expect(scripts).toContain('harmony:bundle');
      for (const name of scripts) {
        expect(manifest.scripts[name]).toContain('../../bin/expo-harmony.js');
      }
    }
  });

  it('keeps every packed v2 publication statement channel-based instead of time-sensitive', async () => {
    const packageJson = await fs.readJson(packageJsonPath);
    const packedMarkdownPaths = (packageJson.files as string[]).filter(
      (filePath) => /^README(?:\.en)?\.md$/.test(filePath) || /^docs\/.*\.md$/.test(filePath),
    );
    const packedDocuments = await Promise.all(
      packedMarkdownPaths.map((filePath) => fs.readFile(path.join(repoRoot, filePath), 'utf8')),
    );
    const volatileV2PublicationPatterns = [
      /`?v?2\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?`?[^。\n.]{0,120}(?:尚未發布|尚未发布|未發布|未发布|unpublished)/i,
      /`?v?2\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?`?[^\n]{0,160}(?:(?:目前|当前)[^\n]{0,80}`latest`|current[^\n]{0,80}`latest`)/i,
      /(?:published stable npm `latest` remains|已發布的穩定 `latest` 仍是|已发布的稳定(?: npm )?`latest` 仍是)/i,
    ];

    expect(packedMarkdownPaths).toEqual(
      expect.arrayContaining([
        'README.md',
        'README.en.md',
        'docs/cli-build.md',
        'docs/npm-release.md',
        'docs/roadmap.md',
        'docs/support-matrix.md',
        'docs/v2-sample-lanes.md',
      ]),
    );
    for (const contents of packedDocuments) {
      for (const pattern of volatileV2PublicationPatterns) {
        expect(contents).not.toMatch(pattern);
      }
    }
  });

  it('keeps generated README and support-matrix blocks aligned with the source data', async () => {
    const readmeZh = await fs.readFile(readmeZhPath, 'utf8');
    const readmeEn = await fs.readFile(readmeEnPath, 'utf8');
    const supportMatrix = await fs.readFile(supportMatrixPath, 'utf8');

    expect(extractGeneratedBlock(readmeZh, 'readme-current-status')).toBe(
      renderReadmeCurrentStatus('zh'),
    );
    expect(extractGeneratedBlock(readmeZh, 'readme-support-matrix')).toBe(
      renderReadmeSupportMatrixSection('zh'),
    );
    expect(extractGeneratedBlock(readmeEn, 'readme-current-status')).toBe(
      renderReadmeCurrentStatus('en'),
    );
    expect(extractGeneratedBlock(readmeEn, 'readme-support-matrix')).toBe(
      renderReadmeSupportMatrixSection('en'),
    );
    expect(extractGeneratedBlock(supportMatrix, 'support-matrix-verified-matrix')).toBe(
      renderSupportMatrixVerifiedMatrix('zh'),
    );
    expect(extractGeneratedBlock(supportMatrix, 'support-matrix-verified-allowlist')).toBe(
      renderSupportMatrixVerifiedAllowlist(),
    );
    expect(extractGeneratedBlock(supportMatrix, 'support-matrix-capability-telemetry')).toBe(
      renderSupportMatrixCapabilityTelemetry('zh'),
    );
    expect(extractGeneratedBlock(supportMatrix, 'support-matrix-preview-capabilities')).toBe(
      renderSupportMatrixPreviewCapabilities('zh'),
    );
    expect(extractGeneratedBlock(supportMatrix, 'support-matrix-experimental-capabilities')).toBe(
      renderSupportMatrixExperimentalCapabilities('zh'),
    );
    expect(extractGeneratedBlock(supportMatrix, 'support-matrix-ui-stack')).toBe(
      renderSupportMatrixUiStackRules('zh'),
    );
    expect(extractGeneratedBlock(supportMatrix, 'support-matrix-release-tracks')).toBe(
      renderSupportMatrixReleaseTracks('zh'),
    );
  });

  it('keeps package metadata aligned with the public repository and license', async () => {
    const packageJson = await fs.readJson(packageJsonPath);

    expect(packageJson.version).toBe(TOOLKIT_VERSION);
    expect(packageJson.license).toBe('MIT');
    expect(packageJson.repository?.url).toBe('git+https://github.com/BlackishGreen33/Expo-Harmony-Toolkit.git');
    expect(packageJson.homepage).toBe('https://github.com/BlackishGreen33/Expo-Harmony-Toolkit#readme');
    expect(packageJson.bugs?.url).toBe('https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/issues');
  });

  it('documents the validated adapter specifiers in the support matrix', async () => {
    const supportMatrix = await fs.readFile(supportMatrixPath, 'utf8');

    for (const adapter of UI_STACK_VALIDATED_ADAPTERS) {
      expect(supportMatrix).toContain(adapter.adapterPackageName);
      expect(supportMatrix).toContain(getUiStackAdapterSpecifier(adapter));
    }
  });

  it('distinguishes platform plans from release channels and links historical records', async () => {
    const roadmap = await fs.readFile(roadmapPath, 'utf8');
    const npmRelease = await fs.readFile(npmReleasePath, 'utf8');
    const supportMatrix = await fs.readFile(supportMatrixPath, 'utf8');
    const changelog = await fs.readFile(path.join(repoRoot, 'CHANGELOG.md'), 'utf8');
    for (const section of ['## 中文', '## English']) {
      const body = roadmap.split(section)[1]?.split('\n## ')[0];
      expect(body).toContain('expo-harmony');
      expect(body).toContain('Fast Refresh');
      expect(body).toContain('Expo Modules');
      expect(body).toContain('acceptance/v2.0.0-acceptance.md');
    }
    for (const doc of [npmRelease, supportMatrix]) {
      expect(doc).toContain('`latest`');
      expect(doc).toContain('`next`');
      expect(doc).toContain('acceptance/v2.0.0-acceptance.md');
    }
    expect(npmRelease).toContain('pnpm release:check');
    expect(npmRelease).toContain('.github/workflows/release.yml');
    const acceptanceEntries = await fs.readdir(acceptanceRootPath);
    for (const entry of acceptanceEntries.filter((name) => name.endsWith('-acceptance.md'))) {
      expect(changelog).toContain(`./acceptance/${entry}`);
    }
  });

  it('preserves the published v1 and v2 acceptance records', async () => {
    const v1113Acceptance = await fs.readFile(v1113AcceptancePath, 'utf8');
    const v1114Acceptance = await fs.readFile(v1114AcceptancePath, 'utf8');
    const acceptanceEntries = await fs.readdir(acceptanceRootPath);
    expect(v1113Acceptance).toContain('初始 readiness 记录时尚未创建 tag、发布 npm 或创建 GitHub Release');
    expect(v1113Acceptance).toContain('后续 security commit 后已发布 npm、tag 与 GitHub Release');
    expect(v1114Acceptance).toContain('publication-state reconciliation');
    expect(v1114Acceptance).toContain('- 版本：`1.11.4`');
    expect(v1114Acceptance).toContain('- 发布轨：`latest`');
    expect(v1114Acceptance).toContain('本地验证证据');
    expect(v1114Acceptance).toContain('`pnpm exec jest --runInBand tests/docs.test.ts`');
    expect(v1114Acceptance).toContain('`Test Suites: 1 passed, 1 total`');
    expect(v1114Acceptance).toContain('`pnpm build`');
    expect(v1114Acceptance).toContain('`pnpm pack:check`');
    expect(v1114Acceptance).toContain('`expo-harmony-toolkit@1.11.4`');
    expect(v1114Acceptance).toContain('`EXPO_HARMONY_RELEASE_SKIP_HAP=1 pnpm release:check`');
    expect(v1114Acceptance).toContain('`exit 0`');
    expect(v1114Acceptance).toContain('发布证据');
    expect(v1114Acceptance).toContain('`v1.11.4` 指向 `ab01e02dbbe28bdcf3af6062d869007409b40997`');
    expect(v1114Acceptance).toContain('`latest -> 1.11.4`；`next -> 1.9.0`');
    expect(v1114Acceptance).toContain('https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/releases/tag/v1.11.4');
    expect(v1114Acceptance).toContain('`publishedAt=2026-08-15T19:25:49Z`；`draft=false`；`prerelease=false`');
    expect(v1114Acceptance).toContain('`31903698914` success，`head=ab01e02dbbe28bdcf3af6062d869007409b40997`');
    expect(v1114Acceptance).toContain('https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/actions/runs/31903698914');
    expect(v1114Acceptance).toContain('`31903434400` success');
    expect(v1114Acceptance).toContain('PR `#3` 已 merge');
    expect(acceptanceEntries).toEqual(
      expect.arrayContaining([
        'v1.5.1-acceptance.md',
        'v1.6.0-acceptance.md',
        'v1.7.0-acceptance.md',
        'v1.7.1-acceptance.md',
        'v1.7.2-acceptance.md',
        'v1.7.3-acceptance.md',
        'v1.8.0-acceptance.md',
        'v1.8.x-capability-board.md',
        'v1.8.x-expo-file-system-device.md',
        'v1.8.x-expo-file-system-release.md',
        'v1.8.x-expo-image-picker-device.md',
        'v1.8.x-expo-image-picker-release.md',
        'v1.8.x-expo-location-device.md',
        'v1.8.x-expo-location-release.md',
        'v1.8.x-expo-camera-device.md',
        'v1.8.x-expo-camera-release.md',
        'v1.9.0-acceptance.md',
        'v1.9.2-acceptance.md',
        'v1.9.3-acceptance.md',
        'v1.10.0-acceptance.md',
        'v1.11.0-burn-down-ledger.md',
        'v1.11.1-acceptance.md',
        'v1.11.2-acceptance.md',
        'v1.11.3-acceptance.md',
        'v1.11.4-acceptance.md',
        'v2.0.0-non-device-closeout.md',
        'v2.0.0-acceptance.md',
      ]),
    );
  });

  it('records the v2 non-device closeout without claiming device or publication evidence', async () => {
    const closeout = await fs.readFile(v2NonDeviceCloseoutPath, 'utf8');
    const projects = [
      ['managed-verified', 'official-minimal'],
      ['managed-verified', 'official-app-shell'],
      ['managed-verified', 'official-ui-stack'],
      ['preview-foundation', 'official-native-capabilities'],
      ['bare', 'official-bare'],
      ['wave-a', 'official-wave-a'],
      ['wave-b', 'official-wave-b'],
    ] as const;
    const variantProjects = [
      'official-native-capabilities',
      'official-wave-b',
    ];

    expect(closeout).toContain('expo-harmony-toolkit@2.0.0-next.0');
    expect(closeout).toMatch(/Tarball SHA-256:\s*`[a-f0-9]{64}`/);
    expect(closeout).toContain('5 lane groups / 7 physical projects');
    expect(closeout).toContain('| Lane group | Project | portable | debugHap | releaseHap | simulator |');
    expect(closeout).toContain('packed consumer');
    expect(closeout).toContain('critical=0');
    expect(closeout).toContain('workspace/examples');
    expect(closeout).toContain('GHSA-w3rx-r6r6-pgpr');
    expect(closeout).toContain('GHSA-5p2g-fcmc-qvqq');
    expect(closeout).toContain('GHSA-w5hq-g745-h8pq');
    expect(closeout).not.toContain('未发布');
    expect(closeout).toContain('Publication status');
    expect(closeout.match(/^- Publication status：`([^`]+)`/m)?.[1]).toBe('已發布');
    expect(closeout).toContain('next=2.0.0-next.0');
    expect(closeout).toContain('latest=1.11.4');
    expect(closeout).toContain('b5c1fe1443f746d2f6fbc3f07bff974cf8412821');
    expect(closeout).toContain('actions/runs/32637997199');
    expect(closeout).toContain('releases/tag/v2.0.0-next.0');
    expect(closeout).toContain('repository push、PR 或 merge 本身仍不能替代');
    expect(closeout).toContain('simulator pass 不是 device pass');
    expect(closeout).toContain('真机语义保持 deferred');
    expect(closeout).not.toMatch(
      /(?:device|真機)(?: evidence| 語義)?\s*[:：=]\s*`?pass\b/i,
    );
    expect(closeout).not.toMatch(
      /CapabilityEvidence\.release\/device`?\s*[:：=]\s*`?pass\b/i,
    );
    expect(closeout).toContain('file-system');
    expect(closeout).toContain('image-picker');
    expect(closeout).toContain('location');
    expect(closeout).toContain('camera');
    expect(closeout).toContain('push fallback');
    expect(closeout).toContain('screens fallback');
    expect(closeout).toContain('Skia fallback');
    expect(closeout).toContain('19/19 route stability pass');
    expect(closeout).toContain('19/19 functional/fallback pass');
    expect(closeout).toContain('0 個 action blockers');
    expect(closeout).toContain('| official-wave-a | `/gesture-handler` | pass | pass |');
    expect(closeout).toContain('Gesture callback count=0');
    expect(closeout).toContain('Gesture callback count=1');
    expect(closeout).toContain('File roundtrip OK. write/read/cleanup=pass');
    expect(closeout).toContain('Media permission status=denied.');
    expect(closeout).not.toContain('callback action blocked');
    expect(closeout).not.toContain('authoritative simulator rerun pending');
    expect(closeout).not.toContain('| official-wave-a | `/gesture-handler` | not-run |');
    expect(closeout).not.toContain('/third-party-wave-a/gesture-handler');
    expect(closeout).toContain('Artifact SHA-256');
    for (const [laneGroup, project] of projects) {
      expect(closeout).toContain(
        `| ${laneGroup} | ${project} | pass | pass | pass | pass |`,
      );
    }

    const artifactSection = closeout.match(
      /## Artifact SHA-256\s+([\s\S]*?)\s+## Fresh-build provenance/,
    )?.[1];
    expect(artifactSection).toBeDefined();
    const artifactRows = Array.from(
      artifactSection?.matchAll(
        /^\| ([^|\n]+) \| ([^|\n]+) \| (yes|no) \| `([a-f0-9]{64})` \|$/gm,
      ) ?? [],
      ([, project, artifact, signed, sha256]) => ({
        project: project.trim(),
        artifact: artifact.trim(),
        signed,
        sha256,
      }),
    );
    expect(artifactRows).toHaveLength(23);
    expect(new Set(artifactRows.map(({ sha256 }) => sha256)).size).toBe(23);

    const artifactKeys = new Set(
      artifactRows.map(({ project, artifact, signed }) => `${project}|${artifact}|${signed}`),
    );
    for (const [, project] of projects) {
      const releasePrefix = variantProjects.includes(project) ? 'original release' : 'release';
      expect(artifactKeys).toContain(
        `${project}|debug \`entry-default-unsigned.hap\`|no`,
      );
      expect(artifactKeys).toContain(
        `${project}|${releasePrefix} \`entry-default-signed.hap\`|yes`,
      );
      expect(artifactKeys).toContain(
        `${project}|release \`1-entry-default-unsigned.hap\`|no`,
      );
    }
    for (const project of variantProjects) {
      expect(artifactKeys).toContain(
        `${project}|temp-only \`entry-default-simulator-signed.hap\`|yes`,
      );
    }
  });
});
