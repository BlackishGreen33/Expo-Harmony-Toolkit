# HAP 签名、安装与 Release 验证

`build-hap` 生成的是应用的 HAP。Toolkit 自己的 npm 包有[独立的发布流程](./npm-release.md)。一次应用验证需要分别记录构建模式、签名类型、运行设备和实际测过的功能。

| 目标 | 需要的条件 | 完成后可以确认 |
| --- | --- | --- |
| 本地 Debug 构建 | 已初始化工程、DevEco Studio、HarmonyOS SDK、Java、ohpm、Hvigor | 构建工具能生成 HAP。未配置签名时产物可能是 `entry-default-unsigned.hap` |
| 模拟器或真机运行 | 与应用标识和目标环境匹配的签名、证书和 profile | 指定设备可以安装、启动该产物 |
| Release 构建 | 可用的 `signingConfigs`、正确的产品映射和签名材料 | Hvigor 完成 Release 构建。还需核对实际签名、安装与功能 |
| 正式分发 | 项目自己的生产签名、权限资质和分发渠道验收 | 对应渠道的验收结果决定能否发布 |

## 本地签名文件

**签名目标取决于实际生成的工程。** 2.0.0 中，自定义 Expo 插件参数与生成的应用标识可能不同。签名前应以 `harmony/AppScope/app.json5` 中的 `app.bundleName` 和 `harmony/entry/src/main/module.json5` 中的 `module.name` 核对目标应用、产品及 profile。详见[标识差异](./cli-build.md#插件配置与实际应用标识)。

`pnpm exec expo-harmony init` 在应用根目录生成 `.expo-harmony/signing.local.example.json`。开发者可以从中创建本地配置。下列命令只在目标文件不存在时复制。

```bash
cp -n .expo-harmony/signing.local.example.json .expo-harmony/signing.local.json
```

本地 JSON 文件、证书和密钥需要排除在版本控制之外。应用仓库的忽略规则由应用维护者管理。`git check-ignore .expo-harmony/signing.local.json` 可以检查文件是否被忽略。配置内容来自项目自己的 DevEco Studio 或 AppGallery Connect 签名设置。

| 字段 | 对应材料或关系 |
| --- | --- |
| `signingConfigs[].name` 和 `products[].signingConfig` | 产品引用同名签名配置。`products[].name` 与工程已有产品匹配 |
| `material.storeFile`、`keyAlias` | 密钥库路径和所用密钥的别名 |
| `material.profile`、`certpath`、`signAlg` | 与应用标识和目标设备匹配的 profile、证书及签名算法 |
| `material.storePassword`、`keyPassword` | 仅保留在本地签名配置的凭据 |

模板同步会把非密码字段合并到 `harmony/build-profile.json5`。Hvigor 构建时，Toolkit 临时写入本地密码，并在清理阶段恢复原文件。进程被强制中止后，开发者需要在提交、分享日志或归档工程前检查该文件。该文件中的路径和应用标识也可能包含本地信息。

## 环境和构建

以下命令在应用根目录执行。使用仓库内样例时，`pnpm run harmony:env` 和 `pnpm run harmony:build:release` 分别调用仓库 CLI，适用于带有这些脚本的样例。

```bash
pnpm exec expo-harmony env --json
pnpm exec expo-harmony build-hap --mode release
```

`.expo-harmony/env-report.json` 中的 `signingConfigured` 只检查本地文件或已有 `build-profile.json5` 是否声明了非空签名配置。即使仍有模板占位值，报告也可能显示已配置。证书有效性、密码、profile 和实际签名需要由后续步骤核对。

`env.signing.missing` 对已生成的工程是提示，`env --strict` 仍可能返回 0。Release 构建缺少签名配置时会失败。`.expo-harmony/build-report.json` 中的 `steps` 显示失败步骤，`artifactPaths` 列出发现的文件。构建目录中可能存在多份 HAP，签名验证应针对本次构建的具体文件。

## 安装和启动

DevEco Studio 可以打开 `harmony/` 工程并运行选中的目标。使用命令行时，`hdc list targets` 显示可用设备。以下命令适用于**获准安装的测试设备和独立测试应用**。开发者在本地设置设备标识 `TARGET`、已签名 HAP 的路径 `SIGNED_HAP` 和对应的 `BUNDLE_NAME`。示例中的 `EntryAbility` 是模板的入口。

```bash
hdc -t "$TARGET" install "$SIGNED_HAP"
hdc -t "$TARGET" shell aa start -a EntryAbility -b "$BUNDLE_NAME"
```

目标设备已有同名应用时，需要先核对签名和应用数据保留策略。签名不一致时，换用独立测试标识可以避免影响已有安装。设备提示 `grant request permissions failed` 时，检查点包括 `module.json5` 声明的受限权限、profile 授权范围和运行时授权。剪贴板读取涉及 [`ohos.permission.READ_PASTEBOARD`](https://github.com/openharmony/docs/blob/master/en/application-dev/basic-services/pasteboard/get-pastedata-permission-guidelines.md)。

## 验收记录

每个结果需要标明提交、依赖版本、构建模式、HAP 的 SHA-256、签名种类、机型、系统版本、数据来源和操作结果。冷启动、断网重启、权限拒绝以及目标功能分别记录。测试数据、设备标识和签名材料在公开前需要脱敏。

[华师匣子 PR #278](https://github.com/Muxi-X/ccnubox_rn/pull/278) 使用 Release 构建和绑定设备的 Debug profile，配合本地测试服务验证真机流程。这份证据支持对应的应用行为，生产签名和正式校务服务仍需独立验收。
