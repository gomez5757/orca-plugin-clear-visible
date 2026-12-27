[English](README.md) · 简体中文

# 执行 /clear 后保留历史消息（实验性 Orca 插件）

> **警告：实验性渲染层补丁**
>
> 仅当你主动开启设置或运行**应用补丁（Apply patch）**命令时，本插件才会修改本地 Orca 安装目录中的两个已编译渲染器 JS 文件。它**默认关闭**，安装或激活时绝不会静默修改任何 Orca 文件。
>
> 如果你希望在不改动渲染层文件的情况下长期拥有此功能，建议向 Orca 提交 Issue 或 PR，请求官方原生支持在 `Context cleared` 分隔线上方保留历史消息。

## 为何采用手动开启（opt-in）

修改其他应用打包后的渲染器文件存在固有风险（例如应用内部重构后可能导致界面异常）。因此：

- `enabled` 和 `autoReapply` 两个设置默认均为 **`false`**。
- 安装和激活插件不会对 Orca 文件执行任何写入操作。
- 只有在你开启 **Enable renderer patch (experimental)** 或执行 **Keep History After /clear: Apply patch** 后才会应用补丁。

## 安全机制

- **版本校验：** 若检测不到 Orca 版本、版本无法解析、低于 `1.4.300` 或不在 `1.x` 主版本范围内，拒绝写入。
- **精确匹配校验：** 两个目标代码模式必须各出现且仅出现一次；零匹配、多处匹配或文件不明确时会中止且不做任何改动。
- **写入前语法检查：** 在改动 Orca 安装目录前，使用 `--check` 对转换后的 ESM 文件做语法验证。
- **SHA-256 校验备份：** 在 Orca 安装目录外保存原始文件备份，并在写入备份后与恢复前校验 SHA-256 哈希。
- **原子写入与回滚：** 通过临时文件加 `renameSync` 原子替换；若第二个文件写入失败，自动回滚第一个文件。
- **幂等重放：** 已打补丁时再次运行 **Apply patch** 会安全跳过，不做重复修改。

## 跨平台路径

插件会通过 `process.resourcesPath`、`process.execPath` 相对路径及各系统标准安装路径自动定位 Orca 的 `resources` 目录：

- **Windows：** `%LOCALAPPDATA%\Programs\orca\resources`（以及 `%ProgramFiles%\Orca\resources`）
- **macOS：** `/Applications/Orca.app/Contents/Resources` 与 `~/Applications/Orca.app/Contents/Resources`
- **Linux：** `/opt/Orca/resources`、`/opt/orca/resources`、`/usr/lib/orca/resources`、`/usr/share/orca/resources`、`~/.local/share/orca/resources`

经过校验的备份文件按系统存放在 Orca 安装目录之外：

- **Windows：** `%APPDATA%\orca\plugins-data\clear-visible\backups\<version>\`
- **macOS：** `~/Library/Application Support/orca/plugins-data/clear-visible/backups/<version>/`
- **Linux：** `$XDG_CONFIG_HOME/orca/plugins-data/clear-visible/backups/<version>/`（回退到 `~/.config/...`）

## 修改内容

位于 `app.asar.unpacked/out/renderer/assets/` 目录内：

1. `structured-agent-session-delivery-notices-*.js` — 将显示起点保持在 `floor = 0`，关闭 150 毫秒淡出（`clearing = !1`），并避免重新挂载（`clears = 0`）。
2. `client-*.js` — 在 `contextClear` 条目上保留 `hasOlder`，使向上滚动仍能加载更早的历史消息。

每处修改都会添加 `/*orca-clear-visible:v1*/` 标记。

## 命令与设置

命令：
- `Keep History After /clear: Apply patch`（应用补丁）
- `Keep History After /clear: Revert to original`（恢复原文件）
- `Keep History After /clear: Check status`（检查状态）

设置：
- `enabled`（布尔值，默认 `false`）— 开启以应用补丁；关闭时自动恢复原始文件。
- `autoReapply`（布尔值，默认 `false`）— 当 `enabled` 同时为 `true` 时，若 Orca 更新覆盖了渲染器文件且目标模式仍精确匹配，则在启动时自动重新应用。
- `language`（字符串，默认 `"auto"`）— 通知、命令反馈与警告的显示语言。**支持 9 种语言**（`en`、`zh-CN`、`es`、`ja`、`ko`、`pt-BR`、`de`、`fr`、`ru`），设为 `"auto"` 时自动检测系统语言。

应用或恢复补丁后，请重新加载 Orca（Windows/Linux 按 `Ctrl+R`，macOS 按 `Cmd+R`）。

## 如何恢复

可通过以下三种方式恢复原始文件：

1. 在插件设置中关闭 **Enable renderer patch (experimental)**（将从 SHA-256 校验备份自动恢复）。
2. 在命令面板运行 **Keep History After /clear: Revert to original**。
3. 在终端执行 `node patcher.mjs revert`（或直接重新安装/更新 Orca 以覆盖渲染器文件）。

## 命令行辅助工具

```bash
node patcher.mjs status
node patcher.mjs apply
node patcher.mjs revert
```

## 验证

```bash
node --check main.mjs
node --check patcher.mjs
orca plugin validate .
```

## 许可证

MIT © 2026 gomez5757
