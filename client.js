window.__ModuleLoader__.load({
  id: '@local/feiyu-call-tools',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useState, useEffect, useCallback, useRef } = React;

    const API_BASE = 'http://127.0.0.1:43110';
    const NS = 'feiyu-call-tools';
    const RELEASES = 'https://github.com/fangqiuci/dsh-feiyu-call-tools/releases/latest';
    const README = 'https://github.com/fangqiuci/dsh-feiyu-call-tools#readme';

    const MESSAGES = {
      zh: {
        launcher: '大肥鱼通话',
        launcherTitle: '大肥鱼 QQ 视频通话 Console',
        launcherAria: '打开大肥鱼 QQ 视频通话 Console',
        panelTitle: '大肥鱼 · QQ 视频通话',
        panelSubtitle: 'DSH 内置面板 · 本机通话运行时 127.0.0.1:43110',
        fullConsole: '完整 Console',
        close: '关闭',
        retry: '重试',
        retrying: '连接中…',
        connecting: '正在连接通话运行时…',
        offlineTitle: '还没有连上通话运行时',
        offlineIntro: '这个面板是 DSH 里的入口；语音、ASR、TTS、视觉和 OBS 形象由本机另一套 Windows 通话运行时提供。请按下面步骤启动：',
        stepDownload: '从 GitHub Release 下载最新的 qq-bridge-call-test-*.zip',
        stepSetup: '解压后运行包里的 setup.cmd（第一次），再双击 start-test.cmd 或运行 call-bridge\\call-bridge.cmd watch',
        stepRetry: '看到 Console 启动提示后回到这里点“重试”',
        stepWhitelist: '首次自动接听前，在 Console 里把来电人头像加入白名单',
        offlineHint: '启动后保持命令窗口开着；watcher 退出后本面板会再次显示离线。',
        offlineCorsHint: '如果 watcher 已经在运行、却一直显示这里：请把通话运行时升级到 r30 或更新版本（内置面板需要运行时允许来自 DSH 的本机请求）。',
        consoleUnavailable: '运行时离线',
        consoleUnavailableTitle: '本机通话运行时未就绪，已禁用「完整 Console」；稍候会自动重试，或按下方步骤启动后点“重试”。',
        downloadRuntime: '下载运行时',
        installGuide: '查看安装说明',
        statusIdle: '待机',
        statusInCall: '通话中',
        statusSpeaking: '正在说话',
        autoAnswer: '自动接听',
        on: '开',
        off: '关',
        whitelist: '白名单',
        whitelistOff: '白名单：已关闭',
        appearance: '形象',
        formRealistic: '真人',
        formChibi: 'Q版',
        summaryTitle: '最近一次通话总结',
        noSummary: '暂无总结',
        latencyTitle: '近 7 天通话延迟',
        latencyPrefix: 'asr.final → 首音：',
        latencyNoData: '还没有可用的通话延迟样本',
        controlsTitle: '本机控制',
        speakPlaceholder: '让大肥鱼说一句…',
        speakNeedsCall: '接通通话后可说话',
        speak: '说',
        hangup: '挂断当前通话',
        enableAutoAnswer: '开启自动接听',
        disableAutoAnswer: '关闭自动接听',
        nextLook: '换下一个造型',
        randomLook: '随机一张',
        refresh: '刷新',
        refreshing: '刷新中…',
        working: '处理中…',
        footerNote: '「完整 Console」会先播放启动动画，再打开形象衣橱；在衣橱右上角点 Console 进入控制台。',
        warnWhitelist: '自动接听已开，但白名单为空：新来电只会响铃。请先在完整 Console 里把来电人头像加入白名单。',
        warnWhitelistOff: '白名单检查已关闭：任何来电都可能被自动接听。',
        errNoActiveCall: '当前没有通话',
        errNoCallWindow: '没有找到通话窗口',
        errHangupButton: '没有找到挂断按钮',
        errTextRequired: '请输入要说的话',
        errControlNotReady: '通话控制还没准备好，请稍后再试',
      },
      en: {
        launcher: 'Feiyu call',
        launcherTitle: 'Feiyu QQ video-call Console',
        launcherAria: 'Open the Feiyu QQ video-call Console',
        panelTitle: 'Feiyu · QQ video call',
        panelSubtitle: 'DSH built-in panel · local call runtime 127.0.0.1:43110',
        fullConsole: 'Full Console',
        close: 'Close',
        retry: 'Retry',
        retrying: 'Connecting…',
        connecting: 'Connecting to the call runtime…',
        offlineTitle: 'Call runtime not connected yet',
        offlineIntro: 'This panel lives inside DSH. Speech, ASR, TTS, vision and the OBS avatar are provided by a separate Windows call runtime on this machine. Start it:',
        stepDownload: 'Download the latest qq-bridge-call-test-*.zip from GitHub Releases',
        stepSetup: 'Extract it, run setup.cmd once, then double-click start-test.cmd or run call-bridge\\call-bridge.cmd watch',
        stepRetry: 'Once the Console reports it is running, come back and press Retry',
        stepWhitelist: 'Before enabling auto-answer, add the caller avatar to the whitelist in the Console',
        offlineHint: 'Keep the console window open; if the watcher exits, this panel shows offline again.',
        offlineCorsHint: 'Watcher already running but the panel still shows offline? Update the call runtime to r30 or newer — the built-in panel needs the runtime to allow local requests from DSH.',
        consoleUnavailable: 'Runtime offline',
        consoleUnavailableTitle: 'The local call runtime is not ready, so Full Console is disabled. It reconnects automatically; or start it with the steps below and press Retry.',
        downloadRuntime: 'Download runtime',
        installGuide: 'Install guide',
        statusIdle: 'Idle',
        statusInCall: 'In call',
        statusSpeaking: 'Speaking',
        autoAnswer: 'Auto-answer',
        on: 'on',
        off: 'off',
        whitelist: 'Whitelist',
        whitelistOff: 'Whitelist: off',
        appearance: 'Avatar',
        formRealistic: 'Realistic',
        formChibi: 'Chibi',
        summaryTitle: 'Latest call summary',
        noSummary: 'No summary yet',
        latencyTitle: 'Call latency · last 7 days',
        latencyPrefix: 'asr.final → first audio: ',
        latencyNoData: 'No call latency samples yet',
        controlsTitle: 'Local controls',
        speakPlaceholder: 'Ask Feiyu to say something…',
        speakNeedsCall: 'Available during a call',
        speak: 'Say',
        hangup: 'Hang up current call',
        enableAutoAnswer: 'Enable auto-answer',
        disableAutoAnswer: 'Disable auto-answer',
        nextLook: 'Next look',
        randomLook: 'Random look',
        refresh: 'Refresh',
        refreshing: 'Refreshing…',
        working: 'Working…',
        footerNote: '“Full Console” plays a startup animation, then opens the wardrobe; click Console at the wardrobe’s top right for the control panel.',
        warnWhitelist: 'Auto-answer is on but the whitelist is empty: new callers will only ring. Add the caller avatar to the whitelist in the full Console first.',
        warnWhitelistOff: 'Whitelist enforcement is off: any caller may be auto-answered.',
        errNoActiveCall: 'No active call',
        errNoCallWindow: 'No call window found',
        errHangupButton: 'Hang-up button not found',
        errTextRequired: 'Enter something to say',
        errControlNotReady: 'Call controls are not ready yet — try again shortly',
      },
    };

    const ERROR_KEYS = {
      'no-active-call': 'errNoActiveCall',
      'no-call-window': 'errNoCallWindow',
      'hangup-button-not-found': 'errHangupButton',
      'text-required': 'errTextRequired',
      'control-not-ready': 'errControlNotReady',
    };
    const STATUS_KEYS = { '待机': 'statusIdle', '通话中': 'statusInCall', '正在说话': 'statusSpeaking' };

    let isOpen = false;
    const listeners = new Set();
    const setOpen = (next) => {
      isOpen = next;
      for (const fn of listeners) fn(next);
    };
    const useOpen = () => {
      const [value, setValue] = useState(isOpen);
      useEffect(() => {
        listeners.add(setValue);
        return () => listeners.delete(setValue);
      }, []);
      return value;
    };

    const UI = {
      launcher: {
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        height: 30, padding: '0 9px', border: '1px solid var(--dsw-alias-border-l1)',
        borderRadius: 8, background: 'transparent', color: 'var(--dsw-alias-label-primary)',
        cursor: 'pointer', font: 'inherit', fontSize: 12, whiteSpace: 'nowrap',
      },
      wrap: {
        position: 'fixed', inset: 0, zIndex: 20000, background: 'rgba(0,8,16,.48)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 18,
        boxSizing: 'border-box', pointerEvents: 'auto',
      },
      panel: {
        width: 'min(880px, 96vw)', maxHeight: '90vh', display: 'flex', flexDirection: 'column',
        overflow: 'hidden', borderRadius: 16, border: '1px solid var(--dsw-alias-border-l2)',
        background: 'var(--dsw-alias-bg-overlay)', color: 'var(--dsw-alias-label-primary)',
        boxShadow: '0 24px 80px rgba(0,0,0,.45)',
      },
      header: {
        padding: '16px 20px', borderBottom: '1px solid var(--dsw-alias-border-l1)',
        display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap',
      },
      title: { margin: 0, fontSize: 19, fontWeight: 650 },
      sub: { margin: 2, fontSize: 12, color: 'var(--dsw-alias-label-secondary)' },
      body: { padding: 20, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 14 },
      card: {
        border: '1px solid var(--dsw-alias-border-l1)', borderRadius: 12,
        background: 'var(--dsw-alias-bg-layer-1)', padding: '12px 14px',
      },
      cardTitle: { margin: '0 0 7px', fontSize: 13, fontWeight: 650, color: 'var(--dsw-alias-label-primary)' },
      muted: { margin: 0, fontSize: 12, lineHeight: 1.55, color: 'var(--dsw-alias-label-secondary)' },
      row: { display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
      chip: {
        display: 'inline-flex', alignItems: 'center', padding: '3px 9px', borderRadius: 999,
        background: 'var(--dsw-alias-bg-layer-2)', fontSize: 12, color: 'var(--dsw-alias-label-primary)',
      },
      btn: {
        border: '1px solid var(--dsw-alias-border-l2)', background: 'var(--dsw-alias-bg-layer-2)',
        color: 'var(--dsw-alias-label-primary)', borderRadius: 8, padding: '6px 11px',
        cursor: 'pointer', font: 'inherit', fontSize: 12,
      },
      input: {
        flex: 1, minWidth: 150, boxSizing: 'border-box', font: 'inherit', fontSize: 12,
        color: 'var(--dsw-alias-label-primary)', background: 'var(--dsw-alias-bg-layer-2)',
        border: '1px solid var(--dsw-alias-border-l2)', borderRadius: 8, padding: '6px 9px',
      },
      link: { color: 'var(--dsw-alias-brand-primary)', fontSize: 12 },
      error: { color: 'var(--dsw-alias-state-error-primary)', fontSize: 12 },
      ok: { color: 'var(--dsw-alias-state-success-primary)' },
      warn: { color: 'var(--dsw-alias-state-warn-primary)', fontSize: 12 },
    };

    function FishIcon() {
      return h('svg', { width: 16, height: 16, viewBox: '0 0 24 24', 'aria-hidden': true, style: { flex: 'none' } },
        h('circle', { cx: 12, cy: 12, r: 9, fill: 'none', stroke: 'currentColor', strokeWidth: 1.5 }),
        h('path', { d: 'M5.5 15c2.2-4.2 4.1-4.2 6.5 0s4.3 4.2 6.5 0', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' })
      );
    }

    function Launcher(props) {
      const wide = props.wide !== false;
      return h('button', {
        type: 'button', onClick: () => setOpen(true), title: props.t('launcherTitle'),
        'aria-label': props.t('launcherAria'),
        style: Object.assign({}, UI.launcher, wide ? {} : { padding: 0, width: 30 }),
      }, h(FishIcon), wide ? h('span', null, props.t('launcher')) : null);
    }

    async function request(pathname, init) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      try {
        const response = await fetch(API_BASE + pathname, Object.assign({ signal: controller.signal, cache: 'no-store' }, init || {}));
        const text = await response.text();
        let body;
        try { body = JSON.parse(text); } catch { body = { raw: text }; }
        if (!response.ok) throw new Error(body.error || body.raw || ('HTTP ' + response.status));
        return body;
      } finally {
        clearTimeout(timer);
      }
    }

    async function control(action, extra) {
      const body = await request('/api/control', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify(Object.assign({ action }, extra || {})),
      });
      if (body && body.ok === false) throw new Error(body.error || 'action failed');
      return body;
    }

    function OfflineView({ t, onRetry, busy }) {
      return h('div', { style: Object.assign({}, UI.card) },
        h('h3', { style: UI.cardTitle }, t('offlineTitle')),
        h('p', { style: UI.muted }, t('offlineIntro')),
        h('ol', { style: { margin: '9px 0', paddingLeft: 20, fontSize: 12, lineHeight: 1.8, color: 'var(--dsw-alias-label-primary)' } },
          h('li', null, t('stepDownload')),
          h('li', null, t('stepSetup')),
          h('li', null, t('stepRetry')),
          h('li', null, t('stepWhitelist'))
        ),
        h('p', { style: UI.muted }, t('offlineHint')),
        h('p', { style: Object.assign({}, UI.muted, { marginTop: 6 }) }, t('offlineCorsHint')),
        h('div', { style: Object.assign({}, UI.row, { marginTop: 12 }) },
          h('button', { type: 'button', style: UI.btn, onClick: onRetry, disabled: busy }, busy ? t('retrying') : t('retry')),
          h('a', { href: RELEASES, target: '_blank', rel: 'noreferrer', style: Object.assign({}, UI.btn, { textDecoration: 'none' }) }, t('downloadRuntime')),
          h('a', { href: README, target: '_blank', rel: 'noreferrer', style: UI.link }, t('installGuide'))
        )
      );
    }

    function ConsoleOverlay(props) {
      const t = props.t;
      const open = useOpen();
      const [snap, setSnap] = useState(null);
      const [error, setError] = useState('');
      const [busy, setBusy] = useState('');
      const [refreshing, setRefreshing] = useState(false);
      const [text, setText] = useState('');
      const seq = useRef(0);
      const dialogRef = useRef(null);
      const previousFocus = useRef(null);
      const load = useCallback(async (manual) => {
        const mine = ++seq.current;
        if (manual) setRefreshing(true);
        try {
          const next = await request('/api/console');
          if (mine !== seq.current) return true;
          setSnap(next);
          setError('');
          return true;
        } catch (err) {
          if (mine !== seq.current) return false;
          setSnap(null);
          setError(String(err && err.message || err));
          return false;
        } finally {
          if (manual) setRefreshing(false);
        }
      }, []);
      useEffect(() => {
        if (!open) return;
        setSnap(null);
        setError('');
        load();
        const timer = setInterval(() => { load(); }, 4000);
        return () => clearInterval(timer);
      }, [open, load]);
      useEffect(() => {
        if (!open) return;
        previousFocus.current = document.activeElement;
        const dialog = dialogRef.current;
        if (dialog && typeof dialog.focus === 'function') dialog.focus();
        return () => {
          const target = previousFocus.current;
          previousFocus.current = null;
          if (target && typeof target.focus === 'function') target.focus();
        };
      }, [open]);
      useEffect(() => {
        if (!open) return;
        const onKey = (event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            setOpen(false);
            return;
          }
          if (event.key !== 'Tab') return;
          const root = dialogRef.current;
          if (!root) return;
          const focusable = Array.from(root.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter((node) => node !== root);
          if (!focusable.length) {
            event.preventDefault();
            root.focus();
            return;
          }
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          const active = document.activeElement;
          if (!root.contains(active)) {
            event.preventDefault();
            (event.shiftKey ? last : first).focus();
          } else if (event.shiftKey && active === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && active === last) {
            event.preventDefault();
            first.focus();
          }
        };
        window.addEventListener('keydown', onKey, true);
        return () => window.removeEventListener('keydown', onKey, true);
      }, [open]);
      if (!open) return null;

      const run = async (label, action, extra) => {
        setBusy(label);
        try {
          await control(action, extra);
          await load();
          return true;
        } catch (err) {
          setError(String(err && err.message || err));
          return false;
        } finally {
          setBusy('');
        }
      };
      const av = snap && snap.avatar || {};
      const rt = snap && snap.runtime || {};
      const sample = snap && snap.metrics && snap.metrics.samples && snap.metrics.samples.asrFinalToFirstAudio;
      const whitelistEntries = rt.whitelist && Array.isArray(rt.whitelist.entries) ? rt.whitelist.entries.length : null;
      const whitelistEnabled = rt.whitelist ? rt.whitelist.enabled !== false : true;
      const callActive = Boolean(av.callActive);
      const statusKey = STATUS_KEYS[av.status];
      const status = callActive
        ? (av.speaking ? t('statusSpeaking') : t('statusInCall'))
        : (statusKey ? t(statusKey) : (av.status || t('statusIdle')));
      const formLabel = av.form === 'realistic' ? t('formRealistic') : av.form === 'chibi' ? t('formChibi') : (av.formLabel || '');
      const errorText = (value) => {
        const code = String(value || '');
        return ERROR_KEYS[code] ? t(ERROR_KEYS[code]) : code;
      };
      const btn = (disabled) => Object.assign({}, UI.btn, disabled ? { opacity: 0.5, cursor: 'not-allowed' } : {});
      const controlsLocked = Boolean(busy);

      return h('div', { style: UI.wrap, onMouseDown: (event) => { if (event.target === event.currentTarget) setOpen(false); } },
        h('section', { ref: dialogRef, tabIndex: -1, role: 'dialog', 'aria-modal': true, 'aria-label': t('launcherTitle'), style: UI.panel },
          h('header', { style: UI.header },
            h('span', { style: { color: 'var(--dsw-alias-brand-primary)' } }, h(FishIcon)),
            h('div', { style: { flex: 1, minWidth: 160 } },
              h('h2', { style: UI.title }, t('panelTitle')),
              h('p', { style: UI.sub }, t('panelSubtitle'))
            ),
            h('button', {
              type: 'button',
              style: Object.assign({}, UI.btn, !snap ? { opacity: 0.48, cursor: 'not-allowed' } : {}),
              disabled: !snap,
              title: !snap ? t('consoleUnavailableTitle') : '',
              onClick: () => {
                if (!snap) return;
                setOpen(false);
                window.open(API_BASE + '/boot', '_blank', 'noopener');
              },
            }, snap ? t('fullConsole') : t('consoleUnavailable')),
            h('button', { type: 'button', style: UI.btn, onClick: () => setOpen(false), 'aria-label': t('close') }, t('close'))
          ),
          h('div', { style: UI.body },
            snap && error && h('p', { style: UI.error, role: 'alert' }, errorText(error)),
            !snap && !error && h('p', { style: UI.muted }, t('connecting')),
            !snap && error && h(OfflineView, { t, onRetry: () => load(true), busy: refreshing }),
            snap && h('div', { style: Object.assign({}, UI.row) },
              h('span', { style: Object.assign({}, UI.chip, callActive ? UI.ok : {}) }, status),
              h('span', { style: UI.chip }, t('autoAnswer') + ': ' + (rt.autoAnswerActive ? t('on') : t('off'))),
              whitelistEntries !== null && h('span', { style: UI.chip }, whitelistEnabled ? (t('whitelist') + ': ' + whitelistEntries) : t('whitelistOff')),
              av.name && h('span', { style: UI.chip }, t('appearance') + ': ' + (formLabel ? formLabel + ' · ' : '') + av.name)
            ),
            snap && rt.autoAnswerActive && !whitelistEnabled && h('p', { style: UI.warn }, t('warnWhitelistOff')),
            snap && rt.autoAnswerActive && whitelistEnabled && whitelistEntries === 0 && h('p', { style: UI.warn }, t('warnWhitelist')),
            snap && h('div', { style: UI.card },
              h('h3', { style: UI.cardTitle }, t('summaryTitle')),
              h('p', { style: UI.muted }, String(snap.call && snap.call.summary || t('noSummary')).slice(0, 600))
            ),
            snap && h('div', { style: UI.card },
              h('h3', { style: UI.cardTitle }, t('latencyTitle')),
              sample && sample.count
                ? h('p', { style: UI.muted }, t('latencyPrefix') + 'p50 ' + sample.p50 + 'ms · p95 ' + sample.p95 + 'ms · max ' + sample.max + 'ms · ' + sample.count)
                : h('p', { style: UI.muted }, t('latencyNoData'))
            ),
            snap && h('div', { style: UI.card },
              h('h3', { style: UI.cardTitle }, t('controlsTitle')),
              h('div', { style: Object.assign({}, UI.row, { marginBottom: 9 }) },
                h('input', {
                  style: Object.assign({}, UI.input, (!callActive || controlsLocked) ? { opacity: 0.6 } : {}),
                  value: text,
                  placeholder: callActive ? t('speakPlaceholder') : t('speakNeedsCall'),
                  'aria-label': callActive ? t('speakPlaceholder') : t('speakNeedsCall'),
                  disabled: !callActive || controlsLocked,
                  onChange: (event) => setText(event.target.value),
                }),
                h('button', { type: 'button', style: btn(!callActive || !text.trim() || controlsLocked), disabled: !callActive || !text.trim() || controlsLocked, onClick: async () => { if (await run('speak', 'speak', { text })) setText(''); } }, t('speak'))
              ),
              h('div', { style: UI.row },
                h('button', { type: 'button', style: btn(!callActive || controlsLocked), disabled: !callActive || controlsLocked, onClick: () => run('hangup', 'hangup') }, t('hangup')),
                h('button', { type: 'button', style: btn(controlsLocked), disabled: controlsLocked, onClick: () => run('auto', 'auto-answer', { enable: !rt.autoAnswerActive }) }, rt.autoAnswerActive ? t('disableAutoAnswer') : t('enableAutoAnswer')),
                h('button', { type: 'button', style: btn(controlsLocked), disabled: controlsLocked, onClick: () => run('look', 'appearance-new') }, t('nextLook')),
                h('button', { type: 'button', style: btn(controlsLocked), disabled: controlsLocked, onClick: () => run('random', 'appearance-random') }, t('randomLook')),
                h('button', { type: 'button', style: btn(refreshing), disabled: refreshing, onClick: () => load(true) }, refreshing ? t('refreshing') : t('refresh'))
              ),
              busy && h('p', { style: Object.assign({}, UI.muted, { marginTop: 8 }), role: 'status' }, t('working'))
            ),
            h('p', { style: UI.muted }, t('footerNote'))
          )
        )
      );
    }

    return {
      name: 'feiyu-call-tools-client',
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, MESSAGES), 'feiyu-call-tools: locale');
        const t = ctx.locale.bind(NS);
        ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
          name: 'sidebar.footer.action', id: 'feiyu-call-tools-launcher', order: 30,
          label: () => t('launcher'), locale: NS, inject: () => ({ t }),
        }, Launcher));
        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay', id: 'feiyu-call-tools-panel', order: 12000,
          locale: NS, inject: () => ({ t }),
        }, ConsoleOverlay));
      },
    };
  },
});
