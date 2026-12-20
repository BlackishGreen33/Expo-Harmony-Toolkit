# Expo Harmony Toolkit 平台开发体验规格

**状态为设计提案，尚未实施。** 本规格以 npm `expo-harmony-toolkit@2.0.0` 和仓库 `e6574d3` 为基线。对应的[任务清单](./tickets.md)给出拆分顺序和验收条件。公开支持范围仍由[支持矩阵](../../docs/support-matrix.md)决定。

## 目标和交付边界

开发者应能在同一份 Expo 工程中开发鸿蒙、iOS 和 Android。近期交付入口是独立的 `expo-harmony` CLI，长期方向是复用 Expo 的工程生成、模块、调试和更新工作流。应用能继续选择独立 CLI，不必等待 Expo 上游接纳新平台。

第一批任务修复已发现的问题。第二批打通日常开发。后续任务涉及平台依赖、模块适配、交付和上游集成。任务编号与工作次序不代表已分配的版本或 GitHub PR。实现范围限于 Toolkit 及其测试项目。华师匣子是消费项目和证据来源，修改应用、发布到 npm 或部署线上服务需要各自的交付任务。

## 可复核的现状

| 编号 | 已观察的行为 | 影响与边界 |
| --- | --- | --- |
| F1 | [模板同步](../../src/core/template.ts)先以默认参数调用 [JS 依赖处理](../../src/core/javascriptDependencies.ts)。[打包](../../src/core/build.ts)随后才启用还原。UI 样例的 Reanimated 3.6.0 在 `init`、`sync-template` 和默认 `bundle` 各自结束后仍有两个文件变化 | 共享安装可能影响其他平台。尚无证据表明匣子 iOS 或 Android 已因此回归 |
| F2 | [doctor](../../src/commands/doctor.ts) 对预览目标不合格的 Wave A 样例仍返回 0。`--strict --target-tier preview` 会按 `verified` 检查。原生功能样例的预览检查合格，随后 `init` 却又生成默认目标下的不合格报告 | 单靠退出码或最新报告可能作出错误判断。`--strict` 固定目标是已有测试约束 |
| F3 | [类型入口](../../src/index.ts)声明 `run`、`withExpoHarmony`，而[包根入口](../../app.plugin.js)只导出默认插件。安装正式包与 Expo peer 后，TypeScript 允许具名导入，CommonJS 得到 `undefined`，原生 ESM 导入报错 | 影响按类型声明使用的消费者。默认插件、CLI 和 `/metro` 需要分别保持可用 |
| F4 | [UI 样例](../../examples/official-ui-stack-sample/package.json)调用仓库的 CLI。旧指南跳过安装脚本后直接运行，因缺少 `build/cli` 失败。补跑 `pnpm build` 后通过。正式压缩包中的 README 仍保留 1.11.4 说明 | 本轮已修正文档并增加结构检查，尚需在 CI 从干净源码和真实候选包验证操作步骤 |
| F5 | [构建必需文件](../../src/core/template.ts)可以绕过一般同步的手改保护。[签名探测](../../src/core/signing.ts)检查是否存在非空配置，[构建](../../src/core/build.ts)按输出目录查找 HAP | 这是需要防守的设计边界。旧产物误报、异常中止泄露和手工改动丢失要有独立复现或防护测试，不能写成已发生的用户事故 |
| F6 | [Expo 插件](../../src/plugin.ts)把显式标识写入 `extra.expoHarmony`，而 [CLI 模板](../../src/core/template.ts)调用 [deriveHarmonyIdentifiers](../../src/core/project.ts) 时不传插件参数 | 自定义鸿蒙包名或模块名可能未写入工程，即使 `doctor` 合格。签名和设备安装前需要以实际产物为准 |

### 最小复现

工作环境为 Node.js 22、pnpm 10.32.1 和干净仓库副本。测试人员在独立安装目录固定锁文件，避免修改他人正在使用的依赖。`pnpm install --frozen-lockfile --ignore-scripts` 后的第一次运行可复核 F4。其余源码复现需要先在仓库根目录执行 `pnpm build`。正式包复现使用独立消费项目里的 `pnpm exec expo-harmony`。

