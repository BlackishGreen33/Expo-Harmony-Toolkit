# 七个官方样例分别验证什么

仓库把七个项目分为五组。前三个样例使用同一套正式支持的框架版本。其余样例展示预览模块、已有原生工程或实验依赖。分组只用于测试，与 npm 的发布标签无关。

| 分组 | 样例目录 | `targetTier` | `coverageProfile` | 验证内容 |
| --- | --- | --- | --- | --- |
| `managed-verified` | [`official-minimal-sample`](./official-minimal-sample.md) | `verified` | `managed-core` | 最小工程和 JS 打包 |
| `managed-verified` | [`official-app-shell-sample`](./official-app-shell-sample.md) | `verified` | `managed-core` | Expo Router、Linking、Constants |
| `managed-verified` | [`official-ui-stack-sample`](./official-ui-stack-sample.md) | `verified` | `managed-core` | SVG、Reanimated 和路由 |
| `preview-foundation` | [`official-native-capabilities-sample`](./official-native-capabilities-sample.md) | `preview` | `managed-native-heavy` | 九种 Expo 原生模块的部分 API |
| `bare` | [`official-bare-sample`](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/tree/main/examples/official-bare-sample) | `experimental` | `bare` | 现有 iOS、Android 目录旁生成鸿蒙工程 |
| `wave-a` | [`official-wave-a-sample`](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/tree/main/examples/official-wave-a-sample) | `experimental` | `third-party-native-heavy` | 手势、存储、安全区域和 Screens 替代路径 |
| `wave-b` | [`official-wave-b-sample`](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/tree/main/examples/official-wave-b-sample) | `experimental` | `third-party-native-heavy` | WebView、相册、Lottie 及通知、JPush、Skia 的受限路径 |

## 本地运行实验样例

正式组合与预览组合的样例指南包含各自的命令。以下命令从 Toolkit 仓库根目录构建 Wave A。替换 `cd` 后的目录即可运行 bare 或 Wave B。这三个项目的 `harmony:doctor` 脚本已指定 `experimental`。

```bash
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
cd examples/official-wave-a-sample
pnpm run harmony:doctor
pnpm run harmony:init
pnpm run harmony:bundle
```

这三个样例没有单独的 `harmony:build:debug` 脚本。DevEco 环境就绪时，可以在样例目录运行 `node ../../bin/expo-harmony.js build-hap --mode debug`。

## 观察范围

- **Bare** 样例保留已有平台目录。鸿蒙打包成功后，iOS 和 Android 的构建与运行仍需各自验证。
- **Wave A** 的 Gesture Handler 使用应用版本 3.0.2，鸿蒙适配包 2.14.17-rc.2 的内部导入使用 `react-native-gesture-handler-legacy` 指向的 2.14.1。实际手势回调、存储重启后的读取、安全区域变化可以分别检查。Screens 页面调用 `enableScreens(false)`，不覆盖原生导航栈。
- **Wave B** 的 WebView、相册和 Lottie 页面分别用于检查内容渲染、系统保存和动画播放。通知与 JPush 页面保留禁用推送或应用自行接入的路径。Skia 页面使用替代渲染或关闭画布。没有真实服务和设备结果时，推送送达和 Skia 绘制仍待验收。

## 发布时如何复验

[样例清单](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/scripts/v2-sample-lanes.js)给出了每个项目的目标级别、预期结果和唯一标记。[发布检查](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/scripts/release-gate.js)先在独立目录安装同一个 npm 压缩包，再逐个执行以下步骤。

1. 运行 `doctor --json`，核对 `targetTier`、`coverageProfile` 和 `eligibility`。上述七个样例在各自目标下都应为 `eligible`。
2. 在可丢弃的副本执行 `init --force` 和两次 `sync-template --force`。第二次同步应满足 `written=0` 和 `skipped=0`。
3. 运行 `bundle`，检查生成文件内的 `EXPO_HARMONY_V2_SAMPLE` 标记是否属于当前样例。
4. 启用本地 HAP 检查时，继续构建 Debug HAP。托管 CI 跳过这一步时只覆盖前三步。

[发布指南](./npm-release.md)解释包检查和应用验收的分工。[历史模拟器验收](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/acceptance/v2.0.0-non-device-closeout.md)记录了当时的签名变体、页面行为和失败边界。
