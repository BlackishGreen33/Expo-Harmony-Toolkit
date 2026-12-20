# 第一个鸿蒙应用

[最小样例](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/tree/main/examples/official-minimal-sample)用于确认开发机可以生成鸿蒙工程、打包 JavaScript 和构建 HAP。它使用一个 React Native 页面，不依赖 Expo Router、动画、SVG 或预览模块。

## 从源代码生成 JS 包

工作目录是 [Toolkit 仓库](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit)根目录。样例通过 `node ../../bin/expo-harmony.js` 调用本地 CLI，因此安装依赖后还需要编译 TypeScript。仓库使用 pnpm 10.32.1，Node.js 最低版本为 20。

```bash
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
cd examples/official-minimal-sample
pnpm run harmony:doctor:strict
pnpm run harmony:init
pnpm run harmony:bundle
```

| 步骤 | 成功标志 |
| --- | --- |
| `harmony:doctor:strict` | `Eligibility: eligible`，退出码 0 |
| `harmony:init` | 样例下出现 `harmony/`、`metro.harmony.config.js` 和 `.expo-harmony/manifest.json` |
| `harmony:bundle` | `Status: succeeded`，生成 `harmony/entry/src/main/resources/rawfile/bundle.harmony.js` |

若出现 `Cannot find module '../build/cli'`，原因是仓库根目录还没有编译出的 `build/cli.js`。在根目录执行 `pnpm build` 后即可重新运行样例脚本。

## 本地构建和运行

以下命令沿用样例目录。DevEco Studio、HarmonyOS SDK 和构建工具需要安装在本机。

```bash
pnpm run harmony:env
pnpm run harmony:build:debug
```

`.expo-harmony/build-report.json` 记录产物路径。具备[对应签名](./signing-and-release.md)后，开发者可以从 DevEco Studio 打开该样例的 `harmony/` 工程并在目标设备上运行。首页会显示 `Official Minimal Sample`、`EXPO_HARMONY_V2_SAMPLE:official-minimal` 和 `Core chain`。

[路由样例](./official-app-shell-sample.md)在这个基础上增加深链接。[UI 样例](./official-ui-stack-sample.md)还会加载两个原生组件适配包。
