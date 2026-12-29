  // =========================================================================
  // 9. PHÍM TẮT, GIỮ LOGO FACEBOOK, OBSERVER & DỌN DẸP
  // =========================================================================
  window.addEventListener('keydown', (ev) => {
    // Esc đóng bảng cài đặt
    if (ev.key === 'Escape' && backdrop?.classList.contains('open')) {
      ev.preventDefault();
      closePanel();
      return;
    }
    // Alt+Shift+A mở/đóng bảng cài đặt
    if (ev.altKey && ev.shiftKey && ev.key?.toLowerCase() === 'a') {
      ev.preventDefault();
      if (backdrop?.classList.contains('open')) closePanel();
      else openPanel();
      return;
    }
    const target = ev.composedPath?.()[0] ?? document.activeElement;
    if (backdrop?.classList.contains('open') || isEditable(target) || ev.ctrlKey || ev.altKey || ev.metaKey || ev.isComposing) return;

    // Q: Picture-in-Picture
    if (settings.enablePiP && ev.key?.toLowerCase() === 'q') {
      ev.preventDefault();
      ev.stopPropagation();
      if (!ev.repeat) togglePiP();
      return;
    }
    // , và . : tua từng khung hình khi video tạm dừng
    if (settings.frameStepKeys && (ev.key === ',' || ev.key === '.')) {
      const v = findActiveVideo();
      if (v && v.paused) {
        ev.preventDefault();
        v.currentTime = Math.max(0, v.currentTime + (ev.key === '.' ? 1 / 30 : -1 / 30));
      }
    }
  }, { capture: true });

  // Nhấn giữ logo Facebook 500ms để mở cài đặt
  let logoTimer = 0;
  let logoStart = null;
  document.addEventListener('pointerdown', (ev) => {
    const logo = ev.target?.closest?.('[role="banner"] a[aria-label="Facebook"]');
    if (!logo || ev.button !== 0) return;
    logoStart = { x: ev.clientX, y: ev.clientY };
    clearTimeout(logoTimer);
    logoTimer = setTimeout(() => { logoStart = null; openPanel(); }, 500);
  }, true);
  const cancelLogo = () => { clearTimeout(logoTimer); logoStart = null; };
  document.addEventListener('pointerup', cancelLogo, true);
  document.addEventListener('pointercancel', cancelLogo, true);
  document.addEventListener('pointermove', (ev) => {
    if (!logoStart) return;
    if (Math.hypot(ev.clientX - logoStart.x, ev.clientY - logoStart.y) > 10) cancelLogo();
  }, true);

  let scanTimer = 0;
  let lastHref = location.href;
  function scheduleScan() {
    if (scanTimer || document.hidden) return;
    scanTimer = setTimeout(() => {
      scanTimer = 0;
      if (location.href !== lastHref) {
        lastHref = location.href;
        applyPageCss();
      }
      if (!navSlot?.isConnected) mountNavButton();
      syncLeftSidebar();
      scanFeed();
      scanVideos();
      if (settings.allComments) runAllComments();
    }, 300);
  }

  listeners.add(() => {
    applyPageCss();
    syncLeftSidebar();
    if (settings.blockStorySeen) installStorySeenBlocker();
    updateGainValue();
    scheduleScan();
  });

  const observer = new MutationObserver((records) => {
    if (records.some((r) => r.addedNodes.length)) scheduleScan();
  });

  onDomReady(() => {
    applyPageCss();
    mountUi();
    observer.observe(document.body || document.documentElement, { childList: true, subtree: true });
    scheduleScan();
    if (typeof GM_registerMenuCommand === 'function') {
      GM_registerMenuCommand('Facebook Advanced', () => openPanel());
    }
  });

  let videoTimer = 0;
  const scheduleVideos = () => {
    if (videoTimer) return;
    videoTimer = setTimeout(() => { videoTimer = 0; scanVideos(); }, 150);
  };
  for (const type of ['loadedmetadata', 'play', 'playing', 'volumechange']) {
    window.addEventListener(type, scheduleVideos, { capture: true, passive: true });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearHold();
    else scheduleScan();
  });

  window.addEventListener('pagehide', (ev) => {
    clearHold();
    cancelLogo();
    if (ev.persisted) {
      audioCtx?.suspend?.().catch(() => {});
      return;
    }
    observer.disconnect();
    clearTimeout(scanTimer);
    clearTimeout(videoTimer);
    clearTimeout(toastTimer);
    audioCtx?.close?.().catch(() => {});
  });

  log('Facebook Advanced v1.3.2 đã khởi động.');
})();
