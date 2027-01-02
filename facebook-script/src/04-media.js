  let audioCtx = null;
  let masterGain = null;
  let limiter = null;
  const hookedVideos = new WeakSet();
  const hookedStreams = new WeakSet();
  const pipPauseBackup = new WeakMap();
  const holdState = { active: false, timer: 0, video: null, prevRate: 1 };

  const isMediaStream = (obj) => typeof MediaStream !== 'undefined' && obj instanceof MediaStream;
  const isMediaSourceOrBlob = (obj) => Boolean(obj) && (
    (typeof MediaSourceHandle !== 'undefined' && obj instanceof MediaSourceHandle)
    || (typeof MediaSource !== 'undefined' && obj instanceof MediaSource)
    || (typeof ManagedMediaSource !== 'undefined' && obj instanceof ManagedMediaSource)
    || (typeof Blob !== 'undefined' && obj instanceof Blob)
  );

  function ensureAudioContext() {
    if (!settings.volumeBoost) return null;
    if (audioCtx && audioCtx.state === 'closed') {
      audioCtx = null;
      masterGain = null;
      limiter = null;
    }
    if (audioCtx) return audioCtx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = settings.volumeBoost ? settings.volumeGain : 1;
      limiter = audioCtx.createDynamicsCompressor();
      limiter.threshold.value = -1;
      limiter.knee.value = 0;
      limiter.ratio.value = 20;
      limiter.attack.value = 0.003;
      limiter.release.value = 0.08;
      masterGain.connect(limiter);
      limiter.connect(audioCtx.destination);
      audioCtx.addEventListener('statechange', () => {
        if (audioCtx?.state === 'running') scanVideos();
      });
    } catch (err) {
      log('AudioContext lỗi:', err);
      return null;
    }
    return audioCtx;
  }

  function updateGainValue() {
    if (!masterGain) return;
    try { masterGain.gain.value = settings.volumeBoost ? settings.volumeGain : 1; } catch { /* ignore */ }
  }

  function isSafeAudioUrl(video, src) {
    if (!src) return false;
    if (src.startsWith('blob:') || src.startsWith('data:') || video.crossOrigin !== null) return true;
    try {
      return new URL(src, location.href).origin === location.origin;
    } catch {
      return false;
    }
  }

  function hookVideoAudio(video) {
    if (!settings.volumeBoost || !audioCtx || !masterGain || audioCtx.state !== 'running') return;
    const srcObj = video.srcObject;
    if (srcObj) {
      if (isMediaStream(srcObj) && !hookedStreams.has(srcObj)) {
        const tracks = srcObj.getAudioTracks();
        if (!tracks.length) return;
        try {
          const src = audioCtx.createMediaStreamSource(srcObj);
          src.connect(masterGain);
          hookedStreams.add(srcObj);
          video.muted = true;
        } catch (err) { log('MediaStream hook lỗi:', err); }
        return;
      }
      if (!isMediaSourceOrBlob(srcObj)) return;
    } else {
      const url = video.currentSrc || video.src;
      if (!isSafeAudioUrl(video, url)) return;
    }

    if (hookedVideos.has(video)) return;
    try {
      const src = audioCtx.createMediaElementSource(video);
      src.connect(masterGain);
      hookedVideos.add(video);
      log('Đã khuếch đại video:', srcObj ? srcObj.constructor?.name : 'media-url');
    } catch (err) {
      if (err?.name === 'InvalidStateError') hookedVideos.add(video);
      else log('MediaElement hook lỗi:', err);
    }
  }

  function scanVideos() {
    for (const v of document.querySelectorAll('video')) {
      if (settings.volumeBoost) hookVideoAudio(v);
      if (settings.keepSpeed && !holdState.active && Math.abs(v.playbackRate - settings.playbackSpeed) > 0.01) {
        v.playbackRate = settings.playbackSpeed;
      }
      if (settings.pauseOffscreen && !v.paused && document.pictureInPictureElement !== v && visibleArea(v) === 0) {
        v.pause();
      }
    }
  }

  function findActiveVideo() {
    const videos = [...document.querySelectorAll('video')];
    const playing = videos
      .filter((v) => !v.paused && !v.ended && v.readyState >= 1)
      .sort((a, b) => ((!b.muted && b.volume > 0) - (!a.muted && a.volume > 0)) || (visibleArea(b) - visibleArea(a)));
    if (playing[0]) return playing[0];
    return videos
      .filter((v) => v.readyState >= 1 && visibleArea(v) > 0)
      .sort((a, b) => visibleArea(b) - visibleArea(a))[0] || null;
  }

  async function togglePiP() {
    try {
      if (!document.pictureInPictureEnabled) {
        showToast(tr('Trình duyệt không hỗ trợ PiP.', 'Browser does not support PiP.'));
        return;
      }
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        return;
      }
      const video = findActiveVideo();
      if (!video) {
        showToast(tr('Không tìm thấy video đang hiển thị.', 'No visible video found.'));
        return;
      }
      if (video.disablePictureInPicture) video.disablePictureInPicture = false;
      if (video.paused) await video.play().catch(() => {});
      await video.requestPictureInPicture();
    } catch (err) {
      showToast(tr('Không bật được PiP: ', 'Could not enable PiP: ') + (err?.name || tr('lỗi', 'error')));
    }
  }

  document.addEventListener('enterpictureinpicture', (ev) => {
    const v = ev.target;
    if (!(v instanceof HTMLVideoElement) || pipPauseBackup.has(v)) return;
    const orig = v.pause;
    pipPauseBackup.set(v, Object.getOwnPropertyDescriptor(v, 'pause') ?? null);
    v.pause = function (...args) {
      if (document.pictureInPictureElement === this && (document.hidden || visibleArea(this) === 0)) return;
      return orig.apply(this, args);
    };
  }, true);

  document.addEventListener('leavepictureinpicture', (ev) => {
    const v = ev.target;
    if (!pipPauseBackup.has(v)) return;
    const own = pipPauseBackup.get(v);
    pipPauseBackup.delete(v);
    if (own) Object.defineProperty(v, 'pause', own);
    else delete v.pause;
  }, true);

  // Giữ chuột trên Reels để tua 2x
  function clearHold() {
    clearTimeout(holdState.timer);
    if (holdState.active && holdState.video) {
      holdState.video.playbackRate = holdState.prevRate;
    }
    holdState.active = false;
    holdState.video = null;
  }

  window.addEventListener('pointerdown', (ev) => {
    if (settings.volumeBoost) {
      const c = ensureAudioContext();
      if (c && c.state !== 'running') c.resume().catch(() => {});
    }
    if (!settings.holdReel2x || ev.button !== 0 || !location.pathname.startsWith('/reel')) return;
    if (ev.target === uiHost || ev.target === navSlot || ev.target === leftToggleSlot || ev.target?.closest?.('[data-pan-dl]') || backdrop?.classList.contains('open')) return;
    if (ev.target?.closest?.('a, button, input, [role="button"], [role="slider"]')) return;
    const v = findActiveVideo();
    if (!v || v.paused) return;
    clearHold();
    holdState.timer = setTimeout(() => {
      holdState.active = true;
      holdState.video = v;
      holdState.prevRate = v.playbackRate;
      v.playbackRate = 2;
      showToast(tr('Đang phát 2x', 'Playing at 2x'));
    }, 300);
  }, { capture: true, passive: true });
  window.addEventListener('pointerup', clearHold, { capture: true, passive: true });
  window.addEventListener('pointercancel', clearHold, { capture: true, passive: true });
  window.addEventListener('blur', clearHold);
  window.addEventListener('contextmenu', clearHold, true);

  // Nút tải Video / Reels qua fsave.net (chỉ đặt ở thanh Like/Bình luận/Chia sẻ dưới video Bảng tin & cột nút bên phải Reels)
  const DL_LIKE_RE = /^(?:(?:bày tỏ cảm xúc|react(?:\s+with)?|gỡ|remove)\s+)?(?:thích|like|love|yêu thích|haha|wow|sad|buồn|angry|phẫn nộ|care|thương thương)(?:[\s,:]|$)/i;
  const DL_COMMENT_RE = /^(?:bình luận|comment)(?:[\s,:]|$)/i;
  const DL_SHARE_RE = /^(?:chia sẻ|share)(?:[\s,:]|$)/i;
  const DL_MORE_RE = /^(?:lựa chọn khác|more(?: options)?)$/i;
  const fbidCache = new WeakMap();

  function findVideoFbid(video) {
    const src = video.currentSrc || video.src || '';
    const cached = fbidCache.get(video);
    if (cached && cached.src === src) return cached.id;

    let id = null;
    try {
      const pageWin = typeof unsafeWindow !== 'undefined' && unsafeWindow ? unsafeWindow : window;
      const pageDoc = pageWin.document || document;
      const mount = pageDoc.querySelector('[id^="mount_"]');
      const key = mount && Object.keys(mount).find((k) => k.startsWith('__reactContainer$'));
      if (key) {
        const stack = [mount[key]];
        let visited = 0;
        while (stack.length && visited < 60000) {
          const fiber = stack.pop();
          visited++;
          if (!fiber) continue;
          const sn = fiber.stateNode;
          if (sn && sn.tagName === 'VIDEO' && (sn === video || video.isSameNode?.(sn))) {
            let cur = fiber.return;
            for (let i = 0; i < 6 && cur; i++, cur = cur.return) {
              const vid = cur.memoizedProps?.coreVideoPlayerMetaData?.videoFBID;
              if (vid) { id = String(vid); break; }
            }
            break;
          }
          if (fiber.sibling) stack.push(fiber.sibling);
          if (fiber.child) stack.push(fiber.child);
        }
      }
    } catch (err) { log('Fiber lookup lỗi:', err); }

    fbidCache.set(video, { src, id });
    return id;
  }

  function findVideoLinkUrl(video) {
    let cur = video.parentElement;
    for (let i = 0; i < 10 && cur; i++, cur = cur.parentElement) {
      if (cur.matches?.('[role="main"], body')) break;
      const link = cur.querySelector?.('a[href*="/reel/"], a[href*="/videos/"], a[href*="/watch/?"]');
      const href = link?.getAttribute('href') || '';
      const rm = href.match(/\/reel\/(\d+)/);
      if (rm) return `https://www.facebook.com/reel/${rm[1]}/`;
      const vm = href.match(/\/videos\/(?:[^/?#]+\/)?(\d+)/);
      if (vm) return `https://www.facebook.com/watch/?v=${vm[1]}`;
      const wm = href.match(/\/watch\/?\?[^#]*\bv=(\d+)/);
      if (wm) return `https://www.facebook.com/watch/?v=${wm[1]}`;
      if (cur.matches?.('[aria-posinset]')) break;
    }
    return null;
  }

  function getVideoDownloadUrl(video) {
    if (!video) return null;
    const isReelPage = location.pathname.startsWith('/reel/');
    const id = findVideoFbid(video);
    if (id) {
      if (isReelPage) return `https://www.facebook.com/reel/${id}/`;
      const post = video.closest?.('[aria-posinset]');
      if (post?.querySelector?.(`a[href*="/reel/${id}"]`)) {
        return `https://www.facebook.com/reel/${id}/`;
      }
      return `https://www.facebook.com/watch/?v=${id}`;
    }

    const fromLink = findVideoLinkUrl(video);
    if (fromLink) return fromLink;

    const rPath = location.pathname.match(/^\/reel\/(\d+)/);
    if (rPath) return `https://www.facebook.com/reel/${rPath[1]}/`;
    if (location.pathname === '/watch') {
      const v = new URLSearchParams(location.search).get('v');
      if (v && /^\d+$/.test(v)) return `https://www.facebook.com/watch/?v=${v}`;
    }
    const vPath = location.pathname.match(/\/videos\/(?:[^/]+\/)?(\d+)/);
    if (vPath) return `https://www.facebook.com/watch/?v=${vPath[1]}`;
    return null;
  }

  function openFsaveDownload(video) {
    const videoUrl = getVideoDownloadUrl(video);
    if (!videoUrl) {
      showToast(tr('Không lấy được link video này.', 'Could not get this video link.'));
      return;
    }
    const target = `https://fsave.net/${getLang() === 'en' ? 'en' : 'vi'}#url=${encodeURIComponent(videoUrl)}`;
    log('Tải qua fsave.net:', videoUrl);
    try {
      if (typeof GM_openInTab === 'function') {
        GM_openInTab(target, { active: true, insert: true, setParent: true });
        return;
      }
    } catch { /* fallback */ }
    window.open(target, '_blank', 'noopener');
  }

  function downloadIconSvg(size) {
    const svg = svgEl('svg', {
      viewBox: '0 0 24 24', width: size, height: size,
      fill: 'none', stroke: 'currentColor', 'stroke-width': 2,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true'
    });
    svg.append(
      svgEl('path', { d: 'M12 3v12m0 0-4.5-4.5M12 15l4.5-4.5' }),
      svgEl('path', { d: 'M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2' })
    );
    return svg;
  }

  function createDlItem(kind, getVideo) {
    const label = tr('Tải video (fsave.net)', 'Download video (fsave.net)');
    const btn = el('button', {
      type: 'button',
      title: label,
      'aria-label': label,
      onclick: (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        openFsaveDownload(getVideo());
      }
    }, downloadIconSvg(kind === 'reel' ? 24 : 20));
    return el('div', { dataset: { panDl: kind } }, btn);
  }

  function hasActionBtn(container, re) {
    for (const b of container.querySelectorAll('[role="button"][aria-label]')) {
      if (b.closest('[role="toolbar"]')) continue;
      if (re.test(b.getAttribute('aria-label') || '')) return true;
    }
    return false;
  }

  function findFeedVideoBar(post) {
    for (const shareBtn of post.querySelectorAll('[role="button"][aria-label]')) {
      if (shareBtn.closest('[aria-posinset]') !== post) continue;
      if (!DL_SHARE_RE.test(shareBtn.getAttribute('aria-label') || '')) continue;
      let cur = shareBtn.parentElement;
      for (let i = 0; i < 6 && cur && cur !== post; i++, cur = cur.parentElement) {
        if (getComputedStyle(cur).flexDirection !== 'row') continue;
        if (cur.children.length < 3) continue;
        if (!hasActionBtn(cur, DL_LIKE_RE) || !hasActionBtn(cur, DL_COMMENT_RE)) continue;
        let shareWrap = shareBtn;
        while (shareWrap.parentElement && shareWrap.parentElement !== cur) shareWrap = shareWrap.parentElement;
        if (shareWrap.parentElement === cur) return { bar: cur, shareWrap };
      }
    }
    return null;
  }

  function findReelVideoFromCol(col) {
    let cur = col.parentElement;
    for (let i = 0; i < 10 && cur && cur !== document.body; i++, cur = cur.parentElement) {
      const vids = cur.querySelectorAll('video');
      if (vids.length === 1) return vids[0];
      if (vids.length > 1) break;
    }
    return null;
  }

  function removeDownloadButtons() {
    for (const node of document.querySelectorAll('[data-pan-dl]')) node.remove();
  }

  function refreshDownloadButtonLabels() {
    const label = tr('Tải video (fsave.net)', 'Download video (fsave.net)');
    for (const btn of document.querySelectorAll('[data-pan-dl] button')) {
      btn.title = label;
      btn.setAttribute('aria-label', label);
    }
  }

  function syncDownloadButtons() {
    if (!settings.downloadButton) {
      removeDownloadButtons();
      return;
    }

    // 1. Thanh Like / Bình luận / Chia sẻ dưới bài video Bảng tin
    for (const post of document.querySelectorAll('[aria-posinset]:not([data-pan-hidden])')) {
      if (!post.querySelector('video')) {
        post.querySelector('[data-pan-dl="feed"]')?.remove();
        continue;
      }
      if (post.querySelector('[data-pan-dl="feed"]')) continue;
      const found = findFeedVideoBar(post);
      if (!found) continue;
      const item = createDlItem('feed', () => post.querySelector('video'));
      found.bar.insertBefore(item, found.shareWrap.nextSibling);
    }

    // 2. Cột nút dọc bên phải trên trang Reels
    if (!location.pathname.startsWith('/reel/')) return;
    for (const moreBtn of document.querySelectorAll('[role="button"][aria-label]')) {
      if (moreBtn.closest('[role="banner"]')) continue;
      if (!DL_MORE_RE.test(moreBtn.getAttribute('aria-label') || '')) continue;
      let cur = moreBtn.parentElement;
      for (let i = 0; i < 5 && cur && cur !== document.body; i++, cur = cur.parentElement) {
        if (getComputedStyle(cur).flexDirection !== 'column') continue;
        if (cur.children.length < 4) continue;
        if (!hasActionBtn(cur, DL_LIKE_RE) || !hasActionBtn(cur, DL_COMMENT_RE) || !hasActionBtn(cur, DL_SHARE_RE)) continue;
        if (cur.getBoundingClientRect().height <= 0) break;
        if (cur.querySelector('[data-pan-dl="reel"]')) break;
        const col = cur;
        col.appendChild(createDlItem('reel', () => findReelVideoFromCol(col) || findActiveVideo()));
        break;
      }
    }
  }
