<div align="center">
  <h1>Expo Harmony Toolkit</h1>
  <p><strong>路线图 · Roadmap</strong></p>
  <p>🌐 &nbsp;<a href="#中文">简体中文</a> &nbsp;|&nbsp; <a href="#english">English</a></p>
</div>

## 中文

我们希望在同一个 Expo 项目里，开发鸿蒙应用能像开发 iOS 和 Android 应用一样顺手。目标是**用一条命令在真机上启动应用**。之后修改 JS 或 TS，保存就能在当前页面看到变化。

[已发布](#已发布) · [真机开发](#真机开发) · [兼容性与交付](#兼容性与交付) · [长期方向](#长期方向) · [参与验证](#参与验证)

### 已发布

**v2.0.0** 的独立 CLI `expo-harmony` 可以检查依赖、生成和同步 `harmony/` 工程、打包 JS，并构建 Debug 或 Release HAP。开发者仍需自行[签名、安装和启动应用](./signing-and-release.md)。

[支持矩阵](./support-matrix.md#框架版本)中只有 `expo55-rnoh082-ui-stack` 达到 `verified`。华师匣子在真机上跑通了课表、选图裁剪和离线校历，这些功能仍依赖应用自己的原生适配。[查看 v2.0.0 验收记录](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/acceptance/v2.0.0-acceptance.md)

### 真机开发

> [!IMPORTANT]
> **以下进展来自本地候选版。** 这些改动尚未合入 `main`，也未发布到 npm。版本和发布日期待定。

下一步是让真机上的应用从 Metro 加载 JS。候选版已经能识别设备并建立 USB 端口转发。由于缺少与应用标识和设备匹配的签名配置，本次运行在构建和安装前停止。

在 [UI Stack 样例](./official-ui-stack-sample.md)中，连续保存 10 次，开发机收到了 10 次 Metro 更新。修复语法错误后，更新也能恢复。真机开发和 **Fast Refresh** 还要通过以下检查。

- [ ] **用一条命令**构建、安装并启动[最小样例](./official-minimal-sample.md)，确认 JS 来自当前 Metro 会话。
- [ ] 修改页面文字后，真机显示新内容并**保留导航状态**，无需重装 HAP。重新连接 USB 后可以继续调试。
- [ ] 修改原生模块清单时，CLI **提示重建**并说明原因。

### 兼容性与交付

| 方向 | 候选版已在本地验证 | 接下来要验证 |
| --- | --- | --- |
| 跨平台构建 | 华师匣子在 iOS 和 Android 上导出的 Hermes 字节码各自与基线一致 | 解决自动链接问题，在两个平台上构建并运行应用 |
| 依赖与工程同步 | 可预览依赖变更。自动安装需手动启用，仅限独立 pnpm 项目 | 在有自定义 Metro 配置的项目中升级，检查深链接和权限请求 |
| 原生模块 | 外部 AsyncStorage 适配包通过安装、升级和移除测试 | 在真机和签名 Release 包中逐项验证 [19 个模块](./support-matrix.md#原生模块如何判读)的 API |
| 签名与交付 | 构建报告能核对新 HAP 的包名、模式和文件摘要 | 用同一份候选包在 CI 重建，验证签名、安装和版本回退 |

模块的支持级别保持不变，9 个处于预览阶段，10 个处于实验阶段。样例能生成 HAP，实际回调和权限行为仍要在设备上验证。

<details>
<summary>构建、样例和跨平台对照结果</summary>

- 为了**隔离依赖改动**，鸿蒙专用的 Metro 在打包时转换代码，原生构建使用临时工程。正常构建、打包失败、中断及重试期间，抽查的六个共享依赖文件内容和修改时间均未变化。
- **CLI** 可按目标级别返回诊断退出码，工程同步遇到手写改动会先报告冲突。在实际项目中，包入口和类型声明一致。
- **[七个官方样例](./v2-sample-lanes.md)** 都用同一份候选包完成了诊断、初始化、重复同步和 JS 打包。
- 七个官方样例和一个外部适配样例均通过了**未签名 Debug HAP** 校验。App Shell、bare、Wave A 和 Wave B 使用本轮最终候选包。最小样例、UI Stack 和原生功能样例使用前一份候选包。
- 最小样例的两次构建产生了相同的 HAP 文件列表，但**六个原生库的内容不同**，还不能逐字节复现构建。
- **[华师匣子](https://github.com/Muxi-X/ccnubox_rn/pull/278)** 的 iOS 和 Android 导出分别包含 3,108 和 3,185 个模块，数量与基线一致。旧版 Harmony CLI 引用了 Metro 私有路径，基线和候选版的原生自动链接都未通过。

</details>

### 长期方向

#### 与 Expo 集成

我们会继续通过独立 CLI 交付功能，逐步验证能否接入 [Expo 本地开发流程](https://docs.expo.dev/guides/local-app-development/)。在 Expo SDK 55 的对照项目中，启用配置插件前后，iOS 和 Android 的 [Prebuild](https://docs.expo.dev/workflow/continuous-native-generation/) 输出逐文件一致。自定义模板目前只验证了 `harmony/` 目录下标记文件的复制。

下一步要用模板生成可运行的工程，再验证开发客户端、[Expo Modules](https://docs.expo.dev/modules/overview/) 自动链接，以及通过 Expo CLI 运行和导出鸿蒙应用。社区维护的 Toolkit 无法承诺 Expo 官方支持或托管构建。

#### 热更新与回退

Fast Refresh 用于开发调试。面向已安装应用的热更新目前只做了离线测试，覆盖更新清单签名、目标匹配和资源完整性。

我们会先确认允许的内部分发范围，再用签名测试包验证真机能否加载兼容更新、拒绝无效更新，并在断网或启动失败后恢复。设备能安全回到上一个可用版本后，再演练频道切换、停止投放和回退。公开分发另行评估。

### 参与验证

最有帮助的是可复现的真机结果。请注明所用的[样例](./v2-sample-lanes.md)、Toolkit 和 Expo SDK 版本、设备系统版本、操作步骤及实际结果。提交前请移除签名材料和设备标识。

[贡献指南](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/CONTRIBUTING.md) · [提交问题](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/issues) · [版本记录](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/CHANGELOG.md)

---

## English

We want HarmonyOS development to feel as familiar as building for iOS and Android in the same Expo project. **One command should get the app running on a device. After that, saving a JS or TS file should update the screen you’re on.**

[Available today](#available-today) · [Device development](#device-development) · [Compatibility and delivery](#compatibility-and-delivery) · [Longer term](#longer-term) · [How to help](#how-to-help)

### Available today

The standalone `expo-harmony` CLI in **v2.0.0** checks dependencies, generates and syncs the `harmony/` project, bundles JS, and builds debug or release HAPs. Developers still [sign, install, and launch the app](./signing-and-release.md) themselves.

Only `expo55-rnoh082-ui-stack` is `verified` in the [support matrix](./support-matrix.md#框架版本). Device tests in CCNU Box covered the timetable, image cropping, and offline calendar. These flows still relied on app-specific native code. [See the v2.0.0 results](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/acceptance/v2.0.0-acceptance.md).

### Device development

> [!IMPORTANT]
> **The results below come from a local prototype.** It hasn’t landed on `main` or shipped to npm. We haven’t assigned a version or a release date.

Our next milestone is to load JS from Metro on a physical device. The prototype detected the device and set up USB port forwarding. No signing profile was available for that app ID and device, so the run stopped before building or installing the app.

In the [UI Stack sample](./official-ui-stack-sample.md), the development machine received a Metro update for each of ten consecutive saves. Updates resumed after a syntax error was fixed. Three device checks remain for **Fast Refresh** and the development workflow.

- [ ] Build, install, and launch the [minimal sample](./official-minimal-sample.md) with **one command**. Confirm the app loads JS from the active Metro session.
- [ ] Edit text on a screen. The app should show the change and **preserve navigation state** without a reinstall. Debugging should resume after reconnecting USB.
- [ ] Change the native module manifest. The CLI should **prompt for a rebuild** and explain why.

### Compatibility and delivery

| Area | Tested locally in the prototype | Next check |
| --- | --- | --- |
| Cross-platform builds | CCNU Box’s iOS and Android Hermes bundles each matched their baseline | Fix autolinking, then build and run both native apps |
| Dependencies and project sync | Dependency changes can be previewed. Automatic installation is opt-in for standalone pnpm projects | Upgrade an app with custom Metro settings and check deep links and permission prompts |
| Native modules | An external AsyncStorage adapter passed install, upgrade, and removal tests | Test the APIs of [all 19 modules](./support-matrix.md#原生模块如何判读) on devices and in signed release builds |
| Signing and delivery | Build reports check the HAP’s app ID, build mode, and digest | Rebuild with one candidate package in CI, then test signing, installation, and rollback |

Support levels haven’t changed. Nine modules are in preview and ten are experimental. We need device tests to confirm how callbacks and permission prompts behave.

<details>
<summary>Build checks, sample coverage, and platform comparisons</summary>

- **Dependency isolation** uses a HarmonyOS-specific Metro transform and a temporary native project. Six shared dependency files kept the same contents and modification times through successful builds, bundling errors, interruptions, and retries.
- **CLI and project sync** checks covered exit codes for each target tier, package entry points and type declarations, and conflict reporting before overwriting manual edits.
- **[All seven official samples](./v2-sample-lanes.md)** passed diagnostics, initialization, repeated syncs, and JS bundling with the same candidate package.
- **Unsigned debug HAPs** passed validation for seven official samples and one external adapter sample. App Shell, bare, Wave A, and Wave B used the final candidate package. The minimal, UI Stack, and native capabilities samples used the preceding package.
- Two builds of the minimal sample had identical file lists, but **six native libraries differed**. We can’t reproduce the HAP byte for byte yet.
- **[CCNU Box](https://github.com/Muxi-X/ccnubox_rn/pull/278)** exports contained 3,108 modules on iOS and 3,185 on Android, matching each baseline. Native autolinking failed on both the baseline and the prototype because an older Harmony CLI referenced a private Metro path.

</details>

### Longer term

#### Expo integration

We’ll keep shipping through the standalone CLI as we explore [Expo’s local development workflow](https://docs.expo.dev/guides/local-app-development/). In an Expo SDK 55 test project, enabling the config plugin left the iOS and Android [Prebuild](https://docs.expo.dev/workflow/continuous-native-generation/) output unchanged, file for file. The custom template test only confirmed that Prebuild copied a marker file into `harmony/`.

Next we’ll test whether a template can generate a runnable project, then explore development clients, [Expo Modules](https://docs.expo.dev/modules/overview/) autolinking, and running and exporting HarmonyOS apps through Expo CLI. As a community project, we can’t promise official Expo support or hosted builds.

#### Over-the-air updates and rollback

Fast Refresh is for development. For updates to installed apps, offline tests have covered manifest signatures, target matching, and asset integrity.

We’ll first confirm which internal distribution channels allow testing. We’ll then use a signed test app to check that a device loads compatible updates, rejects invalid ones, and recovers offline or after a failed launch. Once it can return to a working version, we’ll test channel switching, halting a rollout, and rollback. Public distribution needs a separate review.

### How to help

Reproducible device reports are especially useful. Include the [sample](./v2-sample-lanes.md), Toolkit and Expo SDK versions, OS version, steps, and observed behavior. Remove signing material and device identifiers before posting.

[Contributing](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/CONTRIBUTING.md) · [Report an issue](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/issues) · [Changelog](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/CHANGELOG.md)
