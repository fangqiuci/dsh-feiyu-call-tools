#!/usr/bin/env node
import fs from 'node:fs';
import readline from 'node:readline';

const API = process.env.FEIYU_CALL_API || 'http://127.0.0.1:43110';

const TOOLS = [
  {
    name: 'status',
    description:
      '查看大肥鱼 QQ 通话桥当前状态：这次是否在通话、语音代理/自动接听是否运行、今日形象、最近一次总结和近期事件。',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'speak',
    description:
      '让正在进行的 QQ 通话里的大肥鱼说一句话（会打断当前播放的 TTS）。仅在有通话时可用；建议 80 字以内。',
    inputSchema: {
      type: 'object',
      properties: { text: { type: 'string', description: '要朗读的口语文本' } },
      required: ['text'],
      additionalProperties: false,
    },
  },
  {
    name: 'hangup',
    description: '挂断当前 QQ 通话（调用通话窗口的退出通话按钮）。',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'look',
    description:
      '截取当前 QQ 通话画面并作为图片返回。对方正在共享屏幕时优先返回共享屏幕窗口；可用 target 指定 auto（默认，优先共享屏幕）/ call（通话窗口）/ screen（只取共享屏幕）。仅在有通话窗口或共享屏幕时可用。',
    inputSchema: {
      type: 'object',
      properties: {
        target: {
          type: 'string',
          enum: ['auto', 'call', 'screen'],
          description: 'auto=优先共享屏幕；call=只看通话窗口；screen=只看共享屏幕',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'look_screen',
    description:
      '只截取对方正在共享的屏幕并作为图片返回（QQ 的“屏幕共享”窗口）。没有屏幕共享时返回错误；要同时看通话画面或没在共享时，用 look。',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'random_appearance',
    description:
      '从全部现有造型（默认 + 自定义，Q版 + 真人）里等概率随机选一张并立即切换。要切到当前形态的下一个造型用 reroll_appearance。',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'reroll_appearance',
    description:
      '切换大肥鱼在当前形态（Q版/真人）里的下一个造型；OBS 形象页立即更新，下一次对话的提示词也会跟着更新。',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'set_avatar_form',
    description:
      '把大肥鱼在 OBS 里的形象切换成 Q版（chibi）或真人（realistic）。用户说“换Q版/换真人/换成真人形象”时调用，OBS 立即更新。',
    inputSchema: {
      type: 'object',
      properties: {
        form: { type: 'string', enum: ['chibi', 'realistic'], description: 'chibi=Q版；realistic=真人' },
      },
      required: ['form'],
      additionalProperties: false,
    },
  },
  {
    name: 'set_avatar_look',
    description:
      '把大肥鱼切换到指定造型（例如用户喂图后产生的新造型）。造型 id 可从 status 的 avatar.looks 或 Console 里查看。',
    inputSchema: {
      type: 'object',
      properties: {
        assetId: { type: 'string', description: '造型 id，例如 chibi-whale / realistic-front / feed-chibi-...' },
      },
      required: ['assetId'],
      additionalProperties: false,
    },
  },
  {
    name: 'set_auto_answer',
    description:
      '开启或关闭本机 watcher 的自动接听。开启/关闭会持久化到 state/auto-answer.json，watcher 重启后仍保持；自动接听仍受主叫头像白名单限制。',
    inputSchema: {
      type: 'object',
      properties: { enable: { type: 'boolean', description: 'true 开启自动接听，false 关闭' } },
      required: ['enable'],
      additionalProperties: false,
    },
  },
];

function send(message) {
  process.stdout.write(JSON.stringify(message) + '\n');
}

async function api(pathname, init = {}) {
  const res = await fetch(API + pathname, {
    ...init,
    headers: { 'content-type': 'application/json' },
  });
  const text = await res.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = { raw: text };
  }
  if (!res.ok) throw new Error(body.error || body.raw || `HTTP ${res.status}`);
  return body;
}

async function control(action, extra = {}) {
  const result = await api('/api/control', {
    method: 'POST',
    body: JSON.stringify({ action, ...extra }),
  });
  if (result && result.ok === false) throw new Error(result.error || 'control failed');
  return result;
}

function textResult(value, isError = false) {
  return {
    content: [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value) }],
    ...(isError ? { isError: true } : {}),
  };
}

