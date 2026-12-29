// ==UserScript==
// @name         Facebook Advanced
// @namespace    https://www.facebook.com/S.A.C.L.B9F
// @version      1.3.2
// @description  Chặn quảng cáo/gợi ý/AI rác, khuếch đại âm lượng, PiP, mở rộng bình luận, làm sạch liên kết,...
// @author       Pan
// @match        https://www.facebook.com/*
// @match        https://web.facebook.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=facebook.com
// @run-at       document-start
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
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
