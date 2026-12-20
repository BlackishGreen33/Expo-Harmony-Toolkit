# 参与 Expo Harmony Toolkit

欢迎提交可复现的构建问题、缺失的 Expo API、设备测试结果和文档修正。[路线图](./docs/roadmap.md)区分独立 CLI 的近期工作与 Expo 集成的长期方向。[支持矩阵](./docs/support-matrix.md)记录已经通过的检查。

## 本地环境

仓库使用 pnpm 10.32.1。Node.js 最低版本为 20，发布工作流使用 22。以下命令从仓库根目录编译 CLI 并运行文档测试。

```bash
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
pnpm exec jest tests/docs.test.ts --runInBand
```

在独立安装依赖的副本中，[最小样例](./docs/official-minimal-sample.md)可以验证工程生成和 JS 打包。涉及原生工程时需要 DevEco Studio、HarmonyOS SDK、Java、ohpm 和 Hvigor。完整的 `pnpm test` 会为部分样例建立独立安装目录，缓存不完整时需要访问依赖仓库。

## 从哪里开始

| 维护内容 | 源码 | 对应验证 |
| --- | --- | --- |
| 命令、报告、退出码 | [CLI](./src/cli.ts)、[命令实现](./src/commands/)、[项目检查](./src/core/report.ts) | `tests/doctorCommand.test.ts`、`tests/doctor.test.ts`、`tests/env.test.ts` |
| 支持版本和模块分级 | [版本规则](./src/data/validatedMatrices.ts)、[能力定义](./src/data/capabilities.ts)、[组件配对](./src/data/uiStack.ts) | `tests/versionCompatibility.test.ts`、`tests/v2-sample-lanes.test.ts` |
| 工程生成、配置和 Metro | [模板同步](./src/core/template.ts)、[原生模板](./templates/harmony/)、[包解析](./src/metro.ts) | `tests/init.test.ts`、`tests/metro.test.ts`、`tests/plugin.test.ts` |
| 模块实现 | [注册表](./src/core/template/capabilityRegistry.ts)、[生成代码](./src/core/template/renderers/)、[自动链接](./src/core/autolinking.ts) | 对应模块的测试、[原生功能样例](./docs/official-native-capabilities-sample.md) |
| HAP 构建、签名与相容处理 | [构建入口](./src/core/build.ts)、[原生依赖](./src/core/build/)、[JS 依赖](./src/core/javascriptDependencies.ts) | `tests/build.test.ts`、`tests/javascriptDependencies.test.ts`、真实构建记录 |
| 发布前检查 | [压缩包](./scripts/pack.js)、[七个样例](./scripts/v2-sample-lanes.js)、[发布检查](./scripts/release-gate.js) | `tests/packaging.test.ts`、`tests/release-gate.test.ts`、[发布指南](./docs/npm-release.md) |

## 模块适配

一个可评审的适配变更需要说明具体包、版本和 API。维护者可以从最小复现核对该模块在 JS 层、RNOH 原生实现、权限和生命周期上的需求。

1. **接口与范围。** 变更说明列出已实现的调用、参数、返回值、错误、取消路径和不支持的接口。只通过打包的模块保留原有支持级别。
2. **注册和平台隔离。** 依赖规则、模块注册、Metro 解析和权限声明需要一致。没有启用该模块的项目不应新增权限或原生依赖。平台专用依赖需要与 iOS、Android 分开验证。
3. **测试。** 正常调用、权限拒绝、取消、重复调用和释放资源都应有相应的验证。涉及组件时还需要检查实际渲染和交互。样例只走替代实现时，记录应点明未覆盖的原生路径。
4. **证据。** JS 打包、Debug HAP、模拟器、真机和签名 Release 分开记录。模块晋级还要同步更新定义、文档和 [acceptance](./acceptance/) 中的记录。

## 文档修改

[中文 README](./README.md) 和[英文 README](./README.en.md) 共用命令和版本表。[路线图](./docs/roadmap.md)也有两种语言。当前用户指南放在 `docs/`，已完成的里程碑归入[版本记录](./CHANGELOG.md)。历史验收文件保留当时的结果。

`<!-- GENERATED:… -->` 标记内的文字来自[文档生成器](./src/docs/render.ts)和[数据源](./src/data/publicDocs.ts)。改动生成器后需要重新编译。以下命令可以检查内容是否稳定。

```bash
pnpm build
pnpm docs:sync
pnpm exec jest tests/docs.test.ts --runInBand
pnpm pack:check
```

连续两次 `docs:sync` 应产生相同内容。快速开始路径的验收使用没有 `build/` 的干净副本，避免旧 CLI 掩盖漏掉的编译步骤。包内的相对链接只引用同一压缩包中的文件。

## 问题报告和交接

[问题报告](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/issues)应包含最小复现、实际命令、工具版本、预期与实际行为、脱敏的诊断结果。证书、口令、设备序列号、登录数据和可识别个人的图片不适合公开。

当前平台工作的[实现规格](./specs/expo-platform/spec.md)和[任务清单](./specs/expo-platform/tickets.md)供后续开发使用。任务编号只用于仓库内交接。
