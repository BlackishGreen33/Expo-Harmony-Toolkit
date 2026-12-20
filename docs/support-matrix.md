# v1.11 支持矩阵

`v1.11` 继续采用 tiered support model，并把“层级”“晋升距离”与“intake 分类”拆开表达：

- `supportTier` 表示公开承诺层级
- `runtimeMode` 表示当前运行时接入形态：`shim`、`adapter`、`verified`
- `evidence` 表示距离 verified 还缺哪些证据格
- `evidenceSource` 表示每个证据格来自自动化、人工记录，还是当前无证据
- `coverageProfile` 表示当前项目属于哪条主线输入形态
- `nextActions` 表示 toolkit 为当前项目生成的有序下一步

同时，roadmap 已经改成单一 `mainline capability catalog` 方向：

- bare workflow 与第三方 native package 不再被描述成“收官后才考虑的另一条 extension 终局”
- `v2.0.0` 本身被定义成“任何 Expo 项目都能可靠打包成鸿蒙 App”的目标版本
- 但当前公开承诺依旧没有放宽；它们只是进入同一主线 backlog，而不是已经进入 `verified`
- `v1.10.0` 已冻结 Any-project Intake：任何 Expo 项目进入 `doctor` 后都应有分类、明确 blocker 类型与有序 `nextActions`
- `v1.11.4` 对账 `v1.11.3` 的发布状态，并保留 v2 readiness 的非实机 gate / fallback / exception 台账；`v1.11.3` 已作为不扩大 verified 边界的稳定工具链 patch 发布；`v1.11.2` 完成非实机 closeout 与 ccnubox signed simulator app-shell gate；`v1.11.1` 是第一个公开 `v1.11.x`，只收口 sidecar drift 的可诊断行为；`v1.11.0` 保留为未发布的 burn-down ledger checkpoint
- v2 发布轨由 package semver 决定：prerelease 版本发布到 `next`，稳定版本发布到 `latest`；五组／七个 official sample lanes 是 portable hard gate，不是 npm release channels，精确发布状态只记录在 acceptance
- 这不是 verified 扩容；`latest` 仍只承诺完整验收的 `verified` 能力，catalog 外项目只承诺可诊断路径

`doctor --strict` 继续只代表 `verified`。

## Verified 公开矩阵

唯一 `verified` 矩阵仍是 `expo55-rnoh082-ui-stack`。

<!-- GENERATED:support-matrix-verified-matrix:start -->
| 项目 | 要求 |
| --- | --- |
| Expo SDK | `55` |
| React | `19.1.1` |
| React Native | `0.82.1` |
| `@react-native-oh/react-native-harmony` | `0.82.30` |
| `@react-native-oh/react-native-harmony-cli` | `0.82.30` |
| `@react-native-community/cli` | `20.x` |
| `metro` | `0.83.x` |
| App Shell 依赖 | `expo-router` `55.x`、`expo-linking` `55.x`、`expo-constants` `55.x`、`@expo/metro-runtime` `55.x`、`react-dom` `19.1.1` |
| UI stack 依赖 | `react-native-reanimated` `3.6.0`、`react-native-svg` `15.0.0` |
| 原生标识 | 至少设置 `android.package` 或 `ios.bundleIdentifier` |

### Preview 项目形态矩阵

以下矩阵只验证 Expo／React Native 项目形态可进入 RNOH 0.82 sidecar 的 bundle／build 路径，不代表 runtime parity、真机或 release 验收。

Preview 專案需安裝 `@harmony-js/react: npm:react@19.1.1`，並在 Harmony Metro config 中對 `react` 及子路徑設定 alias。這與 RNOH 0.82.30 renderer 配對；表內 React／RN 是 iOS、Android 與 web 的原始版本，不會被降級。不能使用 React 19.2 專屬 API 作為 Harmony 的已驗證能力。

