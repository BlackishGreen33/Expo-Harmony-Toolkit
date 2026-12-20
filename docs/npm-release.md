# npm 发布说明

`expo-harmony-toolkit` 继续公开发布到 npm，但从现在开始明确区分两条发布轨：

- `latest`
  - 发布完整验收的 `verified` 能力，或不放宽公开承诺的稳定工具链 patch
  - 面向正式公开承诺与稳定工具链修复
- `next`
  - 承接 preview fast track
  - 面向更快的集成反馈，不等于 verified 或 release-ready

## 发布轨策略

固定策略：

- 包名：`expo-harmony-toolkit`
- 稳定轨 dist-tag：`latest`
- 快速轨 dist-tag：`next`
- provenance：GitHub 自动发布开启
- npm 发布：GitHub Actions 接收版本 tag push

推荐理解：

- `latest` 解决“可以公开承诺什么”，也承接不扩大承诺边界的稳定工具链 patch
- `next` 解决“怎样更快收敛 preview 能力”

## 发布前检查

v2 发布轨由 package semver 决定：v2 prerelease 版本发布到 `next`，稳定版本发布到 `latest`。sample lanes 是 packaging gate 分组，不是 npm release channels；精确远端发布状态只记录在各版本 acceptance 文件中。

统一执行：

```bash
pnpm release:check
```

`release:check` 先根据 package semver major 选择 gate：

- v1 保留既有单 sample 语义：`latest` 使用 `official-ui-stack-sample` 的 strict doctor，`next` 使用 `official-native-capabilities-sample` 的 preview doctor。
- v2 直接读取内部 manifest，以同一个 packed tarball 执行 5 lane groups / 7 physical projects。

固定覆盖：

- `pnpm build`
- `pnpm test`
- `pnpm compat:check` 与 `pnpm compat:check:native`：Expo 55 / 56 / 57 的 minimal 和 native-capability doctor / init / bundle；设置 `EXPO_HARMONY_COMPAT_BUILD_HAP=1` 时另执行真实 HAP 构建
- 单次实际 `npm pack` 与 tarball 文件清单检查
- tarball 文件清单检查，不允许包含 `examples/`、`fixtures/`、`tests/`
- 同一 tarball 的独立 consumer production dependency graph audit，要求 critical advisories 为 0
- v2 每个 project 都执行 JSON doctor 结果验证、`init --force`、两次 `sync-template --force`、marker-bearing bundle
- 第二次 sync 必须同时满足 `written=0` 与 `skipped=0`

consumer audit 只覆盖发布 tarball 的实际 consumer graph。workspace/examples audit 不属于 publish hard gate；它继续单独记录既有开发与 sample baseline，不能拿总数或未经审查的 allowlist 代替 consumer 的 `critical=0` 判定。

说明：

- hosted CI 可通过 `EXPO_HARMONY_RELEASE_SKIP_HAP=1` 跳过真实 DevEco HAP 构建，但不得跳过任一 portable project
- debug / release HAP 与 simulator 非实机证据由 capability acceptance、带工具链环境的 CI 或本地验收记录；已有 closeout 不替代 source 变更后的重验，也不替代真机验收
- `v1.11.0` 是未发布的 burn-down ledger checkpoint；`v1.11.1` 是第一个公开 `v1.11.x`，发布到 `latest` 只代表 sidecar drift 工具链行为收口，不代表 verified/capability 边界放宽
- `v1.11.2` 已完成非实机 closeout 与 ccnubox signed simulator app-shell gate，并已通过 tag/npm/GitHub Release 发布到 `latest`
- `v1.11.2` 的 ccnubox signed simulator install/start 记录不替代真机 device acceptance，也不把 preview capability 标为 release-ready
- `v1.11.3` 在 security commit 后作为不扩大 verified 边界的稳定工具链 patch 发布；`v1.11.4` 负责 publication-state reconciliation
- 精确远端发布状态只记录在各版本 acceptance 文件中，避免打包的长期发布说明腐化成过期的当前状态
- `v1.8.3` 只刷新 RNOH runtime / CLI 到 `0.82.29`，仍不宣称 RN `0.83.x` 已进入公开 Harmony 矩阵
- preview capability 若在报告里显示 `device=yes`，必须同时以 `evidenceSource.device=manual-doc` 对外说明其来源，不得表述成 CI 自动设备验证

## GitHub 自动发布

1. 在 Toolkit 仓库更新版本、双语 README 和对应的验收记录。运行 `pnpm release:check`，将通过检查的发行提交同步到 GitHub `main`。
2. 在该提交创建版本 tag 并推送到 GitHub。Tag 格式由包版本决定，例如包版本 `2.0.0` 对应 `v2.0.0`。push tag 必须精确等于 `v<package version>`，否则工作流会在发布前失败。
3. 查看 GitHub Actions 的 `release`。它根据 package semver 选择目标 dist-tag，运行 `release:check`，再用 npm Trusted Publishing 发布这次检查产出的同一份 tarball。Stable 对应 `latest`，prerelease 对应 `next`。
4. 从 npm 回读版本、dist-tag 和 provenance。沿用已存在的 tag 建立 GitHub Release，把工作流和包校验结果写入该版本的验收记录。

[GitHub 发布工作流](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/.github/workflows/release.yml)

`workflow_dispatch` 不要求 tag，可在候选提交运行同一套检查。推送 `main` 会触发常规 CI。npm 发布步骤只在匹配的 tag push 中运行。

配置要求：

- npm Trusted Publisher 绑定此仓库和 `release.yml`
- 工作流具备 `id-token: write` 并使用 GitHub-hosted runner
- 发布命令附带 `--provenance`

## tarball smoke 的安装注意事项

当前公开矩阵内的两套 Git adapter 依赖仍是：

- `@react-native-oh-tpl/react-native-reanimated`
- `@react-native-oh-tpl/react-native-svg`

为了避免 adapter prepare 阶段拉取私有上游资源，tarball smoke 固定使用：

```bash
pnpm install --ignore-scripts
pnpm add --ignore-scripts <tarball>
```

这不会影响 portable 发布验证；v2 gate 仍要求：

- JSON `doctor`
- `init` 与两次幂等 `sync-template`
- 包含唯一 sample marker 的 `bundle`

## 发布边界

- `latest` 不承接 preview capability 的公开承诺，但可以发布不扩大 verified 边界的稳定工具链 patch
- `next` 可以承接 preview fast track，但不得替代 capability promotion gate
- 任何声称 verified 的能力都必须具备：
  - `bundle`
  - debug `build-hap`
  - device acceptance
  - release acceptance
  - 文档与 acceptance 记录
