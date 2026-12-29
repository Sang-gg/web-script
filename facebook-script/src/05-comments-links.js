  const commentHandled = new WeakSet();
  const commentAttempts = new WeakMap();
  let commentRunning = false;

  async function runAllComments() {
    if (!settings.allComments || commentRunning || document.hidden) return;
    if ([...document.querySelectorAll('[role="menu"]')].some((m) => m.getClientRects().length > 0)) return;
    const triggers = ['most relevant', 'phù hợp nhất', 'top comments', 'bình luận hàng đầu'];
    const targets = ['all comments', 'tất cả bình luận'];
    commentRunning = true;
    try {
      for (const btn of document.querySelectorAll('[role="button"], button')) {
        if (!settings.allComments || document.hidden) break;
        if (commentHandled.has(btn) || (commentAttempts.get(btn) ?? 0) >= 2) continue;
        if (btn.closest('[data-pan-hidden], [role="navigation"], [role="banner"]')) continue;
        const txt = normalizeLabel(btn.textContent);
        if (!txt || txt.length > 50 || !triggers.some((t) => txt === t)) continue;
        if (!btn.getClientRects().length) continue;

        const existingMenus = new Set(document.querySelectorAll('[role="menu"], [role="listbox"]'));
        commentAttempts.set(btn, (commentAttempts.get(btn) ?? 0) + 1);
        btn.click();

        let newMenus = [];
        for (let i = 0; i < 12; i++) {
          await new Promise((r) => setTimeout(r, 80));
          if (!settings.allComments || document.hidden) break;
          newMenus = [...document.querySelectorAll('[role="menu"], [role="listbox"]')].filter((m) => !existingMenus.has(m));
          if (newMenus.length) break;
        }
        let picked = null;
        let bestLen = Infinity;
        for (const root of newMenus) {
          for (const item of root.querySelectorAll('[role^="menuitem"], [role="option"]')) {
            const t = normalizeLabel(item.textContent);
            if (t && targets.some((x) => t.startsWith(x)) && item.getClientRects().length && t.length < bestLen) {
              picked = item;
              bestLen = t.length;
            }
          }
        }
        if (picked) {
          picked.click();
          commentHandled.add(btn);
        } else if (newMenus.length) {
          (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
        }
      }
    } finally {
      commentRunning = false;
    }
  }

  function onLinkClick(ev) {
    if (!settings.cleanLinks && !settings.directLinks) return;
    if (ev.type === 'auxclick' && ev.button !== 1) return;
    const anchor = ev.target?.closest?.('a[href]');
    if (!anchor) return;
    const raw = anchor.getAttribute('href');
    if (!raw || raw.startsWith('#') || /^javascript:/i.test(raw.trim())) return;
    let next = raw;
    let unwrapped = null;
    if (settings.directLinks) {
      unwrapped = unwrapFacebookLink(next);
      if (unwrapped) next = unwrapped;
    }
    if (settings.cleanLinks) next = cleanUrl(next);
    if (next !== raw) anchor.setAttribute('href', next);
    if (unwrapped && settings.directLinks) {
      try {
        if (!/(?:^|\.)facebook\.com$/i.test(new URL(next).hostname)) ev.stopImmediatePropagation();
      } catch { /* ignore invalid URL */ }
    }
  }
  window.addEventListener('click', onLinkClick, true);
  window.addEventListener('auxclick', onLinkClick, true);