| Matrix | Expo SDK | React | React Native | RNOH / CLI |
| --- | --- | --- | --- | --- |
| `expo55-rn083-rnoh082-preview` | `55` | `>=19.2.0 <20.0.0` | `>=0.83.0 <0.84.0` | `0.82.30` |
| `expo56-rn085-rnoh082-preview` | `56` | `>=19.2.0 <20.0.0` | `>=0.85.0 <0.86.0` | `0.82.30` |
| `expo57-rn086-rnoh082-preview` | `57` | `>=19.2.0 <20.0.0` | `>=0.86.0 <0.87.0` | `0.82.30` |
<!-- GENERATED:support-matrix-verified-matrix:end -->

复验命令：`EXPO_HARMONY_COMPAT_BUILD_HAP=1 pnpm compat:check:native`；可加 `--sdk=55`（或 56 / 57）单独重跑。每条 lane 按该 SDK 的 `bundledNativeModules.json` 安装 Expo 模块，Harmony 单独配对 Screens / Gesture Handler / Reanimated 的 JS 与 adapter，不修改其他平台依赖。

Router 56 / 57 会导入新版 Screens 的 experimental stack；旧 Harmony Screens 没有该接口时，仅 Harmony 使用 Router 自带的 standard-Stack fallback，不代表 experimental native API 已实现。

## Support Tiers

| 层级 | 含义 | `doctor --strict` | `doctor --target-tier <tier>` |
| --- | --- | --- | --- |
| `verified` | 已进入正式公开承诺，要求完整样例、构建、设备与 release 验收 | 允许 | 允许 |
| `preview` | 已有 managed adapter / bundle / debug build 路径，但仍未完成 verified 证据闭环 | 阻断 | `preview` / `experimental` 允许 |
| `experimental` | 允许继续探索，但预期会有 bridge 漂移或设备侧缺口 | 阻断 | 仅 `experimental` 允许 |
| `unsupported` | 不在 catalog 内，toolkit 无法给出可靠承诺 | 阻断 | 阻断 |

## Verified Allowlist

<!-- GENERATED:support-matrix-verified-allowlist:start -->
- `expo`
- `@expo/metro-runtime`
- `expo-constants`
- `expo-linking`
- `expo-router`
- `react`
- `@harmony-js/react`
- `react-dom`
- `react-native`
- `expo-status-bar`
- `@babel/runtime`
- `@react-native-community/cli`
- `metro`
- `@react-native-oh/react-native-harmony`
- `@react-native-oh/react-native-harmony-cli`
- `expo-harmony-toolkit`
- `react-native-reanimated`
- `@react-native-oh-tpl/react-native-reanimated`
- `react-native-svg`
- `@react-native-oh-tpl/react-native-svg`
<!-- GENERATED:support-matrix-verified-allowlist:end -->

## Capability Telemetry

<!-- GENERATED:support-matrix-capability-telemetry:start -->
所有 capability 从现在开始都同时公开：

- `supportTier`
- `runtimeMode`
- `evidence.bundle`
- `evidence.debugBuild`
- `evidence.device`
- `evidence.release`
- `evidenceSource.bundle`
- `evidenceSource.debugBuild`
- `evidenceSource.device`
- `evidenceSource.release`

判读规则：

- `runtimeMode=shim`：说明当前还在桥接或占位阶段，即使 bundle / debug build 已完成，也不应宣称 verified
- `runtimeMode=adapter`：说明已经进入真实适配路径，但仍缺少某些验收证据
- `runtimeMode=verified`：说明能力已进入正式承诺，且证据闭环完成
- `release=no[none]`：说明 release HAP/runtime evidence 尚未关闭，不能写成 release-ready
<!-- GENERATED:support-matrix-capability-telemetry:end -->

为了避免把“只差真机”与“当前子 API 还没实现到位”混在一起，`v1.8.x` 文档额外使用以下标记：

- `🟡 可用待晋升`：当前子集已经有可信实现，样例和模拟器路径可用；下一步主要缺真机 / release 证据
- `⛔ 完全不支持`：能力仍在 catalog 外，或根本不在当前公开承诺范围

