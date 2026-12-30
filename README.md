# dsh-feiyu-call-tools

大肥鱼 QQ 视频通话的 **DSH 侧插件**：在 DeepSeek Harness 左侧栏加入“大肥鱼通话”入口和原生控制面板，并给代理加上十二个本机 MCP 工具，用来查看并控制已经运行的 Feiyu QQ 通话桥（call-bridge）——其中 `call` 可以让大肥鱼主动给主人发起通话。

> 这是一个“伴侣插件”。语音通话本体（本地 ASR、DSH 对话、SAPI 语音、视觉摘要、OBS 形象、虚拟麦克风）是单独的 Windows 运行时；本仓库包含 DSH 原生面板、MCP 工具和连接配置。

## 安装

1. **准备通话运行时**（Windows 桌面机）  
   从 [最新 Release](https://github.com/fangqiuci/dsh-feiyu-call-tools/releases/latest) 下载最新的 `qq-bridge-call-test-*.zip`，解压后按包内 README 运行 `setup.cmd`，再执行 `start-test.cmd`（或 `call-bridge.cmd watch`）。  
   watcher 运行后，本机控制面 API 默认在 `http://127.0.0.1:43110`。
2. **安装本插件**：在 DSH 插件市场找到本插件安装，或让 DSH 安装本 GitHub 仓库。  
   安装后 DSH 会出现 `mcp__feiyucall__*` 工具，左侧栏底部（设置按钮旁）会出现“大肥鱼通话”按钮。若插件面板提示重载/重启，请照做。
3. 先调用 `mcp__feiyucall__health`：它只检查 watcher 是否可达、API 地址是否对，并给出缺的步骤；返回 `ok: true` 后再调用 `mcp__feiyucall__status`。
4. 运行时默认开启自动接听且只认白名单：首次使用请**先在 Console 加主叫头像白名单**（在 Console 的本机控制里加一次“加最近来电头像”即可）；不在白名单里的来电只响铃、不会自动接。

本插件的 `cordis.patch.yml` 使用 `$DSH_HOME`、`$DSH_PROFILE_DIR` 在加载时解析 DSH 自带的 Node 与插件文件，不写死盘符。如果你的 DSH 安装不在标准位置，或你想改变 API 地址，改 `cordis.patch.yml` 里的 `command` / `cwd` / `FEIYU_CALL_API` 即可。

嫌手动解压麻烦时，可在这个插件仓库里运行下面这条命令，它会自动取最新 Release 的运行时 zip、校验 SHA-256 并解压到 `%USERPROFILE%\qq-bridge-call-test`（仍需要你按提示运行 `setup.cmd`）：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-runtime.ps1
```

## DSH 内置面板

安装插件后，DSH 左侧栏底部会出现 **大肥鱼通话** 按钮。点开就是 DSH 原生面板，不用再手动记住 `127.0.0.1:43110/console`。

- **状态**：待机 / 通话中 / 正在说话、自动接听、白名单数量、当前形象、最近一次通话总结、近 7 天首音延迟（p50 / p95 / max）。
- **控制**：让大肥鱼说一句、挂断当前通话、开关自动接听、换下一个造型、随机一张、打开完整 Console。
- **进入流程**：点「完整 Console」会先播放 **约 18.4 秒开机动画**（`/boot`：访问终端线稿逐步描绘、全息矩阵、衣橱图鉴、欢迎页；3D 体积全息人物贯穿全程；可跳过），结束后自动进入 **形象衣橱**（`/pick`）；在衣橱顶部点 **Console** 进入通话控制台。Console 页头的「打开形象衣橱」也先经过 `/boot` 动画。
- **离线指引**：watcher 没启动时，面板直接显示启动步骤和下载链接；**「完整 Console」按钮会变为「运行时离线」并禁用，不再打开连接失败页**；watcher 恢复后自动变回可点。启动后也可点“重试”。
- 面板通过本机 `http://127.0.0.1:43110` API 取数据；运行时需要带跨源（CORS）、`/boot` 页与主动拨号接口支持，即 v0.7.0 Release 附带的 r32 或更新版本。旧 r31 没有新版开机动画与主动拨号接口，r29 连面板也会离线。
- watcher 仍需在本机运行。运行时附带 `ensure-watcher.ps1` / `ensure-watcher.vbs` 守护脚本：登录自启、每分钟体检，watcher 退出或卡死会自动拉起（详见运行时 README）；未配置守护时可手动运行 `start-test.cmd`。

## 通话与记忆

- **被动接听**：来电被检测到后，白名单里的主叫会自动接听；接通后自动开启视频，语音代理接管对话与全息形象。
- **主动拨号**：`mcp__feiyucall__call` 让大肥鱼自己给主人打 QQ 电话（默认视频通话，可选语音）。运行时会定位 QQ 里与主人的会话并按下通话按钮；对方接听后自动进入视频与对话。联系人在 QQ 里的显示名配置在运行时 `config.json` 的 `call.outgoing.target`。
- **通话记忆**：每通电话结束都会写入大肥鱼记忆（feiyu-brain），并在 `logs/calls/<callId>.json` 留下逐轮对话与摘要；总结失败时用最近对话兜底，写入失败的记录会在下次启动自动补写。
- **延迟**：面板里的“近 7 天延迟”统计 `asr.final → 首音`。本版运行时把 ASR 端点等待从 0.6s 降到 0.35s、在部分识别稳定时预先向模型发起请求（预取）、放宽首段 TTS 切分阈值；首字延迟仍主要取决于模型服务本身。

## 工具

| 工具 | 作用 |
|---|---|
| `mcp__feiyucall__health` | 检查运行时是否可达、API 地址是否对；连不上时给出安装/启动指引 |
| `mcp__feiyucall__status` | 查看状态：是否在通话、语音代理/自动接听、今日形象、最近总结和事件 |
| `mcp__feiyucall__speak` | 让通话中的大肥鱼说一段话，会打断当前 TTS |
| `mcp__feiyucall__hangup` | 挂断当前 QQ 通话 |
| `mcp__feiyucall__look` | 截取通话画面并返回图片；`target: auto` 默认优先共享屏幕，也可 `call` / `screen` |
| `mcp__feiyucall__look_screen` | 只截取对方的 QQ「屏幕共享」窗口；没有共享时报错 |
| `mcp__feiyucall__random_appearance` | 从全部造型里等概率随机选一张并立即切换 |
| `mcp__feiyucall__reroll_appearance` | 在当前 Q 版/真人形态里切换到下一个造型 |
| `mcp__feiyucall__set_avatar_form` | 在 Q 版（`chibi`）与真人（`realistic`）之间切换 |
| `mcp__feiyucall__set_avatar_look` | 切换到指定造型（造型 id 可从 `status` 的 `avatar.looks` 查） |
| `mcp__feiyucall__set_auto_answer` | 开启/关闭 watcher 的自动接听，选择持久化到 `state/auto-answer.json` |
| `mcp__feiyucall__call` | 让大肥鱼主动给主人打 QQ 电话（默认 `video`，可选 `voice`）：定位并打开与主人的 QQ 会话，按下视频通话/语音通话；接听后自动开视频与对话 |

## 要求与限制

- Windows + QQ NT 的 **QQ 视频通话**；仅支持 QQ，不触碰微信。
- 需要 Feiyu QQ call bridge 运行时在本机运行，默认本机 API `http://127.0.0.1:43110`。
- DSH 内置面板与约 18.4 秒开机动画需要 r32 或更新的运行时（本机 API 支持来自 DSH 页面的 loopback / `dsh-app://` 跨源请求，并提供 `/boot` 动画页）。
- `call` 需要 QQ 已登录、QQ 主窗口可打开；默认找 `call.outgoing.target` 指定的联系人（本机默认“访秋辞”）。同一时间只能有一通电话。
- `speak` / `hangup` / `look` 需要当前有响铃或通话窗口；`look_screen` 需要「屏幕共享」窗口。
- 自动接听仍受通话运行时的主叫头像白名单限制；本插件只是开关，不绕过白名单。
- 插件只访问本机 loopback API，不把数据发到外网。
- 语音通话运行时默认 `requireWhitelist=true`：不在白名单里的来电只响铃、不自动接；需要先在 Console 里添加主叫头像。

## 文件

- `cordis.patch.yml`：插入一个 `@deepseek-ai/dsh-mcp-client` 行，stdio 启动本地 MCP server。
- `index.js`、`client.js`：DSH 原生面板（侧栏入口 + 浮层），只在浏览器侧用主题 token 和 React。
- `mcp/server.mjs`：零依赖 Node MCP server，实现上面十二个工具。
- `locale/*.json`、`icon.svg`：插件管理器的显示信息。

## License

MIT。基于 qq-bridge / QSH 的 MCP 工具包（Copyright (c) 2026 Derpyu520 and qq-bridge / QSH contributors）；见 `LICENSE`。