| 场景 | 输入与检查 | 2.0.0 基线 |
| --- | --- | --- |
| F1 | UI 样例分别从原始依赖运行三个命令。每次前后比对 `node_modules/react-native-reanimated/` 下的 `src/createAnimatedComponent/createAnimatedComponent.tsx` 和 `lib/module/createAnimatedComponent/createAnimatedComponent.js` | 两处旧的 class component 限制被移除。现有还原测试传入 `skipTemplateSync: true`，[另一个测试](../../tests/build.test.ts)明确要求同步后保留修改 |
| F2 | `official-native-capabilities-sample` 的 `doctor --target-tier preview`、`doctor --strict`、`doctor --strict --target-tier preview`、`init` | 依次为 `preview/eligible/0`、`verified/ineligible/2`、`verified/ineligible/2`、`verified/ineligible/0` |
| F2 | `official-wave-a-sample` 的 `doctor --target-tier preview --json` | `preview/ineligible/0` |
| F3 | 安装 Expo 和 Toolkit 压缩包。消费项目通过 `import { run, withExpoHarmony } from 'expo-harmony-toolkit'` 读取函数，分别使用 `.cts` 和原生 ESM 运行 | Node.js 22 下 `.cts` 编译后读到两个 `undefined` 值。ESM 报 `Named export 'run' not found` |
| F4 | 全新副本跳过生命周期脚本后，在 UI 样例目录调用 `pnpm run harmony:doctor:strict` | 编译 CLI 前报 `Cannot find module '../build/cli'`，编译后返回 0 |
| F6 | 独立最小样例向插件传入 `bundleName=com.example.demo` 和 `entryModuleName=feature`，保留返回的 `extra` 后运行安装包的 `init` | 插件返回自定义值，生成配置和两个原生清单使用 `com.blackishgreen.expoharmonysample` 与 `entry`，诊断仍为 `eligible` |

## 近期必须保持的行为

### 1. 依赖隔离和生成文件

鸿蒙适配只影响鸿蒙构建。本规格优先采用鸿蒙专用的解析规则或放在独立临时目录的变换副本。只在 `finally` 恢复原文件无法覆盖进程被终止和并发读取，不能作为共享安装隔离的唯一保证。

- 模板同步不写共用 JS 源文件。构建前后和构建过程中，其他平台读到相同字节。检查覆盖 npm 别名、pnpm 链接的真实路径、同一依赖被两个应用共享的情形，以及 Expo Router、Gesture Handler 和 RNOH 现有兼容处理。
- 生成文件区分工具拥有的产物与用户可维护的工程配置。同步前可以预览差异。构建必需文件发生冲突时，工具指出具体路径、差异和恢复办法。覆盖用户修改必须是明确选择。
- 现有脚本、自定义 Metro 配置、`ios/`、`android/`、业务源码和未声明由工具管理的文件保持不变。依赖更新只有在开发者选择应用变更后才能写入清单与锁文件。重复应用同一配置不会产生额外改动。

### 2. 诊断与 CLI 兼容

保留 `doctor` 默认诊断行为和 `doctor --strict` 的 `verified` 检查。建议增加独立的 `--fail-on-ineligible` 选项，与 `--target-tier` 组合。该选项及本规格中新增的接口均为提案。未实现前，CI 继续使用[当前指南](../../docs/cli-build.md)中的 JSON 判断。

| 拟定调用规则 | 预期行为 |
| --- | --- |
| 无失败选项 | 诊断完成返回 0。项目是否合格由报告说明 |
| `--strict` | 沿用原有目标及 0 或 2 的退出码 |
| `--strict` 与非正式目标同时出现 | 为旧调用保留 `verified` 判定，标准错误明确提示目标已被覆盖，JSON 标准输出仍能直接解析 |
| 指定有效目标并开启按结果失败 | 报告按指定目标计算，合格为 0，不合格为 2 |
| 无效目标、读取失败、参数错误 | 命令失败且有明确原因。错误不能伪装成一份成功诊断 |

`init`、`sync-template`、`bundle` 和 `build-hap` 在显式选择目标时传递同一设置，工程快照记录本次目标。新进程不继承上次诊断的临时选项。未指定时保持原来的正式标准。`env --strict` 的退出码 3 仍专用于环境阻塞项。已有 `--output`、脚本名、报告字段和 JSON 输出保持兼容。

### 3. 包入口和构建结果

默认 Expo 配置插件继续可调用，CLI 的 bin 入口和 `expo-harmony-toolkit/metro` 保持可用。模块消费者能得到类型声明中每个公开的运行时值。检查对象是实际安装后的 npm 包，直接从源码导入无法覆盖入口映射。

插件、CLI 和签名检查应使用一致的标识来源。未自定义的项目保留已有推导逻辑。已有工程中配置与实际标识冲突时，工具在写入、签名或安装前列出差异并停止，不能静默切换现有应用的身份。尚不支持的自定义模块名需要在生成前明确拒绝。

