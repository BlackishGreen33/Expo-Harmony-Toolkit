<div align="center">
  <img src="./docs/assets/expo-to-hap.svg" width="360" alt="An Expo project passes through the expo-harmony CLI to produce a HarmonyOS app package">
  <h1>Expo Harmony Toolkit</h1>
  <p><strong>Your Expo app on HarmonyOS</strong></p>
  <p>🌐 &nbsp;<a href="./README.md">简体中文</a> &nbsp;|&nbsp; <strong>English</strong></p>
  <p>
    <a href="https://www.npmjs.com/package/expo-harmony-toolkit"><img alt="Stable npm release" src="https://img.shields.io/npm/v/expo-harmony-toolkit/latest?style=flat-square&amp;color=5550cf"></a>
    <a href="https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/actions/workflows/ci.yml"><img alt="CI on main" src="https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/actions/workflows/ci.yml/badge.svg?branch=main"></a>
    <a href="./LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-0f766e?style=flat-square"></a>
  </p>
  <p>
    <a href="#quick-start"><strong>Quick start</strong></a> ·
    <a href="#minimal-sample">Minimal sample</a> ·
    <a href="#compatibility">Compatibility</a> ·
    <a href="#ccnu-box">CCNU Box</a> ·
    <a href="./docs/roadmap.md#english">Roadmap</a>
  </p>
</div>

`expo-harmony` is a standalone CLI maintained by the community. It reads your Expo configuration, checks dependencies, and generates a native project in `harmony/`. It combines JavaScript, assets, and native code into a HarmonyOS application package (HAP).

