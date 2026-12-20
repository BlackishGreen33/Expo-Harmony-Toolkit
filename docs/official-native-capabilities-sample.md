# Expo 原生模块样例

[原生模块样例](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/tree/main/examples/official-native-capabilities-sample)提供九个功能页面和一页离线检查。文件、选图和定位有部分人工真机记录，其余功能的验证范围见[支持矩阵](./support-matrix.md#预览模块)。应用调用的 API、权限、失败处理都需要在目标设备上核对。

## 构建预览样例

以下命令从 Toolkit 仓库根目录开始，使用 Node.js 20 或更高版本和 pnpm 10.32.1。

```bash
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
cd examples/official-native-capabilities-sample
pnpm run harmony:doctor:preview
pnpm run harmony:init
pnpm run harmony:bundle
```

`harmony:doctor:preview` 的预期结果是 `Target tier: preview` 和 `Eligibility: eligible`。`harmony:doctor:strict` 预期返回 2。`init` 也会输出一份按 `verified` 检查的报告，因此这里出现 `ineligible` 时需要先核对目标级别。两个结果可以同时成立。

DevEco 环境就绪后，样例目录下的 `pnpm run harmony:build:debug` 会构建 HAP。真机和 Release 的配置见[签名与安装](./signing-and-release.md)。

## 页面和验收内容

表格列出每个页面可以检查的行为和还要验证的边界。最新的自动化与人工证据由[支持矩阵](./support-matrix.md)分别记录。

| 页面 | 已接入的行为 | 设备检查重点 |
| --- | --- | --- |
| `/file-system` | 沙箱目录、UTF-8 和 Base64 读写、追加与部分读取、MD5、下载、清理 | 回读内容与原文件一致。HTTP 失败、超出 25 MiB 上限或写入不完整时，原目标文件仍可读取 |
| `/image-picker` | 单选、多选、图片与视频、系统拍摄、结果恢复、裁剪与重新编码 | 系统选图器使用所选文件的授权。取消后不会再次弹出选择器。确认后检查缓存 URI、文件名、尺寸和实际像素 |
| `/location` | 前后台权限、单次定位、位置与方向订阅、地址转换 | 取消订阅和销毁实例后停止事件。方向来自传感器，精度、真北偏角与后台权限需要独立判断 |
| `/camera` | 相机和麦克风权限、Camera Kit 预览、拍照与录像控制 | 首帧、暂停恢复、前后台切换、照片解码、视频保存和资源释放分别检查 |
| `/secure-store` | Harmony Asset Store 的同步和异步读写、删除、`keychainService` 隔离 | 重启后回读，跨服务隔离。生物识别、密码保护和共享访问组等未实现选项会被拒绝 |
| `/asset` | `Asset.fromURI`、`Asset.loadAsync`、`useAssets`、内置资源、HTTP 和 data URI 缓存 | 缓存文件实际可读，下载失败时 `downloaded` 不能为真 |
| `/device` | 设备类型、型号、系统构建信息和内存信息 | 与目标设备信息核对，模拟器与真机各自记录 |
| `/clipboard` | 文字、HTML、URL、图片、变化事件与 `hasStringAsync` | 写入结果和权限受限的读取分别验收，拒绝授权时保留原生错误 |
| `/haptics` | `selectionAsync`、`impactAsync`、`notificationAsync` | 设备是否产生实际振动、触感是否有差异、不可用时是否返回错误 |

`/foundation-check` 可以离线检查 SecureStore、Asset、Device 和 Clipboard 的组合行为。剪贴板读取涉及 `ohos.permission.READ_PASTEBOARD`，受限权限的签名要求见[签名指南](./signing-and-release.md)。

## 相机和选图的证据边界

[相机验收记录](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/acceptance/v1.8.x-expo-camera-device.md)保存了预发布构建在 HarmonyOS 6.0.2 模拟器上的测试。Expo 55、56、57 样例都取得过可解码的 JPEG。SDK 57 在暂停和恢复后的第一次尝试中出现过一次 30 秒超时，后续重试成功。该记录没有覆盖完整录像、权限、重试和真机生命周期。

`CameraView` 已接入基本预览和拍摄控制，镜头枚举、尺寸枚举和条码扫描仍有缺口。系统选图、系统拍摄和内嵌相机是三条不同路径，某一条成功时仍需单独记录另外两条。

## 如何记录一次结果

一条可复核的结果包含样例与页面、应用及 Toolkit 版本、HAP 摘要、签名类型、设备或模拟器、系统版本、初始权限、操作、实际回调和最终产物。失败、取消和重试各自保留结果。涉及位置、图片、剪贴板和凭据时，公开记录只包含脱敏信息。

[历史验收目录](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/tree/main/acceptance)保留各版记录。[七个样例的构建检查](./v2-sample-lanes.md)说明 npm 发布前会自动覆盖哪些步骤。