## Preview 能力

<!-- GENERATED:support-matrix-preview-capabilities:start -->
| Expo 能力 | 当前层级 | runtimeMode | evidence | Harmony 依赖方向 | 受管权限 | 官方 sample route |
| --- | --- | --- | --- | --- | --- | --- |
| `expo-file-system` | `preview` | `adapter` | `bundle=yes[automated], debugBuild=yes[automated], device=yes[manual-doc], release=no[none]` | react-native-fs | 无新增必需权限 | `/file-system` |
| `expo-image-picker` | `preview` | `adapter` | `bundle=yes[automated], debugBuild=yes[automated], device=yes[manual-doc], release=no[none]` | react-native-image-picker, react-native-permissions | ohos.permission.CAMERA、ohos.permission.MICROPHONE | `/image-picker` |
| `expo-location` | `preview` | `adapter` | `bundle=yes[automated], debugBuild=yes[automated], device=yes[manual-doc], release=no[none]` | @react-native-community/geolocation, react-native-permissions | ohos.permission.LOCATION、ohos.permission.APPROXIMATELY_LOCATION、ohos.permission.LOCATION_IN_BACKGROUND、ohos.permission.ACCELEROMETER | `/location` |
| `expo-camera` | `preview` | `adapter` | `bundle=yes[automated], debugBuild=yes[automated], device=no[none], release=no[none]` | react-native-camera-kit, react-native-permissions | ohos.permission.CAMERA、ohos.permission.MICROPHONE | `/camera` |
| `expo-secure-store` | `preview` | `adapter` | `bundle=yes[automated], debugBuild=yes[automated], device=no[none], release=no[none]` | toolkit-managed bridge | 无新增必需权限 | `/secure-store` |
| `expo-asset` | `preview` | `adapter` | `bundle=yes[automated], debugBuild=yes[automated], device=no[none], release=no[none]` | toolkit-managed bridge | 无新增必需权限 | `/asset` |
| `expo-device` | `preview` | `adapter` | `bundle=yes[automated], debugBuild=yes[automated], device=no[none], release=no[none]` | toolkit-managed bridge | 无新增必需权限 | `/device` |
| `expo-clipboard` | `preview` | `adapter` | `bundle=yes[automated], debugBuild=yes[automated], device=no[none], release=no[none]` | toolkit-managed bridge | ohos.permission.READ_PASTEBOARD | `/clipboard` |
| `expo-haptics` | `preview` | `adapter` | `bundle=yes[automated], debugBuild=yes[automated], device=no[none], release=no[none]` | toolkit-managed bridge | ohos.permission.VIBRATE | `/haptics` |
<!-- GENERATED:support-matrix-preview-capabilities:end -->

说明：

