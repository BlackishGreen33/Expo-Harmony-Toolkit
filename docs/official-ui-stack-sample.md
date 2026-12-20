# SVG、动画和路由样例

[UI 样例](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/tree/main/examples/official-ui-stack-sample)把 Expo Router、Linking、Constants、SVG 和 Reanimated 放在同一个页面上。它用于验证 `expo55-rnoh082-ui-stack` 组合。

## 构建

样例从 npm 安装 `@react-native-oh-tpl/react-native-reanimated` 和 `@react-native-oh-tpl/react-native-svg`，版本见[配对表](./support-matrix.md#组件配对)。样例中的 Reanimated 3.6.0 会在模板同步时被修改，因此建议使用单独安装依赖的仓库副本。

以下命令从仓库根目录开始，使用 Node.js 20 或更高版本和 pnpm 10.32.1。跳过安装脚本后，`pnpm build` 负责生成 `bin/expo-harmony.js` 所需的 `build/cli.js`。

```bash
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
cd examples/official-ui-stack-sample
pnpm run harmony:doctor:strict
pnpm run harmony:init
pnpm run harmony:bundle
```

`doctor` 应返回 0。`init` 生成原生工程，`bundle` 才会生成 `harmony/entry/src/main/resources/rawfile/bundle.harmony.js`。本机具备 DevEco 工具后，可以从同一样例目录构建 Debug HAP。

```bash
pnpm run harmony:env
pnpm run harmony:build:debug
```

## 设备检查

[签名并安装](./signing-and-release.md)后，首页应显示 `Official UI Stack Sample`、应用名和 SVG 圆环。按下 `Run reanimated spring`，圆点应在轨道上移动、旋转并回弹。`Open details route` 应打开 `/details`。返回首页后再次触发动画，页面应继续响应。

## 原生组件缺失时

| 现象 | 检查位置 |
| --- | --- |
| `doctor` 提示缺少依赖或声明不符 | 应用包和适配包是否配对，适配包是否使用准确的版本声明 |
| JS 打包成功，设备没有显示组件 | `harmony/oh-package.json5` 中的 HAR 引用、`RNOHPackagesFactory.ets`、`RNOHPackagesFactory.h` 和 `autolinking.cmake` 中的注册 |
| 动画异常，路由仍可用 | Reanimated 的 JS 源码、Babel worklet 插件和鸿蒙适配包是否匹配 |

[CLI 指南](./cli-build.md)说明了自动链接文件的覆盖规则和平台别名。相机、定位等功能由[原生模块样例](./official-native-capabilities-sample.md)另行验证。
