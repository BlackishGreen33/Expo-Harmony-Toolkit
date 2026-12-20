# Expo Harmony Toolkit 路线图

[简体中文](#中文) · [English](#english) · [支持矩阵](./support-matrix.md) · [版本记录](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/CHANGELOG.md)

## 中文

我们希望开发者在同一个 Expo 项目里开发鸿蒙、iOS 和 Android。第一次运行时，工具负责构建和安装。日常修改 JS 或 TS 时，设备上的应用能直接看到变化。只有影响原生工程的改动才需要重新构建。

**现阶段由独立的 `expo-harmony` CLI 交付。** 我们先在这条路径上解决开发、调试、适配和发布问题。长期希望通过 Expo CLI、Prebuild、Config Plugins、Expo Modules 和开发客户端接入同一套工作流。Toolkit 是社区项目，目前没有 Expo 官方鸿蒙目标或托管构建支持的承诺。

### 2.0.0 已交付的能力

- CLI 可以检查项目，生成或同步独立的 `harmony/` 工程，打包 JS，构建 Debug 和 Release HAP。签名材料、设备安装和运行验证由应用开发者负责。
- [框架版本表](./support-matrix.md#框架版本)中只有 `expo55-rnoh082-ui-stack` 完成正式验收。预览组合允许应用保留原有平台的 React 和 React Native 版本。
- [七个样例](./v2-sample-lanes.md)覆盖不同项目与模块。华师匣子使用 npm 正式包完成了[部分真机验证](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/acceptance/v2.0.0-acceptance.md)。应用自己的原生适配仍是这次运行的必要条件。

### 接下来要解决的问题

下表描述计划中的行为和验收方式。行号表示建议的先后顺序，未绑定版本或日期。

| 顺序 | 开发者今天遇到的问题 | 计划交付的能力 | 完成标准 |
| --- | --- | --- | --- |
| 1 | 共用依赖可能被改写，检查结果和退出码容易混淆，包入口与类型不一致 | 隔离构建、明确诊断目标、校准 npm 导出 | 成功、失败和中断后共用文件不变。消费项目的类型与运行时一致，CI 可按指定级别阻止构建 |
| 2 | 构建之后还要手动安装、启动和连接 Metro | 一条命令选择设备、构建、安装和启动，支持日志、重连与 Fast Refresh | 真机首次启动成功。修改 JS 后无需重装就能看到变化，原生改动会明确提示重建 |
| 3 | 开发者要自己配对 React、组件、原生适配包和 Babel 插件 | 预览依赖变更、按平台配置版本、可重复生成工程 | 全新项目与已有项目均可重现。重复同步没有无关改动，自定义代码保留，iOS 与 Android 各自回归通过 |
| 4 | 新模块常需修改 Toolkit 核心，已有模块的 API 覆盖也不完整 | 可独立维护的适配包、自动链接和按 API 验收的兼容表 | 第三方能在核心仓库之外提供适配包。安装、升级、移除和权限变化都能复验 |
| 5 | 构建成功后仍缺少完整的交付与恢复流程 | 可追溯的签名构建、CI 交付、符合分发规则的更新、频道切换和回退 | 可从干净环境复现。设备拒绝无效更新，断网与启动失败可恢复。正式启用前有分发规则与发布验证记录 |
| 6 | 开发者仍需手工协调两套工具 | 对接 Expo 的开发、工程生成、模块和更新工作流 | 每项集成有可复现的消费项目、版本范围、上游依赖说明及可用的独立 CLI 路径 |

近期优先解决第 1 项，再用最小样例打通第 2 项。随后用路由和 UI 样例检查状态保留、原生组件与错误恢复，最后在有自定义配置的应用上验证升级成本。依赖管理与模块适配可以按真实应用的需求并行推进。

### 长期如何与 Expo 协作

[Expo 本地开发流程](https://docs.expo.dev/guides/local-app-development/)区分原生构建和日常 JS 开发，这是衡量第 2 项的基准。[持续原生工程生成](https://docs.expo.dev/workflow/continuous-native-generation/)和 [Expo Modules API](https://docs.expo.dev/modules/overview/)分别提供工程配置和模块接口的参照。

我们优先验证公开扩展点。若一项能力需要改动 Expo、RNOH 或设备工具链，维护者会单独记录上游限制和可用替代路径。开发时的 Fast Refresh 与交付给用户的热更新有不同的安全和发布要求，两者分别验收。

## English

Our goal is to let developers work on HarmonyOS, iOS and Android in one Expo project. The first run should build and install the native app. Everyday JS and TS edits should appear on the device without a new HAP. Changes that affect native code should trigger a clear rebuild prompt.

**The standalone `expo-harmony` CLI is our delivery path today.** Over time, we want to integrate with Expo CLI, Prebuild, config plugins, Expo Modules and development clients. This community project cannot promise official Expo platform support or hosted builds.

### What shipped in 2.0.0

The CLI inspects dependencies, generates and synchronizes a separate `harmony/` project, bundles JavaScript and builds debug or release HAPs. App developers still provide signing credentials, install the app and verify device behavior.

Only `expo55-rnoh082-ui-stack` has passed the full set of checks. Preview combinations allow existing apps to keep their React and React Native versions on other platforms. The [seven samples](./v2-sample-lanes.md) and [CCNU Box device results](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/acceptance/v2.0.0-acceptance.md) cover specific configurations. CCNU Box also needed app-specific native code.

### Planned work and acceptance criteria

These priorities describe intended outcomes. They have no assigned release dates or version numbers.

| Order | Current friction | Planned outcome | How we will verify it |
| --- | --- | --- | --- |
| 1 | Builds can edit dependencies, exit codes can hide blockers, and types can disagree with exports | Isolated builds, explicit diagnostic targets and consistent package entry points | Shared files survive success, failure and interruption unchanged. CI enforces a chosen tier. Types match runtime imports in a consuming app |
| 2 | Installation, launch and Metro setup are separate steps | A single device run workflow with logs, reconnection and Fast Refresh | A device launches the app. JS edits appear without a reinstall. Native changes prompt a rebuild |
| 3 | Apps manually pair React, components, adapters and Babel plugins | Previewable dependency changes and repeatable native project generation | New and existing projects reproduce the build. Repeated syncs preserve custom code. iOS and Android pass their own regression checks |
| 4 | Adapters often require Toolkit changes and API coverage varies | Independently maintained adapters, autolinking and API-level compatibility records | A package outside this repository can add, upgrade and remove an adapter with predictable permission changes |
| 5 | A successful HAP build leaves delivery and recovery to the app | Traceable signed builds, CI delivery, updates, channels and rollback where distribution rules permit | Clean builds reproduce. Devices reject invalid updates and recover offline or after a failed launch. Production rollout requires distribution review and release evidence |
| 6 | Developers coordinate separate tools | Integration with Expo development, project generation, modules and updates | Each integration has a reproducible consumer app, supported versions, upstream requirements and a working standalone CLI path |

We plan to address isolation and CLI contracts first, then exercise the device workflow with the minimal sample. Routing and UI samples will test state preservation, native components and error recovery. An app with custom configuration will test migration costs.

### Working with Expo

We use [Expo’s local development workflow](https://docs.expo.dev/guides/local-app-development/) as the reference for deciding when to rebuild. [Continuous Native Generation](https://docs.expo.dev/workflow/continuous-native-generation/) and the [Expo Modules API](https://docs.expo.dev/modules/overview/) guide the design of project generation and module integration.

We will evaluate public extension points first and document any dependency on upstream changes. Fast Refresh during development and updates delivered to users require separate tests and release decisions.
