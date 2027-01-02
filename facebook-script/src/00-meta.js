// ==UserScript==
// @name         Facebook Advanced
// @namespace    https://github.com/Sang-gg
// @version      1.3.6
// @description     Chặn quảng cáo/gợi ý/AI rác, khuếch đại âm lượng, PiP, mở rộng bình luận, làm sạch liên kết,...
// @description:en  Block ads/suggested/AI posts, boost volume, PiP, auto-expand comments, clean links, and more.
// @author       Pan
// @match        https://www.facebook.com/*
// @match        https://web.facebook.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=facebook.com
// @run-at       document-start
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_openInTab
// @grant        unsafeWindow
// @updateURL    https://raw.githubusercontent.com/Sang-gg/web-script/main/facebook-script/facebook-advanced.user.js
// @downloadURL  https://raw.githubusercontent.com/Sang-gg/web-script/main/facebook-script/facebook-advanced.user.js
// @noframes
// ==/UserScript==

(() => {
  'use strict';

  // Ngăn khởi tạo trùng trong cùng một trang.
  const INSTANCE = Symbol.for('panx.fb-advanced');
  if (window[INSTANCE]) return;
  window[INSTANCE] = true;

  const VERSION = '1.3.6';
