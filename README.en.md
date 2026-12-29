# dsh-feiyu-call-tools

The DSH-side plugin for the Feiyu QQ video-call bridge. It adds a “Feiyu call” entry and native control panel to the DeepSeek Harness sidebar, and gives agents eleven local MCP tools to inspect and control a running call bridge.

> This is a companion plugin. The call runtime (local ASR, DSH conversation, TTS, vision summaries, OBS avatar and virtual audio) is a separate Windows package. This repository contains the DSH native panel, MCP tools and their connection config.

## Install

1. **Prepare the call runtime** on a Windows desktop: download the latest `qq-bridge-call-test-*.zip` from the [Releases page](https://github.com/fangqiuci/dsh-feiyu-call-tools/releases/latest), extract it, run `setup.cmd` once, then `start-test.cmd` (or `call-bridge.cmd watch`). The local control API listens on `http://127.0.0.1:43110`.
2. **Install this plugin** from the DSH plugin market, or install this GitHub repository. DSH should then expose the `mcp__feiyucall__*` tools and a “Feiyu call” button at the foot of its sidebar, beside Settings.
3. Call `mcp__feiyucall__health` first. It reports whether the watcher and API are reachable and prints setup steps when they are not.
4. On first use, add the caller's avatar to the whitelist in the Console: the public runtime defaults to `requireWhitelist=true`, so unknown callers only ring instead of auto-answering.

The patch resolves the DSH Node runtime and its own path from `DSH_HOME` / `DSH_PROFILE_DIR`; no drive letter is hard-coded. If your DSH installation lives elsewhere, edit `command` / `cwd` / `FEIYU_CALL_API` in `cordis.patch.yml`.

You can also fetch the runtime with the included script (it downloads the latest release zip, verifies its SHA-256 and extracts to `%USERPROFILE%\qq-bridge-call-test`):

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-runtime.ps1
```

## Built-in DSH panel

After installing the plugin, click **Feiyu call** at the foot of the DSH sidebar to open the native panel — no need to remember `127.0.0.1:43110/console`.

- **Status**: idle / in call / speaking, auto-answer, whitelist count, current avatar, latest call summary, and 7-day first-audio latency (p50 / p95 / max).
- **Controls**: make Feiyu say something, hang up the current call, toggle auto-answer, next look, random look, and open the full Console.
- **Entry flow**: “Full Console” now plays a **15-second boot animation** (`/boot`: deep-sea palette, ice-blue/gold HUD rings and call-core startup logs; skippable) and then opens the **wardrobe** (`/pick`). Click **Console** at the wardrobe’s top right for the control panel. The Console header’s “open wardrobe” link also goes through `/boot`.
- **Offline guide**: when the watcher is not running, the panel shows the startup steps and download link; press Retry after starting it.
- The panel reads the local API at `http://127.0.0.1:43110`; the runtime must ship CORS and the `/boot` page, i.e. r31 or newer from the v0.6.0 release. r30 lacks `/boot`; r29 leaves the panel offline.
- The watcher still runs locally. If DSH restarts, a watcher started by it exits; run `start-test.cmd` again.

## Tools

| Tool | Purpose |
|---|---|
| `mcp__feiyucall__health` | Check the runtime API and print setup steps when unreachable |
| `mcp__feiyucall__status` | Call state, auto-answer, appearance, latest summary and recent events |
| `mcp__feiyucall__speak` | Make the fish speak in the active call (interrupts current TTS) |
| `mcp__feiyucall__hangup` | Hang up the active QQ call |
| `mcp__feiyucall__look` | Capture the call or shared screen as an image (`target: auto/call/screen`) |
| `mcp__feiyucall__look_screen` | Capture only the QQ "screen share" window |
| `mcp__feiyucall__random_appearance` | Pick a uniformly random look from all looks and switch |
| `mcp__feiyucall__reroll_appearance` | Switch to the next look in the current form |
| `mcp__feiyucall__set_avatar_form` | Switch between chibi and realistic avatar forms |
| `mcp__feiyucall__set_avatar_look` | Switch to an exact look id |
| `mcp__feiyucall__set_auto_answer` | Enable/disable persistent auto-answer (the whitelist still applies) |

## Requirements and limits

- Windows + QQ NT video calls only. WeChat is not touched.
- The Feiyu QQ call bridge runtime must be running locally; default API is `http://127.0.0.1:43110`.
- The built-in DSH panel and the 15-second boot animation need runtime r31 or newer (its loopback API allows CORS from the DSH page and serves `/boot`).
- `speak` / `hangup` / `look` need an active or ringing call window. `look_screen` needs a shared screen.
- The tools only call the loopback API; no data is sent to the internet.
- Auto-answer follows the caller-avatar whitelist. The public runtime defaults to whitelist enforcement on. The plugin does not bypass it.

## Files

- `cordis.patch.yml` — inserts one `@deepseek-ai/dsh-mcp-client` row and starts the local MCP server over stdio.
- `index.js`, `client.js` — the DSH native panel (sidebar entry + overlay), rendered with React and theme tokens in the browser.
- `mcp/server.mjs` — zero-dependency Node MCP server implementing the tools above.
- `locale/*.json`, `icon.svg` — plugin manager metadata.
- `scripts/install-runtime.ps1` — optional runtime downloader.

## License

MIT. Includes attribution to the qq-bridge / QSH contributors; see `LICENSE`.
