# 版本记录

本页按版本归纳仓库中可追溯的变化。每项链接保留当时的构建环境、验收范围和遗留问题。当前版本的使用方式见 [README](./README.md)，后续方向见[路线图](./docs/roadmap.md)。

## 2.0

- [2.0.0 正式版](./acceptance/v2.0.0-acceptance.md)支持检查 Expo SDK 55、56、57 项目。发布前使用同一 npm 压缩包检查七个样例，并验证从 1.11.4 升级的路径。华师匣子使用正式包完成了部分鸿蒙真机流程。
- [预发布版本的构建和模拟器验收](./acceptance/v2.0.0-non-device-closeout.md)分别列出原始 Release HAP、仅供模拟器使用的变体和逐页面检查结果。该记录对应预发布产物。
- [2.0.0 发布时的路线图](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/e6574d3bcb732a7087694ffa4c06c8bade038be0/docs/roadmap.md)保留旧里程碑、原定日期与当时的验收口径。

## 1.11

| 版本 | 变化 |
| --- | --- |
| [1.11.4](./acceptance/v1.11.4-acceptance.md) | 核对 1.11.3 发布状态，更新正式版记录 |
| [1.11.3](./acceptance/v1.11.3-acceptance.md) | 安全修复与 v2 准备工作，保留初始检查和最终发布记录 |
| [1.11.2](./acceptance/v1.11.2-acceptance.md) | 补充华师匣子签名 HAP 在模拟器上的安装与启动验证 |
| [1.11.1](./acceptance/v1.11.1-acceptance.md) | 首个公开的 1.11.x 版本，区分手改文件和构建必须刷新的生成文件 |
| [1.11.0 跟踪记录](./acceptance/v1.11.0-burn-down-ledger.md) | 汇总当时未解决的构建与设备问题，该编号没有发布 npm 包 |

## 1.8 至 1.10

- [1.10.0](./acceptance/v1.10.0-acceptance.md)为 `doctor` 增加项目分类、阻塞原因和处理建议。
- [1.9.0](./acceptance/v1.9.0-acceptance.md)开始覆盖 bare 工程、基础 Expo 模块和手势。[1.9.1](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/tree/v1.9.1)增加直接使用本地 HAR 的选项。[1.9.2](./acceptance/v1.9.2-acceptance.md)和 [1.9.3](./acceptance/v1.9.3-acceptance.md)分别扩展两组第三方原生依赖样例。
- [1.8.0](./acceptance/v1.8.0-acceptance.md)调整项目检查范围。[1.8.1](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/tree/v1.8.1)增加项目级诊断配置。[1.8.2](./acceptance/v1.8.2-acceptance.md)记录 Release HAP 的模拟器验证。[1.8.3](./acceptance/v1.8.3-acceptance.md)更新当时的 RNOH 版本。
- [1.8.x 模块跟踪表](./acceptance/v1.8.x-capability-board.md)和[阶段总结](./acceptance/v1.8.x-closeout.md)索引了当时的设备与签名验证。

## 1.5 至 1.7

[1.5.1](./acceptance/v1.5.1-acceptance.md)记录 UI 组件构建路径。[1.5.2](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/tree/v1.5.2)收紧 UI 支持范围并改进构建和发布检查。[1.6.0](./acceptance/v1.6.0-acceptance.md)加入文件和选图能力。[1.7.0](./acceptance/v1.7.0-acceptance.md)与 [1.7.1](./acceptance/v1.7.1-acceptance.md)扩展定位、相机和模拟器检查。[1.7.2](./acceptance/v1.7.2-acceptance.md)与 [1.7.3](./acceptance/v1.7.3-acceptance.md)继续完善预览 API、样例和诊断。

完整记录见 [acceptance](./acceptance/)，公开发布见 [GitHub Releases](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/releases)。
