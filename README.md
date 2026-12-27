# Keep History After /clear (Experimental Orca Plugin)

[English](README.md) · [简体中文](README.zh-CN.md)

> **WARNING: Experimental renderer patch**
>
> This plugin optionally modifies two compiled renderer JavaScript files inside your local Orca installation when you explicitly enable it or run its **Apply patch** command. It is **disabled by default** and never patches Orca silently on install.
>
> If you want this behavior permanently without patching renderer files, please consider opening an issue or pull request in Orca to request native support for keeping history visible above the `Context cleared` divider.

## Why it is opt-in

Modifying another application's bundled renderer files carries inherent risk (for example, breaking the UI after an internal refactor). Because of that:

- Both settings (`enabled` and `autoReapply`) default to **`false`**.
- Installing and activating the plugin performs **no writes** to Orca's files.
- Patching only runs after you turn on **Enable renderer patch (experimental)** or run **Keep History After /clear: Apply patch**.

## Safety measures

- **Version gate:** refuses to write if the detected Orca version is missing, unparseable, older than `1.4.300`, or outside major version `1.x`.
- **Exact pattern gate:** requires an exact single match for both target patterns (zero matches, multiple matches, or ambiguous files abort with no changes).
- **Syntax check before writing:** validates each transformed ESM bundle with `--check` before touching Orca's installation directory.
- **SHA-256 verified backups:** saves untouched originals outside Orca's install folder and verifies their SHA-256 checksum both after writing the backup and before restoring.
- **Atomic writes & rollback:** writes via temporary file + rename (`renameSync`), and rolls back the first file if writing the second fails.
- **Idempotent reapply:** running **Apply patch** when already patched is a safe no-op.

## Cross-platform paths

Orca's `resources` directory is resolved automatically via `process.resourcesPath`, relative to `process.execPath`, and standard OS install paths:

- **Windows:** `%LOCALAPPDATA%\Programs\orca\resources` (and `%ProgramFiles%\Orca\resources`)
- **macOS:** `/Applications/Orca.app/Contents/Resources` and `~/Applications/Orca.app/Contents/Resources`
- **Linux:** `/opt/Orca/resources`, `/opt/orca/resources`, `/usr/lib/orca/resources`, `/usr/share/orca/resources`, `~/.local/share/orca/resources`

Verified backups are stored per OS outside Orca's installation folder:

- **Windows:** `%APPDATA%\orca\plugins-data\clear-visible\backups\<version>\`
- **macOS:** `~/Library/Application Support/orca/plugins-data/clear-visible/backups/<version>/`
- **Linux:** `$XDG_CONFIG_HOME/orca/plugins-data/clear-visible/backups/<version>/` (fallback `~/.config/...`)

## What gets patched

Inside `app.asar.unpacked/out/renderer/assets/`:

1. `structured-agent-session-delivery-notices-*.js` — keeps rows from `floor = 0`, disables the 150 ms fade-out (`clearing = !1`), and avoids remounting (`clears = 0`).
2. `client-*.js` — preserves `hasOlder` across `contextClear` items so scrolling up still loads older pages.

Each change is prefixed with `/*orca-clear-visible:v1*/`.

## Commands & Settings

Commands:
- `Keep History After /clear: Apply patch`
- `Keep History After /clear: Revert to original`
- `Keep History After /clear: Check status`

Settings:
- `enabled` (`boolean`, default `false`) — enable to apply the patch; disable to automatically revert to original files.
- `autoReapply` (`boolean`, default `false`) — when `enabled` is also `true`, reapply on startup if an Orca update replaced the renderer files and the exact patterns still match.
- `language` (`string`, default `"auto"`) — display language for notifications, command responses, and warnings (`en`, `zh-CN`, `es`, `ja`, `ko`, `pt-BR`, `de`, `fr`, `ru`, or `"auto"` to detect your system locale).

After applying or reverting, reload Orca (`Ctrl+R` on Windows/Linux, `Cmd+R` on macOS).

## How to revert

You have three ways to restore the original files:

1. Turn off **Enable renderer patch (experimental)** in plugin settings (reverts automatically from the SHA-256 verified backup).
2. Run **Keep History After /clear: Revert to original** from the command palette.
3. Run from a terminal: `node patcher.mjs revert` (or reinstall/update Orca to replace the renderer files directly).

## CLI helper

```bash
node patcher.mjs status
node patcher.mjs apply
node patcher.mjs revert
```

## Validate

```bash
node --check main.mjs
node --check patcher.mjs
orca plugin validate .
```

## Resumen en español

Plugin **experimental y opcional** para Orca (`>= 1.4.300`) en Windows, macOS y Linux que mantiene visibles los mensajes anteriores al `/clear` por encima de la línea `Context cleared`.

- **Opt-in por defecto:** `enabled` y `autoReapply` vienen en `false`; al instalarlo **no modifica ningún archivo de Orca**.
- **Seguro:** comprueba la versión y que los patrones regex coincidan exactamente una sola vez, valida sintaxis ESM antes de escribir, guarda copia de seguridad verificada por **SHA-256** fuera de la instalación y escribe de forma atómica (`.tmp` + `renameSync`).
- **Reversible:** desactiva `enabled`, ejecuta **Revert to original** o usa `node patcher.mjs revert` (y recarga Orca). Si prefieres no depender de parches, conviene abrir un issue o PR en Orca pidiendo soporte nativo.

## License

MIT © 2026 gomez5757
