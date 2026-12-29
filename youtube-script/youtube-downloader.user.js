// ==UserScript==
// @name         YouTube: Trình tải video
// @namespace    https://github.com/Sang-gg
// @version      2.0.1
// @description  Thêm nút tải cho video và Shorts trên YouTube, mở app.ytsave.to.
// @author       Pan
// @icon         https://www.citypng.com/public/uploads/preview/download-downloading-save-white-icon-button-png-701751694964958qjkurnoj9k.png
// @match        https://www.youtube.com/*
// @noframes
// @run-at       document-idle
// @grant        GM_openInTab
// @grant        GM.openInTab
// @grant        GM_addStyle
// @updateURL    https://raw.githubusercontent.com/Sang-gg/web-script/main/youtube-script/youtube-downloader.user.js
// @downloadURL  https://raw.githubusercontent.com/Sang-gg/web-script/main/youtube-script/youtube-downloader.user.js
// ==/UserScript==

(function () {
  'use strict';

  const SITE = 'https://app.ytsave.to/';
  const PLAYER_BTN_ID = 'ytdl-lite-player';
  const FLOAT_BTN_ID = 'ytdl-lite-float';
  const FLOAT_SIZE = 48;
  const FLOAT_OFFSET = 15;
  const MOUNT_TIMEOUT_MS = 10000;

  const ICON_PATH = 'M684.5 512H573.1V389.8c0-11.2-9.1-20.4-20.4-20.4h-81.5c-11.3 0-20.4 9.1-20.4 20.4v122.4l-112.4 0.6c-4 0-7.1 2.3-8.5 5.5 0 0.1-0.1 0.1-0.1 0.2-0.3 0.6-0.3 1.3-0.4 2-0.1 0.6-0.3 1.2-0.2 1.8 0 0.1-0.1 0.3-0.1 0.4 0 0.4 0.2 0.7 0.3 1.1 0.2 0.8 0.3 1.6 0.7 2.4 0.2 0.4 0.4 0.7 0.6 1 0.3 0.6 0.6 1.2 1 1.7l168.2 188c0.4 0.4 0.8 0.6 1.2 1 0.2 0.2 0.3 0.5 0.6 0.7 0.2 0.2 0.5 0.2 0.8 0.4 0.7 0.4 1.4 0.7 2.1 1 0.2 0.1 0.5 0.2 0.7 0.2 2.9 0.9 6 0.6 8.3-1.3 0.5-0.4 0.8-1.1 1.2-1.6 0.3-0.2 0.6-0.4 0.9-0.7l175.2-187.8c0.5-0.6 0.8-1.3 1.2-1.9 0.2-0.3 0.4-0.5 0.5-0.9 0.4-0.8 0.6-1.6 0.7-2.3 0.1-0.4 0.3-0.6 0.3-1v-1c0.6-5.4-3.6-9.7-9.1-9.7zM471.3 349.1h81.5c11.3 0 20.4-9.1 20.4-20.4v-20.4c0-11.2-9.1-20.4-20.4-20.4h-81.5c-11.3 0-20.4 9.1-20.4 20.4v20.4c0 11.3 9.1 20.4 20.4 20.4zM512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64z m0 814.6c-202.4 0-366.5-164.1-366.5-366.6 0-202.4 164.1-366.5 366.5-366.5S878.5 309.6 878.5 512 714.4 878.6 512 878.6z';

  /* ---------- Tiện ích ---------- */

  function pageKind() {
    const p = location.pathname;
    if (p.startsWith('/shorts/')) return 'shorts';
    if (p === '/watch') return 'watch';
    return null;
  }

  // Chỉ gửi URL "sạch" của video (bỏ list=, t=, v.v.)
  function getVideoUrl() {
    const kind = pageKind();
    if (kind === 'shorts') {
      const id = location.pathname.split('/')[2];
      return id ? 'https://www.youtube.com/shorts/' + id : null;
    }
    if (kind === 'watch') {
      const v = new URLSearchParams(location.search).get('v');
      return v ? 'https://www.youtube.com/watch?v=' + encodeURIComponent(v) : null;
    }
    return null;
  }

  function openTab(url) {
    const opts = { active: true, insert: true, setParent: true };
    try {
      if (typeof GM_openInTab === 'function') return GM_openInTab(url, opts);
      if (typeof GM !== 'undefined' && GM && typeof GM.openInTab === 'function') return GM.openInTab(url, opts);
    } catch (e) { /* rơi xuống window.open */ }
    window.open(url, '_blank', 'noopener');
  }

  function download() {
    const videoUrl = getVideoUrl();
    if (!videoUrl) return;
    openTab(SITE + '#url=' + encodeURIComponent(videoUrl));
  }

  function addStyle(css) {
    if (typeof GM_addStyle === 'function') return GM_addStyle(css);
    const s = document.createElement('style');
    s.textContent = css;
    (document.head || document.documentElement).appendChild(s);
  }

  function createIcon(size, color) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 1024 1024');
    svg.setAttribute('width', size);
    svg.setAttribute('height', size);
    svg.style.pointerEvents = 'none';
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', ICON_PATH);
    path.setAttribute('fill', color);
    svg.appendChild(path);
    return svg;
  }

  function throttleRaf(fn) {
    let pending = false;
    return function () {
      if (pending) return;
      pending = true;
      requestAnimationFrame(function () { pending = false; fn(); });
    };
  }


  let playerBtn = null;

  function createPlayerBtn() {
    const btn = document.createElement('button');
    btn.id = PLAYER_BTN_ID;
    btn.type = 'button';
    btn.className = 'ytp-button';
    btn.title = 'Tải video';
    btn.setAttribute('aria-label', 'Tải video');
    btn.setAttribute('style', 'display:inline-flex;align-items:center;justify-content:center;width:48px;height:100%;padding:0;border:0;background:transparent;cursor:pointer;');
    btn.appendChild(createIcon(25, '#fff'));
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      download();
    });
    return btn;
  }

  function findControls() {
    return document.querySelector('#movie_player .ytp-right-controls') ||
           document.querySelector('.html5-video-player .ytp-right-controls');
  }

  function mountInPlayer() {
    const controls = findControls();
    if (!controls) return false;
    if (!playerBtn) playerBtn = createPlayerBtn();
    if (playerBtn.parentElement !== controls) controls.prepend(playerBtn);
    return true;
  }

  // Observer chỉ sống ngắn: tắt khi gắn xong, khi rời /watch, hoặc sau MOUNT_TIMEOUT_MS
  let mountObserver = null;
  let mountTimer = 0;

  function stopWaiting() {
    if (mountObserver) { mountObserver.disconnect(); mountObserver = null; }
    clearTimeout(mountTimer);
    mountTimer = 0;
  }

  function waitForControls() {
    if (mountInPlayer()) { stopWaiting(); return; }
    if (mountObserver) return;
    const tick = throttleRaf(function () {
      if (mountObserver && mountInPlayer()) stopWaiting();
    });
    mountObserver = new MutationObserver(tick);
    mountObserver.observe(document.body || document.documentElement, { childList: true, subtree: true });
    mountTimer = setTimeout(stopWaiting, MOUNT_TIMEOUT_MS);
  }

  /* ---------- Nút nổi (Shorts) ---------- */

  let floatBtn = null;
  let stylesAdded = false;

  function ensureFloat() {
    if (floatBtn && floatBtn.isConnected) return floatBtn;
    if (!stylesAdded) {
      addStyle(
        '#' + FLOAT_BTN_ID + '{position:fixed;z-index:2147483647;display:none;align-items:center;justify-content:center;' +
        'width:' + FLOAT_SIZE + 'px;height:' + FLOAT_SIZE + 'px;padding:0;border:0;border-radius:50%;' +
        'background:rgba(0,0,0,.4);cursor:pointer;transition:background .2s,box-shadow .2s;}' +
        '#' + FLOAT_BTN_ID + ':hover,#' + FLOAT_BTN_ID + ':focus-visible{background:rgba(0,0,0,.65);box-shadow:0 0 0 2px #fff;}'
      );
      stylesAdded = true;
    }
    if (!floatBtn) {
      floatBtn = document.createElement('button');
      floatBtn.id = FLOAT_BTN_ID;
      floatBtn.type = 'button';
      floatBtn.title = 'Tải video';
      floatBtn.setAttribute('aria-label', 'Tải video');
      floatBtn.appendChild(createIcon(25, '#fff'));
      floatBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        download();
      });
    }
    (document.body || document.documentElement).appendChild(floatBtn);
    return floatBtn;
  }

  function updateFloat() {
    if (pageKind() !== 'shorts') {
      if (floatBtn) floatBtn.style.display = 'none';
      return;
    }
    const video = document.querySelector('ytd-reel-video-renderer[is-active] video');
    const r = video && video.getBoundingClientRect();
    if (!r || r.width < 50 || r.height < 50) {
      if (floatBtn) floatBtn.style.display = 'none';
      return;
    }
    const btn = ensureFloat();
    const left = Math.max(5, Math.min(r.left + r.width / 2 - FLOAT_SIZE / 2, window.innerWidth - FLOAT_SIZE - 5));
    const top = Math.max(5, Math.min(r.top + FLOAT_OFFSET, window.innerHeight - FLOAT_SIZE - 5));
    btn.style.left = left + 'px';
    btn.style.top = top + 'px';
    btn.style.display = 'flex';
  }

  const scheduleUpdate = throttleRaf(updateFloat);

  // Shorts: chỉ theo dõi thay đổi thuộc tính is-active (đã lọc sẵn, rất nhẹ)
  let shortsObserver = null;

  function toggleShortsObserver(on) {
    if (on && !shortsObserver) {
      shortsObserver = new MutationObserver(scheduleUpdate);
      shortsObserver.observe(document.body || document.documentElement, {
        attributes: true, subtree: true, attributeFilter: ['is-active']
      });
    } else if (!on && shortsObserver) {
      shortsObserver.disconnect();
      shortsObserver = null;
    }
  }

  /* ---------- Điều phối ---------- */

  function sync() {
    const kind = pageKind();
    if (kind === 'watch') waitForControls();
    else stopWaiting();
    toggleShortsObserver(kind === 'shorts');
    updateFloat();
  }

  const scheduleSync = throttleRaf(sync);

  window.addEventListener('yt-navigate-finish', scheduleSync, true);
  window.addEventListener('popstate', scheduleSync, true);

  let settleTimer = 0;
  function onViewportChange() {
    if (pageKind() !== 'shorts') return;
    scheduleUpdate();
    clearTimeout(settleTimer);
    settleTimer = setTimeout(scheduleUpdate, 250);
  }
  window.addEventListener('scroll', onViewportChange, { capture: true, passive: true });
  window.addEventListener('resize', onViewportChange, { passive: true });

  sync();
})();