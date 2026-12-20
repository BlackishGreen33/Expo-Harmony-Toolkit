# Expo 项目如何构建鸿蒙应用

以下命令使用项目本地的 `expo-harmony` CLI，工作目录是包含 `package.json` 的 Expo 应用根目录。首次试跑也可以从[最小样例](./official-minimal-sample.md)开始。样例调用仓库编译出的 CLI，应用使用 npm 包，两者的安装方式不同。

## 接入前的检查

Node.js 最低版本为 20。应用需要能读取的 Expo 配置、`package.json` 和安装好的依赖。`doctor` 和 JavaScript 打包可以在没有 DevEco Studio 的机器上运行。

```bash
pnpm add -D expo-harmony-toolkit
pnpm exec expo-harmony doctor --json
```

npm 项目的安装命令为 `npm install -D expo-harmony-toolkit`，安装后可用 `npx expo-harmony` 代替下文的 `pnpm exec expo-harmony`。

`doctor` 读取项目的版本、标识、依赖和插件。它不会下载缺失的适配包。报告中的 `targetTier`、`eligibility` 和 `blockingIssues` 分别回答检查范围、是否符合条件、还有哪些阻塞项。`nextActions` 列出建议处理顺序。

| 使用目的 | 命令 | 如何判定 |
| --- | --- | --- |
| 查看默认诊断 | `pnpm exec expo-harmony doctor` | 目标为 `verified`，检查结果见 `Eligibility` |
| CI 要求正式支持 | `pnpm exec expo-harmony doctor --strict` | 符合条件返回 0，不符合返回 2 |
| 评估预览组合 | `pnpm exec expo-harmony doctor --target-tier preview --json` | 同时检查 `targetTier` 和 `eligibility` |
| 评估实验模块或 bare 项目 | `pnpm exec expo-harmony doctor --target-tier experimental --json` | 同上，范围包括前两个级别 |

普通诊断可以在 `ineligible` 时返回 0。`--strict` 会把目标固定为 `verified`，即使同时指定了 `--target-tier preview`。预览项目可以在 CI 中按报告内容判断。以下命令在项目根目录保存单独的报告，避免后续 `init` 重写默认报告。

```bash
pnpm exec expo-harmony doctor --target-tier preview --output .expo-harmony/preview.json &&
node -e "const r = require('./.expo-harmony/preview.json'); process.exitCode = r.targetTier === 'preview' && r.eligibility === 'eligible' ? 0 : 1"
```

`--output` 的相对路径以当前工作目录为基准。`--project-root` 可用于除 `env` 外的命令。`env` 检查当前目录。

## 平台依赖

[支持矩阵](./support-matrix.md)列出各组合的具体版本。应用需要 `expo.android.package` 或 `expo.ios.bundleIdentifier`。如果项目配置了 `expo.icon`，模板生成器要求它指向本地 PNG 文件。使用 Expo Router 的项目还需要 `expo-linking`、`expo-constants`、`expo.plugins` 中的 `expo-router` 和至少一个 `expo.scheme`。