[CCNU Box](#ccnu-box) used the Toolkit to build a release HAP and tested its timetable, photo cropping, and offline calendar on a HarmonyOS device.

## Quick start

These two commands check an existing Expo app for compatibility. They run in your app’s root directory and require Node.js 20 or later. You can run the check without DevEco Studio.

```bash
pnpm add -D expo-harmony-toolkit
pnpm exec expo-harmony doctor
```

By default, `doctor` checks the [`verified` tier](#compatibility) without generating a native project. **`Eligibility: eligible`** means your app passed the static checks. For an `ineligible` app, the report lists blockers and suggested fixes.

<details>
<summary>Sample output and CI checks</summary>

This excerpt comes from the minimal sample’s diagnostic report.

```text
Expo SDK: 55 (recognized 55, 56, 57)
Matrix: expo55-rnoh082-ui-stack (verified)
Target tier: verified
Coverage profile: managed-core
Eligibility: eligible
```

The default check can exit with code 0 even when an app is ineligible. In CI, `pnpm exec expo-harmony doctor --strict` exits with code 2 if the app fails the verified checks. [CI for preview projects](./docs/cli-build.md#接入前的检查) uses the report fields.

</details>

### Building a debug HAP

> [!IMPORTANT]
> **We recommend a separate working copy with its own dependencies for your first build.** On React 19, `init`, `sync-template`, and the default `bundle` workflow can [modify older Reanimated files](./docs/cli-build.md#工程生成和配置) in a shared `node_modules` directory. The `build-hap` command also runs `bundle`.

A native build requires compatible dependencies, DevEco Studio, and the HarmonyOS SDK. These commands generate the project, check the toolchain, and build a debug HAP.

```bash
pnpm exec expo-harmony init
pnpm exec expo-harmony env --strict
pnpm exec expo-harmony build-hap --mode debug
```

The `init` command adds `harmony:*` scripts and generates `harmony/`, `.expo-harmony/`, and `metro.harmony.config.js`. The [upgrade guide](./docs/cli-build.md#模板更新和版本升级) covers projects with custom HarmonyOS configuration.

**Where is the HAP?** The `artifactPaths` field in `.expo-harmony/build-report.json` lists the outputs. Installation requires a [signing profile](./docs/signing-and-release.md) that matches the app and device. DevEco Studio or `hdc` can install and launch the app.

## Minimal sample

> [!TIP]
> **You can try the Toolkit without the HarmonyOS SDK.** The [minimal sample](./docs/official-minimal-sample.md) includes the dependencies you need to generate the native project and bundle JavaScript.

These commands start at the root of the [Toolkit repository](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit) and use pnpm 10.32.1. The install skips lifecycle scripts, so `pnpm build` compiles the CLI that the sample uses.

```bash
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
cd examples/official-minimal-sample
pnpm run harmony:doctor:strict
pnpm run harmony:init
pnpm run harmony:bundle
```

The JavaScript bundle appears at `harmony/entry/src/main/resources/rawfile/bundle.harmony.js`. With the HarmonyOS toolchain installed, these commands build `entry-default-unsigned.hap` from the same sample directory.

```bash
pnpm run harmony:env
pnpm run harmony:build:debug
```

## More samples

| What you want to test | Sample |
| --- | --- |
| Navigation, deep links, and app configuration | [Expo Router, Linking, and Constants](./docs/official-app-shell-sample.md) |
| Vector graphics and animations | [SVG and Reanimated](./docs/official-ui-stack-sample.md) |
| Files, photo selection, location, and camera access | [Nine native Expo modules](./docs/official-native-capabilities-sample.md) |
| Existing native projects, gestures, storage, and WebView | [All seven samples and their coverage](./docs/v2-sample-lanes.md) |

## Compatibility

<!-- GENERATED:readme-current-status:start -->
`v2.0.0` checks projects on Expo SDKs 55, 56, 57. Only `expo55-rnoh082-ui-stack` has passed the full set of checks.
<!-- GENERATED:readme-current-status:end -->

<!-- GENERATED:readme-support-matrix:start -->
| Expo SDK | React | React Native | RNOH / CLI | Tier |
| --- | --- | --- | --- | --- |
| `55` | `19.1.1` | `0.82.1` | `0.82.30` | `verified` |
| `55` | `>=19.2.0 <20.0.0` | `>=0.83.0 <0.84.0` | `0.82.30` | `preview` |
| `56` | `>=19.2.0 <20.0.0` | `>=0.85.0 <0.86.0` | `0.82.30` | `preview` |
| `57` | `>=19.2.0 <20.0.0` | `>=0.86.0 <0.87.0` | `0.82.30` | `preview` |

The official samples exercise `expo-router`, `expo-linking`, `expo-constants`, `react-native-reanimated`, `react-native-svg` on the `verified` combination.
<!-- GENERATED:readme-support-matrix:end -->

The command `pnpm exec expo-harmony doctor --target-tier preview` checks a preview configuration. Individual APIs have their own support levels. The [support matrix](./docs/support-matrix.md) lists module implementations, permissions, device checks, and results from signed builds.

## CCNU Box

[CCNU Box PR #278](https://github.com/Muxi-X/ccnubox_rn/pull/278) kept Expo 56 and React Native 0.85.3 for iOS and Android. A separate [Metro configuration](https://github.com/Muxi-X/ccnubox_rn/blob/5a0956e85a209c3f745a107c51268ffa7d8c7e27/metro.harmony.config.js) selects React and component versions compatible with React Native for OpenHarmony (RNOH) 0.82.30. The app supplies its own offline calendar PDF viewer and home screen timetable widgets.

The team used the published npm package and a device-bound debug profile for the release HAP. The device tests used local data and also covered feedback attachments and home screen widgets. Production campus login, push delivery, and over-the-air updates still need separate verification.

[Device test results](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/acceptance/v2.0.0-acceptance.md) · [HarmonyOS dependency aliases](./docs/cli-build.md#平台依赖)

## Contributing

We want HarmonyOS development to feel as familiar as building for iOS and Android with Expo. Our [roadmap](./docs/roadmap.md#english) covers plans for a single command to run on a device, Fast Refresh, module adapters, and deeper Expo integration.

For a build failure or missing API, an [issue](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/issues) with versions, reproduction steps, and sanitized logs helps maintainers investigate. The [contributing guide](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/CONTRIBUTING.md) maps module adapters to their code and tests.

The detailed guides are in Chinese. The roadmap is available in both languages.

[Release history](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/CHANGELOG.md) · [npm releases](./docs/npm-release.md) · [MIT license](./LICENSE)
