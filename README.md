<div align="center">
  <img src="./docs/assets/expo-to-hap.svg" width="360" alt="Expo 项目通过 expo-harmony 命令行工具构建为鸿蒙 HAP 安装包">
  <h1>Expo Harmony Toolkit</h1>
  <p><strong>用现有的 Expo 项目构建 HarmonyOS 应用</strong></p>
  <p>🌐 &nbsp;<strong>简体中文</strong> &nbsp;|&nbsp; <a href="./README.en.md">English</a></p>
  <p>
    <a href="https://www.npmjs.com/package/expo-harmony-toolkit"><img alt="npm 正式版" src="https://img.shields.io/npm/v/expo-harmony-toolkit/latest?style=flat-square&amp;color=5550cf"></a>
    <a href="https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/actions/workflows/ci.yml"><img alt="主分支 CI" src="https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/actions/workflows/ci.yml/badge.svg?branch=main"></a>
    <a href="./LICENSE"><img alt="MIT 许可证" src="https://img.shields.io/badge/license-MIT-0f766e?style=flat-square"></a>
  </p>
  <p>
    <a href="#快速开始"><strong>快速开始</strong></a> ·
    <a href="#最小样例">最小样例</a> ·
    <a href="#支持范围">支持范围</a> ·
    <a href="#真机案例">真机案例</a> ·
    <a href="./docs/roadmap.md">路线图</a>
  </p>
</div>

`expo-harmony` 是社区维护的独立命令行工具。它读取 Expo 配置，检查依赖，生成 `harmony/` 原生工程，再将 JavaScript、资源和原生代码构建成鸿蒙应用安装包（HAP）。

