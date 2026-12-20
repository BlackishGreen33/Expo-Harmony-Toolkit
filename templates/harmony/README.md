# {{APP_NAME}} for HarmonyOS

Expo Harmony Toolkit generated this native project from `{{TEMPLATE_VERSION}}`. DevEco Studio opens this directory. The Expo app, its JavaScript dependencies and the CLI live one directory above it.

| Setting | Value |
| --- | --- |
| Expo slug | `{{APP_SLUG}}` |
| HarmonyOS bundle | `{{BUNDLE_NAME}}` |
| Entry module | `{{ENTRY_MODULE_NAME}}` |
| RNOH runtime | `{{RNOH_VERSION}}` |
| RNOH CLI | `{{RNOH_CLI_VERSION}}` |

## Local builds

These commands run in the **Expo app root** after dependency installation. The first two inspect the app and the local build tools. The last command bundles JavaScript, installs native dependencies and builds a debug HAP.

```bash
pnpm exec expo-harmony doctor
pnpm exec expo-harmony env
pnpm exec expo-harmony build-hap --mode debug
```

For a JavaScript-only check, `pnpm exec expo-harmony bundle` writes `entry/src/main/resources/rawfile/bundle.harmony.js` under this directory. The most recent build report lives in `.expo-harmony/build-report.json` at the app root. Its `artifactPaths` field lists the outputs.

## Local changes and signing

Template sync uses `.expo-harmony/manifest.json` to detect hand edits. A `sidecar.drift.requires-force` warning identifies a file that sync left alone. Builds refresh the generated package manifest, autolinking factories, CMake links and RNOH TypeScript shim even when those files have local edits. Custom code belongs outside those files.

On React 19, template sync can leave changes in older Reanimated files under `node_modules`. Separate dependency installations isolate parallel builds.

The signing example lives at `.expo-harmony/signing.local.example.json` in the app root. Local credentials belong in `.expo-harmony/signing.local.json` outside version control. The [signing guide](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/docs/signing-and-release.md) covers signed builds and installation. The [CLI guide](https://github.com/BlackishGreen33/Expo-Harmony-Toolkit/blob/main/docs/cli-build.md) covers upgrades and generated files.
