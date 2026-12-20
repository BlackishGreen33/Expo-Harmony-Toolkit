<div align="center">
  <h1>Expo Harmony Toolkit</h1>
  <p><strong>让 Expo 应用运行在 HarmonyOS 上</strong></p>
  <p><a href="./README.md">简体中文</a> · <a href="./README.en.md">English</a></p>
  <p>
    <a href="https://www.npmjs.com/package/expo-harmony-toolkit"><img alt="npm" src="https://img.shields.io/npm/v/expo-harmony-toolkit/latest?style=flat-square"></a>
    <a href="https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/actions/workflows/ci.yml/badge.svg?branch=main"></a>
    <a href="./LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-0f766e?style=flat-square"></a>
  </p>
</div>

Expo Harmony Toolkit 是一个社区维护的鸿蒙开发工具。你可以在现有 Expo 项目里使用独立的 `expo-harmony` CLI 检查依赖、生成鸿蒙原生工程，并把 JavaScript 和原生代码构建成鸿蒙应用安装包（HAP）。

我们的长期目标是让鸿蒙开发和 Expo 上的 iOS、Android 开发一样顺手。现阶段，Toolkit 负责接入和构建，设备安装与启动仍由 DevEco Studio 或 `hdc` 完成。

<!-- GENERATED:readme-current-status:start -->
`v2.0.0` 可以检查 Expo SDK 55、56、57 项目。通过完整验收的版本组合只有 `expo55-rnoh082-ui-stack`。
<!-- GENERATED:readme-current-status:end -->

[支持矩阵](./docs/support-matrix.md) · [接入与升级](./docs/cli-build.md) · [官方样例](./docs/v2-sample-lanes.md) · [路线图](./docs/roadmap.md)

## 我的 Expo 项目能用吗？

项目需要 Node.js 20 或更高版本。下面两条命令在应用根目录安装工具，并读取 Expo 配置和依赖。`doctor` 默认按 `verified` 标准检查，无需安装 DevEco Studio，也不会生成鸿蒙工程。

```bash
pnpm add -D expo-harmony-toolkit
pnpm exec expo-harmony doctor
```

`Eligibility: eligible` 表示项目通过了本次静态检查。`ineligible` 时，报告会列出阻塞项和处理建议。只看命令是否成功退出可能漏掉问题。CI 可以用 `pnpm exec expo-harmony doctor --strict` 拦住未通过正式检查的项目。

<!-- GENERATED:readme-support-matrix:start -->
| Expo SDK | React | React Native | RNOH / CLI | 支持级别 |
| --- | --- | --- | --- | --- |
| `55` | `19.1.1` | `0.82.1` | `0.82.30` | `verified` |
| `55` | `>=19.2.0 <20.0.0` | `>=0.83.0 <0.84.0` | `0.82.30` | `preview` |
| `56` | `>=19.2.0 <20.0.0` | `>=0.85.0 <0.86.0` | `0.82.30` | `preview` |
| `57` | `>=19.2.0 <20.0.0` | `>=0.86.0 <0.87.0` | `0.82.30` | `preview` |

官方样例在 `verified` 组合上验证了 `expo-router`、`expo-linking`、`expo-constants`、`react-native-reanimated`、`react-native-svg`。
<!-- GENERATED:readme-support-matrix:end -->

