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
    if (ev.target === uiHost || ev.target === navSlot || ev.target === leftToggleSlot || backdrop?.classList.contains('open')) return;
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
