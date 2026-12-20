# HarmonyOS 支持矩阵

一个项目能否在鸿蒙上使用，取决于框架版本、依赖和实际调用的 API。`doctor` 检查前两项，样例和设备验收说明第三项已验证到什么程度。

| 级别 | 可以据此判断什么 | 检查方式 |
| --- | --- | --- |
| `verified` | 指定组合和已验收功能属于正式支持范围 | `doctor --strict` |
| `preview` | 有适配实现和构建记录，部分设备行为或签名版本仍待验证 | `doctor --target-tier preview` 包含正式支持项 |
| `experimental` | 支持范围限于具体样例，可能依赖替代实现或关闭部分功能 | `doctor --target-tier experimental` 包含前两级 |

级别描述项目组合或具体模块。`eligible` 只表示项目满足此次检查的条件。bare 项目已有实验样例，尚无正式支持的 bare 组合。[CLI 指南](./cli-build.md)说明退出码和 CI 用法。

## 框架版本

<!-- GENERATED:support-matrix-verified-matrix:start -->
| 报告中的矩阵 | Expo SDK | React | React Native | RNOH / CLI | 支持级别 |
| --- | --- | --- | --- | --- | --- |
| `expo55-rnoh082-ui-stack` | `55` | `19.1.1` | `0.82.1` | `0.82.30` | `verified` |
| `expo55-rn083-rnoh082-preview` | `55` | `>=19.2.0 <20.0.0` | `>=0.83.0 <0.84.0` | `0.82.30` | `preview` |
| `expo56-rn085-rnoh082-preview` | `56` | `>=19.2.0 <20.0.0` | `>=0.85.0 <0.86.0` | `0.82.30` | `preview` |
| `expo57-rn086-rnoh082-preview` | `57` | `>=19.2.0 <20.0.0` | `>=0.86.0 <0.87.0` | `0.82.30` | `preview` |

表中的 React 和 React Native 版本属于应用。预览组合还需要安装别名 `@harmony-js/react`（`npm:react@19.1.1`）。鸿蒙 Metro 配置把 React 和 JSX 运行时指向该别名，以匹配 RNOH 0.82.30 的渲染器。
<!-- GENERATED:support-matrix-verified-matrix:end -->

只有第一行通过完整验收。预览组合验证了使用独立鸿蒙工程进行打包和构建的路径。应用如果依赖更高版本独有的 React API，仍需要在鸿蒙上逐项核对。

### 正式组合的依赖

`doctor` 检查 `package.json` 中的声明。表中“按需”指项目可以不使用该包，使用时仍须满足对应约束。模块之间的配对要求见下节。

<!-- GENERATED:support-matrix-verified-allowlist:start -->
| 依赖 | 版本或声明 | 要求 |
| --- | --- | --- |
| `expo` | `>=55.0.0 <56.0.0` | 必需 |
| `@expo/metro-runtime` | `>=55.0.0 <56.0.0` | 按需 |
| `expo-constants` | `>=55.0.0 <56.0.0` | 按需 |
| `expo-linking` | `>=55.0.0 <56.0.0` | 按需 |
| `expo-router` | `>=55.0.0 <56.0.0` | 按需 |
| `react` | `19.1.1` | 必需 |
| `@harmony-js/react` | `npm:react@19.1.1` | 按需 |
| `react-dom` | `19.1.1` | 按需 |
| `react-native` | `0.82.1` | 必需 |
| `expo-status-bar` | `>=3.0.0 <4.0.0` | 按需 |
| `@babel/runtime` | `>=7.0.0 <9.0.0` | 按需 |
| `@react-native-community/cli` | `>=20.0.0 <21.0.0` | 必需 |
| `metro` | `>=0.83.0 <0.84.0` | 必需 |
| `@react-native-oh/react-native-harmony` | `0.82.30` | 必需 |
| `@react-native-oh/react-native-harmony-cli` | `0.82.30` | 必需 |
| `expo-harmony-toolkit` | 随项目安装 | 按需 |
| `react-native-reanimated` | `3.6.0` | 按需 |
| `@react-native-oh-tpl/react-native-reanimated` | 见下方适配包配对表 | 按需 |
| `react-native-svg` | `15.0.0` | 按需 |
| `@react-native-oh-tpl/react-native-svg` | 见下方适配包配对表 | 按需 |
<!-- GENERATED:support-matrix-verified-allowlist:end -->

应用还需要 `android.package` 或 `ios.bundleIdentifier`。使用 Expo Router 时，`expo-linking`、`expo-constants`、`expo-router` 配置插件和 URL scheme 都要齐全。

## 组件配对

在正式组合里，下列 JS 包和鸿蒙适配包需要成对声明。应用包按版本规则检查，适配包按完整的依赖声明检查。新项目可以采用表中的 npm 版本。

