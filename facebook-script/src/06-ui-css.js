  const PLUS_GRID_DARK = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' fill='none'%3E%3Cpath d='M20 16.5v7M16.5 20h7' stroke='%234D789E' stroke-opacity='0.22' stroke-width='1'/%3E%3C/svg%3E\")";
  const PLUS_GRID_LIGHT = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' fill='none'%3E%3Cpath d='M20 16.5v7M16.5 20h7' stroke='%23173B60' stroke-opacity='0.11' stroke-width='1'/%3E%3C/svg%3E\")";

  const UI_CSS = `
    :host {
      all: initial;
      font-family: "Segoe UI", "Noto Sans", system-ui, -apple-system, sans-serif;
      /* Dark — Kivotos Tactical Night */
      --bg: #101c30;
      --fg: #edf7ff;
      --muted: #9cb8d4;
      --primary: #53d4f5;
      --primary-fg: #10243a;
      --badge-fg: #10243a;
      --sidebar: #0d1829;
      --sidebar-strong: #09111f;
      --card: #192c46;
      --card-strong: #1f3554;
      --border: #486a8c;
      --border-strong: rgba(83, 212, 245, 0.55);
      --card-border: rgba(72, 106, 140, 0.72);
      --glow: rgba(83, 212, 245, 0.22);
      --input-bg: #0d1829;
      --backdrop: rgba(9, 17, 31, 0.68);
      --shadow: rgba(5, 11, 22, 0.55);
      /* Combat Types (semantic accents) */
      --explosive: #ff7180;
      --piercing: #f4c65d;
      --mystic: #53d4f5;
      --sonic: #c592ff;
      --success: #43d6a1;
      --grid-bg: ${PLUS_GRID_DARK};
      color: var(--fg);
    }
    :host([data-theme="light"]) {
      /* Light — Kivotos Daylight (anti-glare, WCAG AA) */
      --bg: #dcebf7;
      --fg: #173b60;
      --muted: #3d5670;
      --primary: #11629e;
      --primary-fg: #ffffff;
      --badge-fg: #ffffff;
      --sidebar: #cde1f2;
      --sidebar-strong: #bfd7ec;
      --card: #f0f7fd;
      --card-strong: #f7fbff;
      --border: rgba(23, 59, 96, 0.34);
      --border-strong: rgba(17, 98, 158, 0.48);
      --card-border: rgba(17, 98, 158, 0.24);
      --glow: rgba(54, 169, 232, 0.24);
      --input-bg: #f7fbff;
      --backdrop: rgba(23, 59, 96, 0.36);
      --shadow: rgba(23, 59, 96, 0.22);
      --explosive: #bf2f40;
      --piercing: #8a5808;
      --mystic: #11629e;
      --sonic: #6e3ba8;
      --success: #166f4a;
      --grid-bg: ${PLUS_GRID_LIGHT};
    }
    * { box-sizing: border-box; scrollbar-width: thin; scrollbar-color: var(--border) var(--sidebar); }
    *::-webkit-scrollbar { width: 8px; height: 8px; }
    *::-webkit-scrollbar-track { background: var(--sidebar); }
    *::-webkit-scrollbar-thumb { background: var(--border); border-radius: 99px; border: 2px solid var(--sidebar); }
    *::-webkit-scrollbar-thumb:hover { background: var(--primary); }
    button:focus-visible, select:focus-visible, textarea:focus-visible, input:focus-visible, .switch input:focus-visible + .slider {
      outline: 2px solid var(--primary);
      outline-offset: 2px;
    }

    /* Toast góc dưới giữa */
    .toast {
      position: fixed;
      left: 50%;
      bottom: 28px;
      transform: translateX(-50%) translateY(14px);
      z-index: 2147483647;
      padding: 9px 16px;
      border-radius: 8px;
      border: 1.5px solid var(--primary);
      background: var(--card);
      color: var(--fg);
      font: 600 12.5px/1.35 inherit;
      box-shadow: 0 10px 26px var(--shadow);
      opacity: 0;
      pointer-events: none;
      transition: opacity .18s ease, transform .18s ease;
    }
    .toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }

    /* Overlay & Panel Schale OS */
    .backdrop {
      position: fixed;
      inset: 0;
      z-index: 2147483647;
      display: none;
      align-items: center;
      justify-content: center;
      background: var(--backdrop);
      backdrop-filter: blur(4px);
      padding: 16px;
    }
    .backdrop.open { display: flex; }

    .panel {
      position: relative;
      width: min(860px, 100%);
      max-height: min(650px, 90vh);
      display: grid;
      grid-template-rows: auto 1fr auto;
      border: 1.5px solid var(--border-strong);
      border-radius: 14px;
      background-color: var(--bg);
      background-image: var(--grid-bg);
      box-shadow: 0 22px 54px var(--shadow), 0 0 32px var(--glow);
      overflow: hidden;
      animation: popIn .18s cubic-bezier(.2, .9, .3, 1.15);
    }
    /* 4 góc L-bracket kiểu tactical-frame.svg */
    .corner { position: absolute; width: 16px; height: 16px; pointer-events: none; z-index: 4; border-color: var(--primary); border-style: solid; border-width: 0; }
    .corner.tl { top: 6px; left: 6px; border-top-width: 2px; border-left-width: 2px; }
    .corner.tr { top: 6px; right: 6px; border-top-width: 2px; border-right-width: 2px; }
    .corner.bl { bottom: 6px; left: 6px; border-bottom-width: 2px; border-left-width: 2px; }
    .corner.br { bottom: 6px; right: 6px; border-bottom-width: 2px; border-right-width: 2px; }

    /* Header Lobby + Corner Decoration */
    .hdr {
      position: relative;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px 18px;
      border-bottom: 1.5px solid var(--border);
      background: linear-gradient(115deg, var(--sidebar) 0%, var(--bg) 60%, var(--card) 100%);
      overflow: hidden;
    }
    .corner-decor {
      position: absolute;
      top: 0;
      right: 0;
      pointer-events: none;
      color: var(--fg);
      opacity: 0.9;
    }
    .halo-badge {
      display: grid;
      place-items: center;
      width: 42px;
      height: 42px;
      border-radius: 11px;
      border: 1.5px solid var(--border-strong);
      background: var(--sidebar-strong);
      color: var(--fg);
      flex: 0 0 auto;
      position: relative;
      z-index: 1;
    }

    .brand { display: flex; flex-direction: column; gap: 3px; position: relative; z-index: 1; }
    .brand-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .brand h1 { margin: 0; font: 800 17px/1.1 inherit; letter-spacing: .2px; color: var(--fg); }
    .os-tag {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 4px;
      border: 1.5px solid var(--primary);
      background: var(--glow);
      color: var(--primary);
      font: 800 10px/1.2 inherit;
      letter-spacing: .6px;
      transform: skewX(-10deg);
    }
    .subtitle { font: 500 11.5px/1.2 inherit; color: var(--muted); }

    .hdr-right { margin-left: auto; display: flex; align-items: center; gap: 8px; position: relative; z-index: 1; }
    .search {
      width: 175px;
      padding: 7px 11px;
      border-radius: 8px;
      border: 1.5px solid var(--border);
      background: var(--input-bg);
      color: var(--fg);
      font: 500 12.5px/1.2 inherit;
      outline: none;
    }
    .search::placeholder { color: var(--muted); }
    .search:focus { border-color: var(--primary); }
    .icon-btn {
      height: 32px;
      min-width: 32px;
      padding: 0 9px;
      border-radius: 8px;
      border: 1.5px solid var(--border);
      background: var(--card);
      color: var(--fg);
      font: 700 12px/1 inherit;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      transition: background .12s ease, border-color .12s ease, color .12s ease;
    }
    .icon-btn:hover { border-color: var(--primary); background: var(--primary); color: var(--primary-fg); }

    /* Body 2 cột: sidebar Schale OS + nội dung thoáng (MomoTalk card style) */
    .body {
      display: grid;
      grid-template-columns: 192px 1fr;
      min-height: 0;
    }
    .nav {
      padding: 12px 10px;
      border-right: 1.5px solid var(--border);
      background: var(--sidebar);
      display: flex;
      flex-direction: column;
      gap: 5px;
      overflow-y: auto;
    }
    .nav-label {
      padding: 4px 10px 6px;
      font: 800 10px/1.2 inherit;
      letter-spacing: 1px;
      text-transform: uppercase;
      color: var(--muted);
    }
    .tab {
      position: relative;
      display: flex;
      align-items: center;
      width: 100%;
      padding: 9px 12px;
      border-radius: 8px;
      border: 1.5px solid transparent;
      background: transparent;
      color: var(--muted);
      font: 700 12.5px/1.2 inherit;
      text-align: left;
      cursor: pointer;
      transition: background .12s ease, color .12s ease, border-color .12s ease;
    }
    .tab > span { display: inline-flex; align-items: center; gap: 8px; }
    .tab::before {
      content: "";
      position: absolute;
      left: 0;
      top: 7px;
      bottom: 7px;
      width: 3px;
      border-radius: 2px;
      background: var(--primary);
      opacity: 0;
      transition: opacity .12s ease;
    }
    .tab:hover { background: var(--card); color: var(--fg); }
    .tab.active {
      background: var(--card);
      border-color: var(--border-strong);
      color: var(--fg);
      box-shadow: 0 3px 10px var(--shadow);
    }
    .tab.active::before { opacity: 1; }

    .content {
      padding: 15px 18px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .section-title {
      margin: 4px 0 2px;
      font: 800 11.5px/1.2 inherit;
      text-transform: uppercase;
      letter-spacing: .9px;
      color: var(--primary);
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .section-title::before {
      content: "";
      width: 10px;
      height: 10px;
      background: var(--primary);
      transform: skewX(-18deg);
      border-radius: 1.5px;
      display: inline-block;
    }

    .card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      padding: 11px 14px;
      border-radius: 10px;
      border: 1.5px solid var(--card-border);
      background: var(--card);
      transition: background .12s ease, border-color .12s ease;
    }
    .card.col { flex-direction: column; align-items: stretch; gap: 8px; }
    .card:hover { border-color: var(--border-strong); background: var(--card-strong); }
    .meta { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
    .title { font: 700 13px/1.25 inherit; color: var(--fg); }
    .desc { font: 400 11.5px/1.45 inherit; color: var(--muted); }

    /* Công tắc gạt gọn kiểu Schale OS */
    .switch { position: relative; flex: 0 0 auto; width: 44px; height: 24px; cursor: pointer; }
    .switch input { opacity: 0; width: 0; height: 0; position: absolute; }
    .slider {
      position: absolute;
      inset: 0;
      border-radius: 6px;
      border: 1.5px solid var(--border);
      background: var(--sidebar);
      transition: background .15s ease, border-color .15s ease;
    }
    .slider::before {
      content: "";
      position: absolute;
      width: 16px;
      height: 16px;
      left: 3px;
      top: 2.5px;
      border-radius: 4px;
      background: var(--muted);
      transition: transform .15s cubic-bezier(.3, 1.2, .5, 1), background .15s ease;
    }
    .switch input:checked + .slider { background: var(--glow); border-color: var(--primary); }
    .switch input:checked + .slider::before { transform: translateX(20px); background: var(--primary); }

    /* Input, Select, Textarea, Button */
    select, textarea {
      padding: 7px 10px;
      border-radius: 8px;
      border: 1.5px solid var(--border);
      background: var(--input-bg);
      color: var(--fg);
      font: 500 12.5px/1.35 inherit;
      outline: none;
    }
    select:focus, textarea:focus { border-color: var(--primary); }
    textarea { width: 100%; min-height: 76px; resize: vertical; font-family: ui-monospace, Consolas, monospace; font-size: 12px; }
    input[type="range"] { accent-color: var(--primary); width: 140px; }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 7px 13px;
      border-radius: 7px;
      border: 1.5px solid var(--primary);
      background: var(--primary);
      color: var(--primary-fg);
      font: 700 12px/1.2 inherit;
      cursor: pointer;
      transition: opacity .12s ease, transform .1s ease;
    }
    .btn:hover { opacity: 0.9; transform: translateY(-1px); }
    .btn:active { transform: translateY(0); }
    .btn.alt { border-color: var(--sonic); background: transparent; color: var(--sonic); }
    .btn.alt:hover { background: var(--sonic); color: var(--primary-fg); opacity: 1; }
    .btn.ghost { border-color: var(--border); background: var(--card-strong); color: var(--fg); }
    .btn.ghost:hover { border-color: var(--primary); opacity: 1; }

    .row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .stat-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .stat-box {
      padding: 10px 10px;
      border-radius: 9px;
      border: 1.5px solid var(--card-border);
      border-top-width: 3px;
      background: var(--card);
      text-align: center;
    }
    .stat-box.t-explosive { border-top-color: var(--explosive); }
    .stat-box.t-piercing { border-top-color: var(--piercing); }
    .stat-box.t-mystic { border-top-color: var(--mystic); }
    .stat-box.t-sonic { border-top-color: var(--sonic); }
    .stat-box.t-success { border-top-color: var(--success); }
    .stat-num { font: 800 19px/1.1 inherit; color: var(--fg); }
    .stat-lbl { font: 600 11px/1.3 inherit; color: var(--muted); margin-top: 2px; }

    .ftr {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
      padding: 10px 26px;
      border-top: 1.5px solid var(--border);
      background: var(--sidebar);
      font: 600 11.5px/1.2 inherit;
      color: var(--muted);
    }
    .ftr-right { display: inline-flex; align-items: center; gap: 10px; }

    @keyframes popIn { from { opacity: 0; transform: scale(.96) translateY(8px); } to { opacity: 1; transform: scale(1) translateY(0); } }
    @media (prefers-reduced-motion: reduce) {
      .panel, * { animation: none !important; transition: none !important; }
    }
    @media (max-width: 680px) {
      .hdr { flex-wrap: wrap; }
      .body { grid-template-columns: 1fr; grid-template-rows: auto 1fr; }
      .nav { flex-direction: row; border-right: 0; border-bottom: 1.5px solid var(--border); overflow-x: auto; overflow-y: hidden; }
      .nav-label { display: none; }
      .tab { width: auto; flex: 0 0 auto; }
      .search { width: 120px; }
      .corner-decor { display: none; }
    }
  `;

  const TABS = [
    { id: 'feed', icon: '◈', label: 'Bảng tin' },
    { id: 'video', icon: '▸', label: 'Video & Âm' },
    { id: 'privacy', icon: '◇', label: 'Riêng tư' },
    { id: 'appearance', icon: '◐', label: 'Giao diện' },
    { id: 'system', icon: '≡', label: 'Thống kê' }
  ];

  const NAV_BTN_CSS = `
    :host { all: initial; display: flex; align-items: center; height: 56px; }
    .nav-btn {
      position: relative;
      width: 40px;
      height: 40px;
      padding: 0;
      border: 0;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: var(--secondary-button-background, rgba(255, 255, 255, 0.1));
      color: var(--primary-icon, #e2e5e9);
      cursor: pointer;
      transition: background .12s ease, box-shadow .12s ease, transform .1s ease;
    }
    .nav-btn:hover {
      background: var(--hover-overlay, rgba(255, 255, 255, 0.16));
      box-shadow: 0 0 0 1.5px rgba(255, 113, 128, 0.7);
    }
    .nav-btn:active { transform: scale(0.95); }
    .nav-btn:focus-visible { outline: 2px solid #53d4f5; outline-offset: 2px; }
    .nav-badge {
      box-sizing: border-box;
      position: absolute;
      top: -3px;
      right: -3px;
      min-width: 17px;
      height: 17px;
      padding: 0 4px;
      border-radius: 999px;
      background: #ff7180;
      color: #ffffff;
      border: 1.5px solid var(--nav-bar-background, #18191a);
      font: 800 10px/14px "Segoe UI", system-ui, sans-serif;
      text-align: center;
      text-shadow: 0 1px 1px rgba(120, 20, 38, 0.35);
      pointer-events: none;
    }
  `;

  const LEFT_TOGGLE_CSS = `
    :host { all: initial; display: block; }
    .left-toggle-btn {
      width: 40px;
      height: 40px;
      padding: 0;
      border: 0;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: transparent;
      color: var(--primary-icon, #e2e5e9);
      cursor: pointer;
      transition: background .12s ease, transform .1s ease;
    }
    .left-toggle-btn:hover { background: var(--hover-overlay, rgba(255, 255, 255, 0.12)); }
    .left-toggle-btn:active { transform: scale(0.94); }
    .left-toggle-btn:focus-visible { outline: 2px solid #53d4f5; outline-offset: 2px; }
  `;