构建结果只包含本次构建的产物及其模式和签名状态。配置存在、签名验证、设备安装和正式分发分别记录。未提供材料时本地 Debug 仍可生成未签名 HAP。任何报告、日志和长期保存的配置都不得包含密码。正式版可以直接从本地压缩包验收，不要求发布 `next`。

## 后续开发体验

### 4. 真机开发

一次开发会话由项目、应用标识、目标设备和 Metro 实例确定。首次运行依次完成检查、选择目标、准备签名开发包、安装、启动和连接 Metro。多设备时需要显式选择，设备断开后不能自动切到另一台。已有相同应用且签名不符时，工具应保留原应用与数据。

模板已经有 [Metro 提供器和内置包](../../templates/harmony/entry/src/main/ets/pages/Index.ets)。工具应显示当前实际来源，能区分开发服务器连接成功与内置包启动。纯 JS 修改不增加原生构建或安装次数。原生依赖、权限或模板变更需要明确的重建理由。开发会话只清理自己启动的服务和端口映射，不能终止其他平台使用的 Metro。

### 5. 工程生成与模块扩展

目标是从 Expo 配置、平台依赖和显式自定义规则生成可审查的变更。预览结果包括原始版本、拟用别名、适配包、原生注册、Babel 配置、权限及不支持项。发生冲突时不自动降低其他平台版本。bare 工程有单独的保留检查。

第三方适配包需要描述适用版本、JS 解析、原生注册、权限、生命周期和支持接口。可独立安装、升级和移除的外部样例是扩展能力的验收依据。注册成功、缺失 API 有可理解的错误、原生交互符合预期各自验证。替代页面不能替代原组件的设备结果。

### 6. 签名交付与更新

开发阶段的 Fast Refresh、安装新版 HAP、应用运行时下载更新是三种不同操作。后续工作先查明目标系统和分发渠道允许的更新范围，验证运行时加载与回退能力。缺少依据时，技术验证保持在隔离的内部环境，公开版本仍走获准的应用分发路径。

更新方案需约束应用标识、平台、运行时版本、原生模块集合、频道和资源完整性。只允许受信任、签名有效、与当前原生运行时相容的更新进入候选目录。下载完成并校验后才能切换。首次启动健康检查通过才记录成功。启动失败、断电或离线时能回到上一份可用版本或内置包。回退前需验证本地数据仍兼容。服务器停止投放、切换频道、客户端回退和回滚原生版本分别演练。

[Expo 运行时版本](https://docs.expo.dev/eas-update/runtime-versions/)、[更新签名](https://docs.expo.dev/eas-update/code-signing/)和[错误恢复](https://docs.expo.dev/eas-update/error-recovery/)提供设计参照。HarmonyOS 可用性、渠道规则和服务器互通均需另行验证。

### 7. 深入 Expo 集成

以独立 CLI 的可用流程为对照，分别验证 [Prebuild 与工程生成](https://docs.expo.dev/workflow/continuous-native-generation/)、[配置插件](https://docs.expo.dev/config-plugins/introduction/)、[Expo Modules](https://docs.expo.dev/modules/overview/)和[开发客户端](https://docs.expo.dev/develop/development-builds/introduction/)的公开扩展点。每项结论都需要标明 Expo 版本、可运行的消费项目、公开 API 限制、仍需的上游改动和退回独立 CLI 的成本。未验证的 Expo 命令不能进入快速开始。

## 验收与交接

每个任务在独立干净副本中保留修改前后相同的输入、命令和依赖锁文件。测试失败先区分工具缺陷、缺少环境和缺少服务。无法获取设备、签名或业务服务时记录具体阻塞项，其他独立检查仍可继续。

| 范围 | 必需证据 |
| --- | --- |
| 默认 CLI 和 npm | 真实消费项目、命令、退出码、报告和包摘要。包含有效、无效和边界输入 |
| 共享依赖 | 文件快照、构建中并发读取、成功与异常退出后的差异，原平台独立构建与核心交互回归 |
| 设备 | 系统和工具版本、机型、构建模式、签名类型、操作记录、实际画面或回调、失败与恢复结果 |
| 性能 | 同一项目、工具链、设备及缓存条件下先测基线再测候选。记录原生构建次数、重装次数、耗时和样本数。各票给出可直接判失败的计数条件 |
| 发布 | 已检查压缩包或 HAP 的 SHA-256、授权环境、对应的 CI 和恢复记录。设备、模拟器、测试服务、生产服务分列 |

涉及交互变化的任务在合入前附可复查的操作记录。任一项未验时保持该项未完成。运行时工作从[任务清单](./tickets.md)开始，历史的版本承诺保持不变。