[华师匣子](#真机案例)已经用它构建了 Release HAP，在鸿蒙真机上跑通了课表、选图裁剪和离线校历。

## 快速开始

在已有 Expo 应用的根目录，两条命令就能检查兼容性。检查需要 Node.js 20 或更高版本，无需安装 DevEco Studio。

```bash
pnpm add -D expo-harmony-toolkit
pnpm exec expo-harmony doctor
```

`doctor` 默认按 [`verified` 标准](#支持范围)检查，不会生成原生工程。**`Eligibility: eligible`** 表示项目通过了静态检查。结果为 `ineligible` 时，报告会列出阻塞项和处理建议。

<details>
<summary>最小样例的实际输出与 CI 用法</summary>

以下内容节选自仓库内最小样例的诊断报告。

```text
Expo SDK: 55 (recognized 55, 56, 57)
Matrix: expo55-rnoh082-ui-stack (verified)
Target tier: verified
Coverage profile: managed-core
Eligibility: eligible
```

默认情况下，即使项目不合格，`doctor` 也可能返回 0。CI 使用 `pnpm exec expo-harmony doctor --strict` 时，不符合 `verified` 标准的项目会返回退出码 2。[预览项目的 CI 检查](./docs/cli-build.md#接入前的检查)需要读取报告字段。

</details>

### 构建 Debug HAP

> [!IMPORTANT]
> **首次接入时，建议在项目副本中单独安装依赖。** 在 React 19 项目中，`init`、`sync-template` 和默认的 `bundle` 流程可能[改写旧版 Reanimated 的文件](./docs/cli-build.md#工程生成和配置)，影响共用 `node_modules` 的其他平台。`build-hap` 也会执行 `bundle`。

依赖检查通过、DevEco Studio 和 HarmonyOS SDK 就绪后，以下命令在应用根目录生成工程、检查工具链并构建 Debug HAP。

```bash
pnpm exec expo-harmony init
pnpm exec expo-harmony env --strict
pnpm exec expo-harmony build-hap --mode debug
```

`init` 会添加 `harmony:*` 脚本，生成 `harmony/`、`.expo-harmony/` 和 `metro.harmony.config.js`。已有手写鸿蒙配置的项目可以先查阅[模板同步与升级指南](./docs/cli-build.md#模板更新和版本升级)。

**HAP 在哪里？** `.expo-harmony/build-report.json` 的 `artifactPaths` 列出了产物路径。真机安装需要匹配应用和设备的[签名](./docs/signing-and-release.md)，安装和启动由 DevEco Studio 或 `hdc` 完成。

## 最小样例

> [!TIP]
> **没有鸿蒙 SDK 也能试。** [最小样例](./docs/official-minimal-sample.md)已经配好依赖。运行到 `harmony:bundle` 就能验证工程生成和 JavaScript 打包。

以下命令从 [Toolkit 仓库](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit)根目录开始，使用 pnpm 10.32.1。安装时跳过了生命周期脚本，因此第二步需要编译样例使用的 CLI。

```bash
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
cd examples/official-minimal-sample
pnpm run harmony:doctor:strict
pnpm run harmony:init
pnpm run harmony:bundle
```

打包成功后，样例目录下会出现 `harmony/entry/src/main/resources/rawfile/bundle.harmony.js`。鸿蒙工具链就绪后，在同一样例目录运行以下命令可以生成 `entry-default-unsigned.hap`。

```bash
pnpm run harmony:env
pnpm run harmony:build:debug
```

## 更多样例

| 想验证的功能 | 对应样例 |
| --- | --- |
| 路由、深链接与应用配置 | [Expo Router、Linking 和 Constants](./docs/official-app-shell-sample.md) |
| 矢量图形和动画 | [SVG 和 Reanimated](./docs/official-ui-stack-sample.md) |
| 文件读写、相册选图、定位与相机 | [九个 Expo 原生模块](./docs/official-native-capabilities-sample.md) |
| 已有原生工程、手势、存储与 WebView | [全部七个样例及各自的验证范围](./docs/v2-sample-lanes.md) |

## 支持范围

<!-- GENERATED:readme-current-status:start -->
`v2.0.0` 可以检查 Expo SDK 55、56、57 项目。通过完整验收的版本组合只有 `expo55-rnoh082-ui-stack`。
<!-- GENERATED:readme-current-status:end -->

<!-- GENERATED:readme-support-matrix:start -->
| Expo SDK | React | React Native | RNOH / CLI | 支持级别 |
| --- | --- | --- | --- | --- |
| `55` | `19.1.1` | `0.82.1` | `0.82.30` | `verified` |
| `55` | `>=19.2.0 <20.0.0` | `>=0.83.0 <0.84.0` | `0.82.30` | `preview` |
| `56` | `>=19.2.0 <20.0.0` | `>=0.85.0 <0.86.0` | `0.82.30` | `preview` |
| `57` | `>=19.2.0 <20.0.0` | `>=0.86.0 <0.87.0` | `0.82.30` | `preview` |

官方样例在 `verified` 组合上验证了 `expo-router`、`expo-linking`、`expo-constants`、`react-native-reanimated`、`react-native-svg`。
<!-- GENERATED:readme-support-matrix:end -->

预览组合可以用 `pnpm exec expo-harmony doctor --target-tier preview` 检查。框架版本匹配后，各个 API 的支持程度仍有差异。[支持矩阵](./docs/support-matrix.md)分别列出了模块实现、权限、真机和签名版本的验证记录。

## 真机案例

[华师匣子 PR #278](https://github.com/Muxi-X/ccnubox_rn/pull/278) 保留了 iOS 和 Android 使用的 Expo 56 和 React Native 0.85.3。鸿蒙构建通过[单独的 Metro 配置](https://github.com/Muxi-X/ccnubox_rn/blob/5a0956e85a209c3f745a107c51268ffa7d8c7e27/metro.harmony.config.js)加载与 React Native for OpenHarmony（RNOH）0.82.30 匹配的 React 和组件版本。离线校历 PDF 预览和桌面课表卡片由应用自行实现。

团队用 npm 正式包构建 Release HAP，使用绑定设备的 Debug 签名和本地测试数据完成真机验收。验收范围还包括反馈附件和桌面卡片。正式校务登录、推送送达与线上更新仍需单独验证。

[真机验收记录](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/acceptance/v2.0.0-acceptance.md) · [鸿蒙专用依赖别名](./docs/cli-build.md#平台依赖)

## 参与开发

我们希望在同一个 Expo 项目里，开发鸿蒙应用能和开发 iOS、Android 应用一样顺手。[路线图](./docs/roadmap.md)列出了一键真机运行、Fast Refresh、模块适配和 Expo 集成的计划与验收标准。

遇到构建失败或缺失的 API 时，一份带有版本信息、复现步骤和脱敏日志的 [Issue](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/issues) 能帮助维护者定位问题。[贡献指南](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/CONTRIBUTING.md)列出了模块适配入口和对应的测试。

[版本记录](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/CHANGELOG.md) · [npm 发布流程](./docs/npm-release.md) · [MIT 许可证](./LICENSE)