<!-- GENERATED:support-matrix-ui-stack:start -->
| 应用依赖 | 应用版本 | 鸿蒙适配包 | npm 精确版本 |
| --- | --- | --- | --- |
| `react-native-reanimated` | `3.6.0` | `@react-native-oh-tpl/react-native-reanimated` | `3.6.4-rc.5` |
| `react-native-svg` | `15.0.0` | `@react-native-oh-tpl/react-native-svg` | `15.0.1-8` |
<!-- GENERATED:support-matrix-ui-stack:end -->

既有项目还可以使用[版本规则](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/src/data/validatedMatrices.ts)指定的 Git 提交和子目录。对照 UI 样例时需要留意 npm 声明中的 `^` 或 `~` 会改变精确匹配结果。应用使用新版组件时，[平台依赖指南](./cli-build.md#平台依赖)说明了鸿蒙专用的 JS 别名和 Metro 配置。

## 原生模块如何判读

<!-- GENERATED:support-matrix-capability-telemetry:start -->
`doctor` 把每个模块的支持级别写入 `capabilities[].supportTier`。`runtimeMode` 标明实现方式，`adapter` 表示已有适配层，`shim` 表示只提供部分接口或替代行为。

下表的“验证记录”来自 `evidence` 和 `evidenceSource`。`automated` 表示自动化检查，`manual-doc` 表示人工记录，空缺项用“待验证”标出。报告引用仓库已有的记录，不会在本机重新运行这些检查。
<!-- GENERATED:support-matrix-capability-telemetry:end -->

`bundle` 表示 JS 打包，`debugBuild` 表示 Debug HAP 构建，`device` 表示真机行为，`release` 表示该模块在签名 Release 产物中的验收。权限列列出模板声明，系统授权结果仍取决于设备和签名。原生依赖列描述适配实现的依赖方向，应用的实际安装清单以对应样例和项目报告为准。

### 预览模块

<!-- GENERATED:support-matrix-preview-capabilities:start -->
本表所有模块都有 `bundle`、`debugBuild` 的自动化记录。

| 模块 | 实现 | 样例路径 | 原生依赖参考 | 声明的权限 | 验证记录 |
| --- | --- | --- | --- | --- | --- |
| `expo-file-system` | `adapter` | `/file-system` | `react-native-fs` | — | `device` manual-doc<br>`release` 待验证 |
| `expo-image-picker` | `adapter` | `/image-picker` | `react-native-image-picker`<br>`react-native-permissions` | `ohos.permission.CAMERA`<br>`ohos.permission.MICROPHONE` | `device` manual-doc<br>`release` 待验证 |
| `expo-location` | `adapter` | `/location` | `@react-native-community/geolocation`<br>`react-native-permissions` | `ohos.permission.LOCATION`<br>`ohos.permission.APPROXIMATELY_LOCATION`<br>`ohos.permission.LOCATION_IN_BACKGROUND`<br>`ohos.permission.ACCELEROMETER` | `device` manual-doc<br>`release` 待验证 |
| `expo-camera` | `adapter` | `/camera` | `react-native-camera-kit`<br>`react-native-permissions` | `ohos.permission.CAMERA`<br>`ohos.permission.MICROPHONE` | `device` 待验证<br>`release` 待验证 |
| `expo-secure-store` | `adapter` | `/secure-store` | 内置桥接 | — | `device` 待验证<br>`release` 待验证 |
| `expo-asset` | `adapter` | `/asset` | 内置桥接 | — | `device` 待验证<br>`release` 待验证 |
| `expo-device` | `adapter` | `/device` | 内置桥接 | — | `device` 待验证<br>`release` 待验证 |
| `expo-clipboard` | `adapter` | `/clipboard` | 内置桥接 | `ohos.permission.READ_PASTEBOARD` | `device` 待验证<br>`release` 待验证 |
| `expo-haptics` | `adapter` | `/haptics` | 内置桥接 | `ohos.permission.VIBRATE` | `device` 待验证<br>`release` 待验证 |
<!-- GENERATED:support-matrix-preview-capabilities:end -->

文件、选图、定位的 `manual-doc` 引用[人工验收记录](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/acceptance/v1.8.x-capability-board.md)。[原生功能样例](./official-native-capabilities-sample.md)按页面说明可用的 API、已知限制和待验项目。单个 App 的真机结果只适用于该 App 用到的路径。

### 实验模块

<!-- GENERATED:support-matrix-experimental-capabilities:start -->
本表所有模块都有 `bundle`、`debugBuild` 的自动化记录。

| 模块 | 实现 | 样例路径 | 原生依赖参考 | 声明的权限 | 验证记录 |
| --- | --- | --- | --- | --- | --- |
| `expo-notifications` | `shim` | `/third-party-wave-b/notifications` | 内置桥接 | — | `device` 待验证<br>`release` 待验证 |
| `react-native-gesture-handler` | `adapter` | `/gesture-handler` | `@react-native-oh-tpl/react-native-gesture-handler` | — | `device` 待验证<br>`release` 待验证 |
| `@react-native-async-storage/async-storage` | `adapter` | `/third-party-wave-a/async-storage` | `@react-native-oh-tpl/async-storage` | — | `device` 待验证<br>`release` 待验证 |
| `react-native-screens` | `adapter` | `/third-party-wave-a/screens` | `@react-native-oh-tpl/react-native-screens` | — | `device` 待验证<br>`release` 待验证 |
| `react-native-safe-area-context` | `adapter` | `/third-party-wave-a/safe-area` | 内置桥接 | — | `device` 待验证<br>`release` 待验证 |
| `react-native-webview` | `adapter` | `/third-party-wave-b/webview` | `@react-native-oh-tpl/react-native-webview` | — | `device` 待验证<br>`release` 待验证 |
| `jpush-react-native` | `adapter` | `/third-party-wave-b/jpush` | `jcore-react-native` | — | `device` 待验证<br>`release` 待验证 |
| `expo-media-library` | `adapter` | `/third-party-wave-b/media-library` | `@react-native-oh-tpl/camera-roll` | — | `device` 待验证<br>`release` 待验证 |
| `lottie-react-native` | `adapter` | `/third-party-wave-b/lottie` | `@react-native-oh-tpl/lottie-react-native` | — | `device` 待验证<br>`release` 待验证 |
| `@shopify/react-native-skia` | `adapter` | `/third-party-wave-b/skia` | `@react-native-oh-tpl/react-native-skia` | — | `device` 待验证<br>`release` 待验证 |
<!-- GENERATED:support-matrix-experimental-capabilities:end -->

[第三方模块样例](./v2-sample-lanes.md)记录了以下限制。

- 手势回调、异步存储和安全区域要分别验证。安全区域桥接读取 RNOH 的边距和变化事件，屏幕旋转和不同设备形态仍需真机核对。
- Screens 样例关闭原生 Screens。Skia 样例允许使用其他渲染路径。对应页面可打开，不能据此推断原生导航栈或 Skia 画布可用。
- 通知与 JPush 样例覆盖关闭推送或由应用自行接入的路径。真实注册、消息送达和通知点击需要单独验证。
- WebView 需要验证冷启动、导航与脚本注入。相册保存需要检查拒绝、取消、写入失败和重试。Lottie 需要核对动画与颜色变化。打包测试只能证明这些依赖能进入产物。

## 检查未通过时

`coverageProfile` 描述项目形态，`dependencies[].buildabilityRisk` 和 `dependencies[].gapCategory` 分别描述单个依赖的构建风险和能力缺口。`nextActions` 提供处理顺序。常见的 `blockingIssues[].code` 如下。

| 代码 | 排查位置 |
| --- | --- |
| `matrix.expo_sdk.unsupported`、`dependency.version_mismatch` | SDK 与 React、RN、Metro、RNOH 的组合 |
| `dependency.required_missing`、`dependency.specifier_mismatch` | 缺少的依赖、配对包或不匹配的精确声明 |
| `dependency.not_allowed` | 依赖超出本次目标级别。报告中的模块详情有助于判断是否需要平台实现 |
| `dependency.router_peer_missing`、`config.router_plugin.missing`、`config.scheme.missing` | Expo Router 所需的包、插件和 URL scheme |
| `config.bundle_script.mismatch` | `package.json` 中的 `harmony:bundle` 或旧版 `bundle:harmony` 是否使用了正确入口 |
| `config.native_identifier.missing` | Expo 配置中的原生应用标识 |
| `metadata.template_version.mismatch`、`metadata.matrix_id.mismatch` | 上次生成的元数据与依赖组合，详见[升级流程](./cli-build.md#模板更新和版本升级) |

`expo.extra.expoHarmony.doctor` 下的 `excludeDependencies`、`excludePlugins` 和 `coverageProfile` 会影响报告。被排除的模块仍可能进入 Metro 的依赖图。应用需要有独立的平台实现或验证其不会在鸿蒙上加载。

## 正式支持的判定

<!-- GENERATED:support-matrix-release-tracks:start -->
npm 用 `latest` 分发正式版，用 `next` 分发预发布版。安装正式版也能试用预览和实验模块。只有 `verified` 组合内通过验收的行为属于正式支持范围。
<!-- GENERATED:support-matrix-release-tracks:end -->

一个模块进入 `verified` 前需要实际运行时实现、可重复运行的官方样例、JS 打包、Debug HAP、真机行为和签名 Release 验收记录。维护者在同一变更中更新能力定义、文档和验收证据。[2.0.0 验收记录](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/acceptance/v2.0.0-acceptance.md)说明了正式发布时实际完成的检查。
