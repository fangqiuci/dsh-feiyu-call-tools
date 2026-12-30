# dsh-feiyu-call-tools

The DSH-side plugin for the Feiyu QQ video-call bridge. It adds a “Feiyu call” entry and native control panel to the DeepSeek Harness sidebar, and gives agents twelve local MCP tools to inspect and control a running call bridge — including `call`, which lets Feiyu proactively phone her owner.

> This is a companion plugin. The call runtime (local ASR, DSH conversation, TTS, vision summaries, OBS avatar and virtual audio) is a separate Windows package. This repository contains the DSH native panel, MCP tools and their connection config.

## Install

1. **Prepare the call runtime** on a Windows desktop: download the latest `qq-bridge-call-test-*.zip` from the [Releases page](https://github.com/fangqiuci/dsh-feiyu-call-tools/releases/latest), extract it, run `setup.cmd` once, then `start-test.cmd` (or `call-bridge.cmd watch`). The local control API listens on `http://127.0.0.1:43110`.
2. **Install this plugin** from the DSH plugin market, or install this GitHub repository. DSH should then expose the `mcp__feiyucall__*` tools and a “Feiyu call” button at the foot of its sidebar, beside Settings.
3. Call `mcp__feiyucall__health` first. It reports whether the watcher and API are reachable and prints setup steps when they are not.
4. Auto-answer is on by default and only trusts the whitelist. On first use, add the caller's avatar in the Console (use “加最近来电头像”): callers not in the whitelist only ring and are not auto-answered.

The patch resolves the DSH Node runtime and its own path from `DSH_HOME` / `DSH_PROFILE_DIR`; no drive letter is hard-coded. If your DSH installation lives elsewhere, edit `command` / `cwd` / `FEIYU_CALL_API` in `cordis.patch.yml`.

You can also fetch the runtime with the included script (it downloads the latest release zip, verifies its SHA-256 and extracts to `%USERPROFILE%\qq-bridge-call-test`):

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-runtime.ps1
```

## Built-in DSH panel

After installing the plugin, click **Feiyu call** at the foot of the DSH sidebar to open the native panel — no need to remember `127.0.0.1:43110/console`.

- **Status**: idle / in call / speaking, auto-answer, whitelist count, current avatar, latest call summary, and 7-day first-audio latency (p50 / p95 / max).
- **Controls**: make Feiyu say something, hang up the current call, toggle auto-answer, next look, random look, and open the full Console.
- **Entry flow**: “Full Console” plays an **~18.4-second boot animation** (`/boot`: access-terminal line-art drawn stroke by stroke, holo matrix, wardrobe archive, welcome page; a 3D volumetric hologram figure throughout; skippable), then opens the **wardrobe** (`/pick`). Click **Console** at the top of the wardrobe for the control panel. The Console header’s “open wardrobe” link also goes through `/boot`.
- **Offline guide**: when the watcher is not running, the panel shows the startup steps and download link; **the “Full Console” button becomes “Runtime offline” and is disabled**, so it no longer opens a connection-failed page. It re-enables automatically once the watcher is back; Retry also works.
- The panel reads the local API at `http://127.0.0.1:43110`; the runtime must ship CORS, the `/boot` page and the dialing endpoint — i.e. r32 or newer from the v0.7.0 release. r31 lacks the new boot animation and proactive-call endpoint; r29 leaves the panel offline.
- The watcher still runs locally. The runtime ships `ensure-watcher.ps1` / `ensure-watcher.vbs` (start at logon, check every minute, restart a dead or stuck watcher — see the runtime README). Without the watchdog, run `start-test.cmd` manually.

## Calls and memory

- **Auto-answer**: an incoming call is detected, whitelisted callers are answered automatically, video is turned on, and the voice agent takes over the conversation and hologram avatar.
- **Proactive calls**: `mcp__feiyucall__call` lets Feiyu phone her owner by herself (video by default, voice optional). The runtime opens the owner's chat in QQ and presses the call button; once answered, video and the conversation start automatically. The contact's QQ display name is `call.outgoing.target` in the runtime `config.json`.
- **Call memory**: every finished call is written into Feiyu's memory (feiyu-brain) and saved as a per-call record with transcript and summary under `logs/calls/<callId>.json`. If summarizing fails, the transcript is used as a fallback; failed memory writes are retried on the next start.
- **Latency**: the panel's 7-day latency is `asr.final → first audio`. This runtime lowers ASR endpoint silence from 0.6s to 0.35s, starts a speculative model request when a partial transcript is stable, and cuts the first TTS chunk earlier. First-token latency is still dominated by the model service.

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
| `mcp__feiyucall__call` | Let Feiyu proactively call her owner (video default, voice optional): opens the owner's QQ chat and presses video/voice call; video and conversation start after the call is answered |

## Requirements and limits

- Windows + QQ NT video calls only. WeChat is not touched.
- The Feiyu QQ call bridge runtime must be running locally; default API is `http://127.0.0.1:43110`.
- The built-in DSH panel and the ~18.4-second boot animation need runtime r32 or newer (its loopback API allows CORS from the DSH page and serves `/boot`).
- `call` needs QQ to be logged in with its main window available and the target contact (`call.outgoing.target`, default “访秋辞” on this machine) reachable in QQ search. Only one call at a time.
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