async function runTool(name, args) {
  if (name === 'status') {
    const snap = await api('/api/console');
    const avatar = snap.avatar || {};
    const runtime = snap.runtime || {};
    const recent = (snap.recentEvents || []).slice(-6).map((e) => ({
      at: e.at,
      type: e.type,
      text: e.text || e.title || e.device || e.message || '',
    }));
    return textResult({
      ok: true,
      avatar: {
        status: avatar.status,
        callActive: Boolean(avatar.callActive),
        speaking: Boolean(avatar.speaking),
        outfitText: avatar.outfitText || '',
        form: avatar.form || '',
        formLabel: avatar.formLabel || '',
        assetId: avatar.assetId || '',
        name: avatar.name || avatar.assetName || '',
        outfit: avatar.outfit || '',
        looks: (avatar.looks || []).map((l) => ({ id: l.id, form: l.form, name: l.name, outfit: l.outfit })),
        updatedAt: avatar.updatedAt || '',
      },
      runtime: {
        autoAnswerActive: Boolean(runtime.autoAnswerActive),
        autoAnswerPersistent: Boolean(runtime.autoAnswerPersistent),
        voiceAgent: Boolean(runtime.voiceAgent),
        activeCallHwnd: runtime.activeCallHwnd || null,
        calls: runtime.calls || [],
      },
      latestCall: snap.call?.file || null,
      latestSummary: snap.call?.summary || '',
      recentEvents: recent,
    });
  }
  if (name === 'speak') {
    const text = String(args?.text ?? '').trim();
    if (!text) throw new Error('text required');
    return textResult(await control('speak', { text }));
  }
  if (name === 'hangup') {
    return textResult(await control('hangup'));
  }
  if (name === 'look' || name === 'look_screen') {
    const shot =
      name === 'look_screen'
        ? await control('look-screen')
        : await control('look', args?.target ? { target: String(args.target) } : {});
    const bytes = fs.readFileSync(shot.path);
    return {
      content: [
        { type: 'image', data: bytes.toString('base64'), mimeType: 'image/png' },
        {
          type: 'text',
          text: JSON.stringify({
            ok: true,
            hwnd: shot.hwnd,
            title: shot.title,
            path: shot.path,
            kind: shot.kind || 'call',
            rect: shot.rect || null,
          }),
        },
      ],
    };
  }
  if (name === 'reroll_appearance') {
    return textResult(await control('appearance-new'));
  }
  if (name === 'random_appearance') {
    return textResult(await control('appearance-random'));
  }
  if (name === 'set_avatar_form') {
    if (!['chibi', 'realistic'].includes(args?.form)) throw new Error('form must be chibi or realistic');
    return textResult(await control('avatar-form', { form: args.form }));
  }
  if (name === 'set_avatar_look') {
    const assetId = String(args?.assetId ?? '').trim();
    if (!assetId) throw new Error('assetId required');
    return textResult(await control('avatar-look', { assetId }));
  }
  if (name === 'set_auto_answer') {
    if (typeof args?.enable !== 'boolean') throw new Error('enable (boolean) required');
    return textResult(await control('auto-answer', { enable: args.enable }));
  }
  throw new Error(`unknown tool: ${name}`);
}

let toolCount = 0;

async function handleMessage(message) {
  const { id, method, params } = message || {};
  if (!method) return;
  if (method === 'initialize') {
    send({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'feiyu-qq-call', version: '0.3.0' },
        instructions:
          'Local QQ call bridge tools for 大肥鱼. Requires watcher at 127.0.0.1:43110. QQ only; auto-answer is gated by the caller-avatar whitelist.',
      },
    });
    return;
  }
  if (id === undefined) return; // notification
  if (method === 'ping') {
    send({ jsonrpc: '2.0', id, result: {} });
    return;
  }
  if (method === 'tools/list') {
    toolCount = TOOLS.length;
    send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
    return;
  }
  if (method === 'tools/call') {
    try {
      const result = await runTool(params?.name, params?.arguments || {});
      send({ jsonrpc: '2.0', id, result });
    } catch (e) {
      send({ jsonrpc: '2.0', id, result: textResult(`工具执行失败：${e.message}`, true) });
    }
    return;
  }
  if (method === 'resources/list' || method === 'resources/templates/list') {
    send({ jsonrpc: '2.0', id, result: { resources: [], resourceTemplates: [] } });
    return;
  }
  if (method === 'prompts/list') {
    send({ jsonrpc: '2.0', id, result: { prompts: [] } });
    return;
  }
  send({ jsonrpc: '2.0', id, error: { code: -32601, message: `method not found: ${method}` } });
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', (line) => {
  if (!line.trim()) return;
  let msg;
  try {
    msg = JSON.parse(line);
  } catch {
    return;
  }
  handleMessage(msg).catch((e) => {
    if (msg.id !== undefined) {
      send({ jsonrpc: '2.0', id: msg.id, error: { code: -32603, message: e.message } });
    }
  });
});

process.stdout.on('error', () => process.exit(0));
