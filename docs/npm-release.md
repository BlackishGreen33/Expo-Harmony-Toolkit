# npm 包的检查和发布

本文面向 `expo-harmony-toolkit` 维护者。应用开发者构建签名 HAP 的流程见[签名指南](./signing-and-release.md)。

## 正式包与预发布包

[发布脚本](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/scripts/release-channel.js)读取 `package.json` 的版本。正式版本对应 npm 的 `latest`，含预发布标识的版本对应 `next`。正式版可以直接从本地候选包完成验证，无需先向 npm 发布预览包。

发布标签、应用支持级别和样例分组分别回答三个问题。标签决定用户默认安装的包，`verified`、`preview` 与 `experimental` 描述[功能的验收范围](./support-matrix.md)，[样例分组](./v2-sample-lanes.md)决定构建检查覆盖哪些项目。稳定版本中的工具链修复不会自动提升模块的支持级别。

## 候选提交

发布工作流使用 Node.js 22 和 pnpm 10.32.1。维护者在同一提交中更新 `package.json`、`src/core/constants.ts`、必要的锁文件、两种语言的 README、支持矩阵和版本记录。安装时跳过了生命周期脚本，以下顺序保证 `docs:sync` 使用刚编译的生成器。

```bash
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
pnpm docs:sync
pnpm exec jest tests/docs.test.ts --runInBand
pnpm pack:check
```

`docs:sync` 只更新带标记的段落。维护者需要另外检查手写的命令、升级说明和链接，并确认再次生成没有差异。`pack:check` 检查文件清单。完整的发布检查还会创建真实的 npm 压缩包。

**用户看到的 README 来自发布时的包。** [2.0.0 标签中的 README](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/v2.0.0/README.md)仍保留 1.11.4 的版本说明，[后续文档提交](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/commit/e6574d3bcb732a7087694ffa4c06c8bade038be0)只更新了仓库。再次发布前，维护者应当从候选压缩包读取 `package/README.md` 和 `package/README.en.md`，逐项对照版本、安装方式、生成表格和本地链接。包中没有 `acceptance/`、`examples/`、`fixtures/` 或 `tests/`，指向这些目录的公开链接使用 GitHub 地址。

## 发布前验证

有完整 DevEco 工具链的工作机可以执行以下检查。这条命令仅验证候选包。

```bash
pnpm release:check
```

| 检查 | 成功条件 |
| --- | --- |
| 编译与测试 | `pnpm build` 和 `pnpm test` 通过 |
| 版本组合 | `pnpm compat:check` 和 `pnpm compat:check:native` 验证 SDK 55、56、57 的最小项目和原生功能样例。`EXPO_HARMONY_COMPAT_BUILD_HAP=1` 为这两组检查增加 HAP 构建 |
| 包内容 | `npm pack` 创建单一压缩包。清单包含编译产物、模板和公开文档，排除样例、测试和内部计划 |
| 消费项目依赖 | 独立空项目安装该压缩包，`pnpm audit --prod --json` 的 `metadata.vulnerabilities.critical` 必须为 0。仓库开发依赖与样例的审计结果另行记录 |
| 七个样例 | 每个临时项目安装同一压缩包，执行指定级别的诊断、初始化、两次同步和 JS 打包。第二次同步没有写入或跳过的文件，每份 bundle 都含本项目标记 |
| 原生构建 | 默认对这七个项目分别构建 Debug HAP。应用签名、模拟器和真机运行另行验收 |

没有 DevEco 的托管 CI 使用 `EXPO_HARMONY_RELEASE_SKIP_HAP=1 pnpm release:check`，仍会运行全部七个项目的打包检查。`EXPO_HARMONY_RELEASE_ARTIFACT_DIR` 可指定单独的产物目录，以保留检查通过的压缩包。该目录需要与旧产物分开。

## GitHub 发布和回读

[发布工作流](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/.github/workflows/release.yml)使用 npm Trusted Publishing。发布身份绑定仓库及 `release.yml`，工作流使用 GitHub 托管运行器和 `id-token: write`。

1. **检查候选提交。** 普通分支上的 CI 和手动触发的 `workflow_dispatch` 不发布 npm 包。手动检查无需版本标签。
2. **发布正式版本。** 获得发布授权后，维护者在已验收的提交上创建并推送与 `v<package version>` 完全相符的标签。版本不匹配会中止工作流。只有匹配的标签推送会触发实际发布。
3. **确认产物。** 工作流从本轮临时目录取得唯一的 `.tgz`，按版本选择 dist-tag 并带 `--provenance` 发布。维护者核对实际工作流、标签对应的提交、npm 版本、dist-tag、完整性和来源证明。
4. **保存证据。** 维护者从 npm 下载正式包，与通过检查的压缩包比对 SHA-256，再基于原标签创建 GitHub Release。验收文件记录精确的远端状态、设备范围和未完成项。[2.0.0 验收记录](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/acceptance/v2.0.0-acceptance.md)保留了这次比对结果。

包内 README、版本或校验值不匹配时，维护者需要先定位候选提交、工作流和实际下载包之间的差异。已经发布的压缩包不会随 `main` 上的文档修订而改变。
