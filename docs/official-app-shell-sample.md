# 路由与深链接样例

[App Shell 样例](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/tree/main/examples/official-app-shell-sample)用同一个详情页检查三种导航入口。页面同时显示 Expo Constants 中的应用名、当前路径、收到的 URL 和生成的链接，便于区分导航状态与系统传入的 URL。

## 构建

以下命令从 Toolkit 仓库根目录开始，使用 Node.js 20 或更高版本和 pnpm 10.32.1。已编译 CLI 的工作区可以直接进入样例目录。

```bash
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
cd examples/official-app-shell-sample
pnpm run harmony:doctor:strict
pnpm run harmony:init
pnpm run harmony:bundle
```

`doctor` 应报告 `verified` 和 `eligible`。`init` 生成 `index.harmony.js`，Metro 从这个入口打包。具备 DevEco 环境后，样例目录下的 `pnpm run harmony:build:debug` 会生成 HAP。[签名指南](./signing-and-release.md)涵盖安装和 Release 构建。

## 导航行为

| 页面操作 | 应用应显示的结果 |
| --- | --- |
| 首页的 `Inspect app-shell state` | 应用名、当前路径及已收到的 URL。尚未收到链接时 URL 可以为空 |
| `Push /details with router` | `Details Route` 页的路径为 `/details`，返回后回到首页 |
| `Open details with Link component` | 声明式链接打开同一页 |
| `Open generated deep link` | 系统把链接交回应用，路由解析到 `/details` |

生成的入口模块把 `expo.scheme` 注册到 `viewData`。冷启动时，RNOH 将 `launchURI` 传入 worker，鸿蒙打包路径会等待初始 URL。测试冷启动时需要先结束应用进程，再由外部打开首页生成的链接。应用内跳转成功只能说明进程已运行时的行为。

## 定位链接问题

`doctor` 报告 `config.scheme.missing` 或 `config.router_plugin.missing` 时，检查点是 Expo 配置中的 `scheme` 和 `plugins`。`dependency.router_peer_missing` 对应 `expo-linking` 或 `expo-constants`。如果应用还要通过 `Linking.canOpenURL` 查询支付等外部协议，鸿蒙模块的 `querySchemes` 也需要声明对应协议。

这个样例不加载 SVG 和 Reanimated。涉及原生组件的路由问题可以继续对照 [UI 样例](./official-ui-stack-sample.md)。