- 当前四项 preview capability 都已经完成 preview baseline 的 bundle / debug build / route walkthrough
- `adapter` 表示选择了原生接入路径，不代表每个接口已完成；`device=yes[manual-doc]` 不是当前模拟器自动验证。
- `expo-camera` 已接入 Camera Kit／AVRecorder；2026-09-19 的 Expo 55／56／57 sample 已取得模擬器 JPEG 拍照產物。SDK 57 另有一次未穩定重現的恢復後拍照逾時，錄影與完整 API 驗收仍待補；詳見 [camera sample 證據](official-native-capabilities-sample.md#camera)，保持 `device=no[none]`。
- app foundation modules 现通过原生 Asset Store、文件缓存、设备信息、剪贴板与振动能力接入，`runtimeMode=adapter`；`device/release=none` 不变
- `v1.8.2` 的 ccnubox release HAP 模拟器安装/启动记录与 `v1.11.2` 的 ccnubox_rn signed simulator app-shell gate 都只证明 app-shell 非实机链路，不改变上述 per-capability `release=no[none]`
- `v1.8.x` 开始，combined sample smoke 只负责总回归；每项 capability 还必须单独维护 device / release acceptance 记录，见 [acceptance/v1.8.x-capability-board.md](../acceptance/v1.8.x-capability-board.md)
- 历史 closeout 不代替当前源码复验；当前仍有下面列出的实现缺口，以及单 capability 真机 / release 验收。
- `expo-file-system`
  - `🟡` 当前主路径是 UTF-8/base64 sandbox I/O、append/partial read、`getInfoAsync({ md5: true })` 与 `downloadAsync`
- `expo-image-picker`
  - `🟡` 当前主路径是单选、多选、mixed library selection、system photo/video capture、pending result 恢复，以及 image/video metadata 展示
- `expo-location`
  - `🟡` 当前主路径是 foreground/background permission、current / watch、heading snapshot/watch、geocode / reverse-geocode
- `expo-camera`
  - Camera Kit／AVRecorder 已接入 embedded preview、pause/resume、photo 與 recording stop/toggle；已有模擬器預覽／拍照證據，錄影、完整生命週期與真機／release 驗收未完成，並非完整 Expo Camera API parity。

## Experimental 能力

<!-- GENERATED:support-matrix-experimental-capabilities:start -->
| Expo 能力 / 依赖 | 当前层级 | runtimeMode | evidence | 说明 |
| --- | --- | --- | --- | --- |
| `expo-notifications` | `experimental` | `shim` | `bundle=yes[automated], debugBuild=yes[automated], device=no[none], release=no[none]` | v1.9.3 Wave B keeps Expo Notifications on a safe experimental shim for ccnubox push flows while JPush delivery and signed-runtime behavior remain separate evidence gates. 依赖方向：toolkit-managed bridge。 |
| `react-native-gesture-handler` | `experimental` | `adapter` | `bundle=yes[automated], debugBuild=yes[automated], device=no[none], release=no[none]` | v1.9.0 formal acceptance slice tracks Gesture Handler through its Harmony adapter, but it remains experimental until device and release runtime evidence are closed. 依赖方向：@react-native-oh-tpl/react-native-gesture-handler。 |
| `@react-native-async-storage/async-storage` | `experimental` | `adapter` | `bundle=yes[automated], debugBuild=yes[automated], device=no[none], release=no[none]` | v1.9.2 Wave A tracks Async Storage through its Harmony adapter, but persistence behavior remains experimental until device and release evidence are closed. 依赖方向：@react-native-oh-tpl/async-storage。 |
| `react-native-screens` | `experimental` | `adapter` | `bundle=yes[automated], debugBuild=yes[automated], device=no[none], release=no[none]` | v1.9.2 Wave A tracks Screens through its Harmony adapter metadata, while managed autolinking and navigation-stack runtime behavior remain promotion gaps. 依赖方向：@react-native-oh-tpl/react-native-screens。 |
| `react-native-safe-area-context` | `experimental` | `adapter` | `bundle=yes[automated], debugBuild=yes[automated], device=no[none], release=no[none]` | The toolkit bridge consumes RNOH SafeAreaTurboModule measurements and inset-change events, measures provider frames and applies edge padding or margins. Device and release layout acceptance remain pending. 依赖方向：toolkit-managed bridge。 |
| `react-native-webview` | `experimental` | `adapter` | `bundle=yes[automated], debugBuild=yes[automated], device=no[none], release=no[none]` | v1.9.3 Wave B tracks ccnubox WebView surfaces through the Harmony adapter, but navigation, injected scripts, and release runtime stability remain promotion evidence. 依赖方向：@react-native-oh-tpl/react-native-webview。 |
| `jpush-react-native` | `experimental` | `adapter` | `bundle=yes[automated], debugBuild=yes[automated], device=no[none], release=no[none]` | v1.9.3 Wave B keeps ccnubox JPush runtime dependencies in formal telemetry; registrationId, arrival, click, and cold-start payloads still require signed runtime evidence. 依赖方向：jcore-react-native。 |
| `expo-media-library` | `experimental` | `adapter` | `bundle=yes[automated], debugBuild=yes[automated], device=no[none], release=no[none]` | The camera-roll Harmony adapter saves through the system confirmation dialog. The generated app does not request unrestricted gallery access. Runtime save and metadata evidence are pending. 依赖方向：@react-native-oh-tpl/camera-roll。 |
| `lottie-react-native` | `experimental` | `adapter` | `bundle=yes[automated], debugBuild=yes[automated], device=no[none], release=no[none]` | v1.9.3 Wave B tracks ccnubox Lottie animation surfaces through the Harmony adapter, but animation playback remains simulator and device smoke evidence. 依赖方向：@react-native-oh-tpl/lottie-react-native。 |
| `@shopify/react-native-skia` | `experimental` | `adapter` | `bundle=yes[automated], debugBuild=yes[automated], device=no[none], release=no[none]` | v1.9.3 Wave B tracks ccnubox Skia timetable rendering through the Harmony adapter direction while canvas rendering remains runtime evidence. 依赖方向：@react-native-oh-tpl/react-native-skia。 |
<!-- GENERATED:support-matrix-experimental-capabilities:end -->

## UI Stack 配对规则

<!-- GENERATED:support-matrix-ui-stack:start -->
canonical 包与 Harmony adapter 包固定为双向强制：

- `react-native-reanimated` ↔ `@react-native-oh-tpl/react-native-reanimated`
- `react-native-svg` ↔ `@react-native-oh-tpl/react-native-svg`

规则固定为：

- 出现 canonical 包，必须同时出现对应 `@react-native-oh-tpl/*`
- 出现 `@react-native-oh-tpl/*`，也必须同时出现对应 canonical 包
- canonical 包按 semver 校验
- `@react-native-oh-tpl/*` 按 exact dependency specifier 校验

当前固定 exact specifier：

- `@react-native-oh-tpl/react-native-reanimated`: `3.6.4-rc.5`
- `@react-native-oh-tpl/react-native-svg`: `15.0.1-8`
<!-- GENERATED:support-matrix-ui-stack:end -->

## `doctor`

对任意项目执行：

```bash
expo-harmony doctor --project-root /path/to/app
expo-harmony doctor --project-root /path/to/app --strict
expo-harmony doctor --project-root /path/to/app --target-tier preview
```

固定行为：

- `--strict`：等价于 `--target-tier verified`，不在 verified 矩阵则 exit code `2`
- `--target-tier preview`：允许 verified + preview
- `--target-tier experimental`：允许 verified + preview + experimental

`doctor-report.json` 继续保留现有稳定字段，并新增 capability 级别可读元数据：

- `capabilities[].runtimeMode`
- `capabilities[].evidence.bundle`
- `capabilities[].evidence.debugBuild`
- `capabilities[].evidence.device`
- `capabilities[].evidence.release`
- `capabilities[].evidenceSource.bundle`
- `capabilities[].evidenceSource.debugBuild`
- `capabilities[].evidenceSource.device`
- `capabilities[].evidenceSource.release`
- `coverageProfile`
- `dependencies[].gapCategory`
- `nextActions[]`

判读方式：

- 任一 `evidence.* = false`，表示晋升到 verified 前仍缺证据
- `evidenceSource.device = manual-doc`，表示该证据来自人工验收记录，不应被表述成自动化设备验证
- `runtimeMode !== verified`，表示即使已有部分证据，也仍不属于正式承诺
- `coverageProfile=bare`，表示当前项目已落入 bare workflow 主线规划，但不等于当前 matrix 已正式支持 bare
- `gapCategory=third-party-native-gap`，表示问题不应再被模糊描述成普通 matrix drift，而是主线 blocker
- `nextActions[]` 的顺序即 toolkit 当前建议的处理顺序：版本矩阵问题 -> 项目形态问题 -> native blocker -> unknown JS/native 依赖 -> build gate

当前公开阻断 issue code 继续包括：

- `matrix.expo_sdk.unsupported`
- `dependency.required_missing`
- `dependency.version_mismatch`
- `dependency.specifier_mismatch`
- `dependency.not_allowed`
- `dependency.router_peer_missing`
- `config.router_plugin.missing`
- `config.scheme.missing`
- `config.bundle_script.mismatch`
- `config.native_identifier.missing`
- `metadata.template_version.mismatch`
- `metadata.matrix_id.mismatch`

## Managed Sidecar 行为

toolkit 受管的核心产物仍包括：

- `harmony/oh-package.json5`
- `harmony/entry/src/main/ets/RNOHPackagesFactory.ets`
- `harmony/entry/src/main/cpp/RNOHPackagesFactory.h`
- `harmony/entry/src/main/cpp/autolinking.cmake`
- `harmony/entry/src/main/module.json5`
- `.expo-harmony/shims/*`
- `.expo-harmony/toolkit-config.json`

当前约束：

- `entry/src/main/module.json5` 的 `requestPermissions` 由 toolkit 根据已启用能力自动补齐
- preview / experimental 能力的 Metro import path 通过 `.expo-harmony/shims/<package>` 接管
- `toolkit-config.json` 会记录 capability 的 `runtimeMode`、`evidence` 与 `evidenceSource`
- `toolkit-config.json` 也会记录当前项目的 `coverageProfile` 与有序 `nextActions`
- verified UI stack 依赖继续走现有 autolinking + `.har` 管理逻辑

## Release Tracks

从 `v1.8` 开始，发布节奏按双轨设计；`v1.11.3` 继续沿用同一规则：

<!-- GENERATED:support-matrix-release-tracks:start -->
- `latest`
  - 承接完整验收的 `verified` 能力与不放宽承诺的稳定工具链 patch
  - 只允许 verified sample / gate、稳定工具链 gate 与明确 acceptance 作为发布依据
- `next`
  - 承接 preview fast track
  - 必须至少通过 preview sample、bundle、debug build gate
  - 不得被描述为 verified 或 release-ready
<!-- GENERATED:support-matrix-release-tracks:end -->

## Capability Promotion Gate

能力从 `preview` 晋升到 `verified` 前，必须同时满足：

- 进入真实 runtime path，`runtimeMode` 不再是 `shim`
- 官方 sample 可运行
- `bundle` 成功
- debug `build-hap` 成功
- device-side 场景验收完成
- release signing / release HAP 验收完成
- 文档、矩阵、roadmap、acceptance 记录同 PR 更新

`v1.11.2` 记录的 simulator evidence 只覆盖当前本地 ccnubox_rn dirty checkout 的 signed HAP 构建、安装和启动；单 capability 的 release acceptance 仍必须按各自记录单独关闭。

`v1.8.x` repo-only closeout 不改变 capability evidence source：`device=yes[manual-doc]` 仍只代表既有人工基线，`release=no[none]` 仍表示没有单 capability release HAP runtime evidence。

## 当前仍未进入正式公开承诺

- bare Expo；当前只进入 intake / debug baseline
- `expo-secure-store`、`expo-asset`、`expo-device`、`expo-clipboard`、`expo-haptics` 已接入原生能力，但仍保持 preview，不代表全部 Expo API 或实机／release 已验证
- `@react-native-async-storage/async-storage`、`react-native-screens`、`react-native-safe-area-context` 当前仍只是 Wave A experimental onboarding
- `react-native-webview`、JPush runtime、`expo-media-library`、`lottie-react-native`、`@shopify/react-native-skia` 当前仍只是 Wave B experimental onboarding
- 多 Expo / RNOH 并行 verified 矩阵
- 任意第三方 native package 的即时正式承诺

说明：

- 上述项目并没有从 roadmap 消失；它们会逐步进入同一条主线 capability catalog
- 这份 support matrix 只记录当前已经公开验证到哪一步，而不是未来愿景本身