- **正式支持的组合**使用 React 19.1.1、React Native 0.82.1、RNOH runtime 和 CLI 0.82.30。`@react-native-community/cli` 与 `metro` 也有版本要求。[最小样例的依赖](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/examples/official-minimal-sample/package.json)可以作为对照。
- **预览组合**保留应用的 React 和 React Native 版本。鸿蒙的 React 渲染器需要 `@harmony-js/react` 别名，声明值为 `npm:react@19.1.1`。生成的 `metro.harmony.config.js` 处理 `react` 和 JSX 运行时子路径。手写配置需要保留这组规则。仅适用于 React 19.2 的 API 仍需逐项检查。
- **SVG 和 Reanimated** 的 JS 包和鸿蒙适配包需要成对出现。npm 版本见[配对表](./support-matrix.md#组件配对)。[UI 样例](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/examples/official-ui-stack-sample/package.json)使用 npm 精确版本，旧项目使用的特定 Git 声明仍在检查规则中。

应用的组件版本高于鸿蒙适配包要求时，可以为鸿蒙单独安装 JS 源码。`expo-harmony-toolkit/metro` 提供 `createHarmonyPackageResolver`，它检查适配包声明的别名和 peer 版本，并处理包内部相对导入。下面展示[华师匣子采用的版本配对](https://github.com/Muxi-X/ccnubox_rn/blob/5a0956e85a209c3f745a107c51268ffa7d8c7e27/package.json)中 Reanimated 的单项配置。

```js
const { createHarmonyPackageResolver } = require('expo-harmony-toolkit/metro')
const resolveHarmonyPackage = createHarmonyPackageResolver(__dirname, {
  'react-native-reanimated': {
    source: '@harmony-js/react-native-reanimated',
    adapter: '@react-native-oh-tpl/react-native-reanimated',
  },
})
```

这里的 `source` 指向 `npm:react-native-reanimated@3.6.0`。完整的 [Metro 配置](https://github.com/Muxi-X/ccnubox_rn/blob/5a0956e85a209c3f745a107c51268ffa7d8c7e27/metro.harmony.config.js)在 RNOH 解析器之前调用 `resolveHarmonyPackage(context, moduleName, platform)`。返回 `null` 时继续使用后续规则。iOS 和 Android 的原生自动链接需要排除这些鸿蒙别名，鸿蒙的 Babel worklet 插件也要匹配适配包。

## 工程生成和配置

`init` 会写入工程文件。现有项目适合在独立副本中安装依赖后首次运行。**React 19 项目中的旧版 Reanimated 可能被持续改写。** 在 UI 样例使用的 3.6.0 中，模板同步会移除 `createAnimatedComponent` 源文件和编译文件中的旧组件检查。默认 `bundle` 会先同步模板，结束后也可能保留这两处修改。共用同一份依赖的其他平台可能读到这些文件。

```bash
pnpm exec expo-harmony init
```

| 位置 | 用途 |
| --- | --- |
| `harmony/` | DevEco Studio 可以打开的原生工程，包括模块权限、入口和自动链接文件 |
| `metro.harmony.config.js` | 鸿蒙专用的包解析规则 |
| `index.harmony.js` | 使用 Expo Router 时生成的鸿蒙入口 |
| `.expo-harmony/manifest.json` | 上次生成文件的摘要，用于识别手写修改 |
| `.expo-harmony/toolkit-config.json`、`.expo-harmony/shims/` | 工程配置、模块支持情况与兼容代码 |
| `.expo-harmony/doctor-report.json` | `init` 按默认 `verified` 目标重新生成的报告 |
| `package.json` | `init` 添加缺少的 `harmony:*` 脚本，已有同名但内容不同的脚本会保留并提示 |

### 插件配置与实际应用标识

Expo 配置插件 `expo-harmony-toolkit` 会把标识写入 `extra.expoHarmony`，并在 iOS 或 Android prebuild 期间生成 `.expo-harmony/prebuild-metadata.json`。独立 CLI 负责生成鸿蒙工程。

**2.0.0 的两条路径可能得到不同的标识。** 即使插件收到了自定义 `bundleName` 和 `entryModuleName`，`init` 仍会优先读取 `android.package`，其次是 `ios.bundleIdentifier`，入口模块默认为 `entry`。`doctor` 显示 `eligible` 也不能证明插件的自定义值已生效。

签名前需要核对 `harmony/AppScope/app.json5` 的 `app.bundleName`、`harmony/entry/src/main/module.json5` 的 `module.name` 和 `.expo-harmony/toolkit-config.json`。标识与目标应用不符时，开发者需要先解决鸿蒙侧的配置差异，保留原平台的应用标识和签名设置。

## JavaScript 打包与 HAP 构建

只验证入口、模块解析和资源时，开发者可以单独打包。

```bash
pnpm exec expo-harmony bundle
```

Metro 将代码写入 `harmony/entry/src/main/resources/rawfile/bundle.harmony.js`，资源写入相邻的 `assets/`。这条命令用 `--dev false` 生成离线包。Debug 模板在启用调试模式时优先尝试 Metro，再读取内置包。当前 CLI 尚未提供统一的设备连接、开发服务器和 Fast Refresh 流程。

构建 HAP 时，DevEco Studio 和 HarmonyOS SDK 提供配套工具。`build-hap` 会先执行 `bundle`，再运行 `ohpm install --all` 和 Hvigor 的 `assembleHap`，可以直接从初始化后的项目开始。

```bash
pnpm exec expo-harmony env --strict
pnpm exec expo-harmony build-hap --mode debug
```

`env` 将报告写入 `.expo-harmony/env-report.json`。找不到 DevEco Studio 或 SDK、Hvigor、hdc 时，`--strict` 返回 3。Java 和 ohpm 缺失会产生警告，缺少 ohpm 仍会阻止 HAP 构建。工具安装在自定义路径时，可以设置以下变量。

| 位置 | 覆盖变量 |
| --- | --- |
| DevEco Studio 和 SDK 根目录 | `EXPO_HARMONY_DEVECO_STUDIO_PATH`、`EXPO_HARMONY_DEVECO_SDK_ROOT` |
| Java 和 ohpm 可执行文件 | `EXPO_HARMONY_JAVA_PATH`、`EXPO_HARMONY_OHPM_PATH` |
| Hvigor 入口和 hdc 可执行文件 | `EXPO_HARMONY_HVIGOR_PATH`、`EXPO_HARMONY_HDC_PATH` |

`bundle` 和 `build-hap` 共用 `.expo-harmony/build-report.json`。最近一次的 `command`、`status`、`steps`、`blockingIssues` 和 `artifactPaths` 可以用来定位失败步骤和产物。需要签名、安装或构建 Release 时，相关条件见[签名与安装](./signing-and-release.md)。

## 模板更新和版本升级

已有工程升级前需要保留自定义原生代码、Metro 配置和锁文件。以下是从 1.11.x 升级到正式版 2.0.0 的命令。`sync-template` 只同步受管文件，无需在每次 `init` 后重复执行。

```bash
pnpm add -D expo-harmony-toolkit@2.0.0
pnpm exec expo-harmony doctor
pnpm exec expo-harmony sync-template
```

`sidecar.drift.requires-force` 表示文件和上次生成的内容不同，本次同步跳过了它。手工合并时，开发者可以对照新模板检查 React 别名、应用入口、权限和自定义模块。`init --force` 或 `sync-template --force` 会覆盖发生冲突的受管文件。

**构建时有例外。** `bundle` 和 `build-hap` 会强制刷新以下构建输入，即使普通同步保留了修改。自定义原生逻辑应当与这些生成文件分开维护。

- `harmony/oh-package.json5`
- `harmony/entry/src/main/ets/RNOHPackagesFactory.ets`
- `harmony/entry/src/main/cpp/RNOHPackagesFactory.h` 和同目录的 `autolinking.cmake`
- `harmony/oh_modules/@rnoh/react-native-openharmony/ts.ts`

原生依赖声明、本地工程和平台配置核对完毕后，下一次 `build-hap` 会重新打包。回退需要同时恢复原有工程、依赖声明和锁文件，并从原锁文件重新安装干净的依赖。Git 默认不会记录 `node_modules` 内的修改。

## 本地 HAR 依赖

默认构建会将本地 HAR（鸿蒙共享包）解压到工程内的本地依赖目录，临时调整工程模块、自动链接和 RNOH 代码生成路径。旧版 Screens 的组件注册等兼容处理也依赖这条路径。

工具链能直接读取 `file:*.har` 时，`pnpm exec expo-harmony build-hap --mode debug --no-har-normalize` 或环境变量 `EXPO_HARMONY_SKIP_HAR_NORMALIZE=1` 可以跳过这些调整。ohpm 和 Hvigor 仍会运行。该模式需要单独检查依赖解析和运行时行为。