版本匹配后，具体模块仍有各自的支持级别。预览项目可以用 `pnpm exec expo-harmony doctor --target-tier preview` 评估。已有 iOS、Android 项目可以用[鸿蒙专用的依赖别名](./docs/cli-build.md#平台依赖)保留原版本。

> **已有项目的注意事项**
> 在 React 19 项目中，`init`、`sync-template` 和默认的 `bundle` 流程可能改写 `node_modules` 里旧版 Reanimated 的文件。首次尝试适合使用独立副本和独立安装的依赖。`build-hap` 也会执行 `bundle`。

## 用已有应用构建 Debug HAP

依赖检查通过、DevEco Studio 和 HarmonyOS SDK 就绪后，在应用根目录运行以下命令即可生成原生工程并构建 HAP。`build-hap` 会自动打包 JS。

```bash
pnpm exec expo-harmony init
pnpm exec expo-harmony env --strict
pnpm exec expo-harmony build-hap --mode debug
```

`init` 会添加 `harmony:*` 脚本并生成 `harmony/`、`.expo-harmony/` 和 `metro.harmony.config.js`。已有手写鸿蒙配置的项目可以先查看[模板更新和版本升级](./docs/cli-build.md#模板更新和版本升级)。

## 从最小样例开始

[最小样例](./docs/official-minimal-sample.md)已经配好依赖。以下命令从 [Toolkit 仓库](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit)根目录开始，使用 pnpm 10.32.1。安装时跳过了脚本，因此第二步要编译仓库里的 CLI。

```bash
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
cd examples/official-minimal-sample
pnpm run harmony:doctor:strict
pnpm run harmony:init
pnpm run harmony:bundle
```

成功后，样例目录下会出现 `harmony/` 工程和 `harmony/entry/src/main/resources/rawfile/bundle.harmony.js`。到这里可以在没有鸿蒙 SDK 的机器上验证 JavaScript 打包。

有完整的鸿蒙开发环境时，以下命令在同一样例目录继续构建 Debug HAP。

```bash
pnpm run harmony:env
pnpm run harmony:build:debug
```

两条路径都将产物位置写入 `.expo-harmony/build-report.json` 的 `artifactPaths`。未签名的最小样例会生成 `entry-default-unsigned.hap`。真机安装需要与设备和应用匹配的签名，详见[签名与安装](./docs/signing-and-release.md)。

## 华师匣子如何保留现有的 iOS 和 Android 依赖

[华师匣子 PR #278](https://github.com/Muxi-X/ccnubox_rn/pull/278) 的共用工程使用 Expo 56、React Native 0.85.3。鸿蒙构建用独立的 [Metro 配置](https://github.com/Muxi-X/ccnubox_rn/blob/5a0956e85a209c3f745a107c51268ffa7d8c7e27/metro.harmony.config.js)加载与 React Native for OpenHarmony（RNOH）0.82.30 匹配的 React 和组件版本。应用另行实现了离线校历 PDF 预览、桌面课表卡片等功能。

项目使用 npm 正式包构建了 Release HAP。在绑定设备的 Debug 签名和本地测试数据下，团队在真机上验证了课表、选图裁剪、反馈附件和离线校历等流程。正式校务登录、推送送达与线上更新仍需单独验收。[正式版验收记录](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/acceptance/v2.0.0-acceptance.md)

## 工具如何接入项目

| 项目中已有的内容 | Toolkit 负责的工作 | 应用开发者负责的工作 |
| --- | --- | --- |
| Expo 配置和 `package.json` | `doctor` 检查版本、模块和应用标识 | 选择相容的依赖，为未覆盖的 API 提供平台实现 |
| JavaScript、TypeScript 和资源 | Metro 使用鸿蒙配置解析模块，`bundle` 生成应用代码和资源 | 核对自定义 Metro 规则和平台差异 |
| 鸿蒙工程 | `init` 生成工程，`build-hap` 串联打包、ohpm 和 Hvigor | 管理自定义原生代码、签名和设备验收 |

## 进一步了解

- [路由与深链接](./docs/official-app-shell-sample.md)、[SVG 与动画](./docs/official-ui-stack-sample.md)、[文件、相机等原生能力](./docs/official-native-capabilities-sample.md)
- [路线图](./docs/roadmap.md)与[版本记录](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/CHANGELOG.md)
- [贡献指南](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/CONTRIBUTING.md)、[问题反馈](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/issues)与 [npm 发布流程](./docs/npm-release.md)

本项目采用 [MIT 许可证](./LICENSE)。
