<div align="center">
  <h1>Expo Harmony Toolkit</h1>
  <p><strong>HarmonyOS support for Expo apps</strong></p>
  <p><a href="./README.md">简体中文</a> · <a href="./README.en.md">English</a></p>
  <p>
    <a href="https://www.npmjs.com/package/expo-harmony-toolkit"><img alt="npm" src="https://img.shields.io/npm/v/expo-harmony-toolkit/latest?style=flat-square"></a>
    <a href="https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/actions/workflows/ci.yml/badge.svg?branch=main"></a>
    <a href="./LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-0f766e?style=flat-square"></a>
  </p>
</div>

Expo Harmony Toolkit is a community project for building HarmonyOS apps from an existing Expo project. Its standalone `expo-harmony` CLI checks your dependencies, generates a HarmonyOS native project, and packages JavaScript and native code into a HarmonyOS application package (HAP).

Our goal is to make everyday HarmonyOS development feel as familiar as developing for iOS and Android with Expo. Today the CLI handles project setup and builds. DevEco Studio or `hdc` handles installation and launch.

<!-- GENERATED:readme-current-status:start -->
`v2.0.0` checks projects on Expo SDKs 55, 56, 57. Only `expo55-rnoh082-ui-stack` has passed the full set of checks.
<!-- GENERATED:readme-current-status:end -->

[Compatibility](./docs/support-matrix.md) · [Setup and upgrades](./docs/cli-build.md) · [Samples](./docs/v2-sample-lanes.md) · [Roadmap](./docs/roadmap.md#english)

## Will my Expo app work?

The CLI requires Node.js 20 or later. These commands install it in your app and inspect the Expo configuration and dependencies. The default `doctor` check evaluates the `verified` tier. It needs no DevEco installation and creates no native project.

```bash
pnpm add -D expo-harmony-toolkit
pnpm exec expo-harmony doctor
```

`Eligibility: eligible` means the project passed the requested static checks. For `ineligible` projects, the report lists blockers and suggested fixes. A successful exit alone can hide blockers. CI can use `pnpm exec expo-harmony doctor --strict` to fail the job when the project falls outside the verified tier.

<!-- GENERATED:readme-support-matrix:start -->
| Expo SDK | React | React Native | RNOH / CLI | Tier |
| --- | --- | --- | --- | --- |
| `55` | `19.1.1` | `0.82.1` | `0.82.30` | `verified` |
| `55` | `>=19.2.0 <20.0.0` | `>=0.83.0 <0.84.0` | `0.82.30` | `preview` |
| `56` | `>=19.2.0 <20.0.0` | `>=0.85.0 <0.86.0` | `0.82.30` | `preview` |
| `57` | `>=19.2.0 <20.0.0` | `>=0.86.0 <0.87.0` | `0.82.30` | `preview` |

The official samples exercise `expo-router`, `expo-linking`, `expo-constants`, `react-native-reanimated`, `react-native-svg` on the `verified` combination.
<!-- GENERATED:readme-support-matrix:end -->

Individual modules have their own support levels. For a preview combination, `pnpm exec expo-harmony doctor --target-tier preview` evaluates the project against the wider set of rules. [Harmony-only dependency aliases](./docs/cli-build.md#平台依赖) let an app keep its existing iOS and Android versions.

> **Before changing an existing app**
> On React 19, `init`, `sync-template` and the default `bundle` path can leave edits in older Reanimated files under `node_modules`. A separate working copy with its own dependency installation keeps your first trial isolated. `build-hap` also runs `bundle`.

## A debug HAP from an existing app

Once the dependency check passes and DevEco Studio and the HarmonyOS SDK are available, these commands generate the native project and build a HAP from the app root. `build-hap` also bundles JavaScript.

```bash
pnpm exec expo-harmony init
pnpm exec expo-harmony env --strict
pnpm exec expo-harmony build-hap --mode debug
```

`init` adds `harmony:*` scripts and generates `harmony/`, `.expo-harmony/` and `metro.harmony.config.js`. The [upgrade guide](./docs/cli-build.md#模板更新和版本升级) covers projects with custom HarmonyOS configuration.

## Starting from the minimal sample

The [minimal sample](./docs/official-minimal-sample.md) already declares the required dependencies. The following commands start at the root of the [Toolkit repository](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit) and use pnpm 10.32.1. The install skips lifecycle scripts, so the second command compiles the CLI used by the samples.

```bash
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
cd examples/official-minimal-sample
pnpm run harmony:doctor:strict
pnpm run harmony:init
pnpm run harmony:bundle
```

The sample now has a native project in `harmony/` and a JavaScript bundle at `harmony/entry/src/main/resources/rawfile/bundle.harmony.js`. You can verify this step without the HarmonyOS SDK.

With DevEco Studio, the HarmonyOS SDK and the build tools installed, the following commands build a debug HAP from the same sample directory.

```bash
pnpm run harmony:env
pnpm run harmony:build:debug
```

Both workflows list the outputs in `artifactPaths` in `.expo-harmony/build-report.json`. The unsigned minimal sample produces `entry-default-unsigned.hap`. Installation on a physical device requires a signing profile that matches the app and device. The [signing guide](./docs/signing-and-release.md) covers that step.

## How CCNU Box kept its iOS and Android dependencies

[CCNU Box PR #278](https://github.com/Muxi-X/ccnubox_rn/pull/278) uses Expo 56 and React Native 0.85.3 in the shared app. A separate [Metro configuration](https://github.com/Muxi-X/ccnubox_rn/blob/5a0956e85a209c3f745a107c51268ffa7d8c7e27/metro.harmony.config.js) selects React and component versions compatible with React Native for OpenHarmony (RNOH) 0.82.30. The app supplies its own offline calendar PDF viewer and home screen timetable widgets.

The team built a release HAP with the published npm package. They used a device-bound debug profile and local test data to check the timetable, photo cropping, feedback attachments and offline calendar on a physical device. Production campus login, push delivery and over-the-air updates still need separate verification. [Release evidence](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/acceptance/v2.0.0-acceptance.md)

## How the pieces fit together

| Project input | What the Toolkit does | What the app developer owns |
| --- | --- | --- |
| Expo config and `package.json` | `doctor` checks versions, modules and app identifiers | Dependency choices and platform implementations for missing APIs |
| JavaScript, TypeScript and assets | Metro resolves modules for HarmonyOS. `bundle` writes code and assets. | Custom Metro rules and platform-specific behavior |
| Native project | `init` generates the project. `build-hap` runs bundling, ohpm and Hvigor. | Native customizations, signing and device testing |

## Further reading

The detailed guides are in Chinese. The roadmap is available in both languages.

- [Routing and deep links](./docs/official-app-shell-sample.md), [SVG and animation](./docs/official-ui-stack-sample.md), [file access, camera and other native modules](./docs/official-native-capabilities-sample.md)
- [Roadmap](./docs/roadmap.md#english) and [release history](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/CHANGELOG.md)
- [Contributing](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/CONTRIBUTING.md), [issues](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/issues) and [npm releases](./docs/npm-release.md)

[MIT License](./LICENSE)
