  const styleTag = document.createElement('style');
  styleTag.id = 'pan-fb-adv-style';

  function buildPageCss() {
    const rules = [
      // Ẩn bài viết đã lọc
      '[data-pan-hidden] { display: none !important; }',
      // Nút tải Video & Reels gắn thẳng vào thanh hành động
      '[data-pan-dl="feed"] { display: flex; flex: 0 0 auto; align-items: center; box-sizing: border-box; padding: 6px 0; height: 44px; }',
      '[data-pan-dl="feed"] button { display: inline-flex; align-items: center; justify-content: center; height: 32px; padding: 0 10px; border: 0; border-radius: 6px; background: transparent; color: var(--secondary-icon, #b0b3b8); cursor: pointer; }',
      '[data-pan-dl="feed"] button:hover, [data-pan-dl="feed"] button:focus-visible { background: rgba(255, 255, 255, 0.1); outline: none; }',
      '[data-pan-dl="reel"] { display: flex; flex-direction: column; flex: 0 0 auto; align-items: center; justify-content: center; width: 48px; height: 48px; }',
      '[data-pan-dl="reel"] button { display: flex; align-items: center; justify-content: center; width: 48px; height: 48px; padding: 0; border: 0; border-radius: 50%; background: transparent; color: #ffffff; cursor: pointer; }',
      '[data-pan-dl="reel"] button:hover, [data-pan-dl="reel"] button:focus-visible { background: rgba(255, 255, 255, 0.14); outline: none; }'
    ];

    if (settings.amoledDark) {
      rules.push(`.__fb-dark-mode {
        --web-wash: #000000 !important;
        --wash: #000000 !important;
        --surface-background: #000000 !important;
        --card-background: #000000 !important;
        --nav-bar-background: #000000 !important;
        --messenger-card-background: #000000 !important;
        --card-background-flat: #121212 !important;
        --comment-background: #121212 !important;
        --input-background: #121212 !important;
        --popover-background: #181818 !important;
      }`);
    }

    if (settings.hideActiveDots) {
      rules.push('svg circle[fill="#31a24c" i], [aria-label="Đang hoạt động" i][role="img"], [aria-label="Active Now" i][role="img"], [data-pan-active-dot] { opacity: 0 !important; pointer-events: none !important; }');
    }

    if (settings.hideTabBadges) {
      rules.push('[role="banner"] a span[aria-label*="chưa đọc" i], [role="banner"] a span[aria-label*="unread" i] { display: none !important; }');
    }

    if (settings.noTransitions) {
      rules.push('*, *::before, *::after { transition-duration: 0.001ms !important; animation-duration: 0.001ms !important; scroll-behavior: auto !important; }');
    }

    if (settings.screenshotMode) {
      rules.push(`
        svg:has(image):not(a[href*="/games/"] svg, a[href*="/gaming/"] svg, a[href*="/play/"] svg, a[href*="apps.facebook.com"] svg),
        img[data-imgperflogname="profileCoverPhoto"],
        [role="gridcell"] a[href*="/messages/"] img,
        [role="gridcell"] a[href*="/stories/"] img { filter: blur(8px) !important; }
        [data-ad-rendering-role="profile_name"],
        [data-pan-blur],
        a[href*="/user/"],
        a[href*="profile.php"],
        a[href*="/people/"],
        [role="main"] h1,
        [aria-posinset] :is(h2, h3, h4) a[href*="/groups/"],
        :is([role="navigation"][aria-label="Lối tắt" i], [role="navigation"][aria-label="Shortcuts" i], [role="dialog"], [role="menu"]) :is(a[role="link"], [role="button"]):has(svg image):not([href*="/games/"], [href*="/gaming/"], [href*="/play/"], [href*="apps.facebook.com"]) span,
        [role="gridcell"] a[href*="/messages/"] span[dir="auto"],
        [role="gridcell"] a[href*="/stories/"] span[dir="auto"],
        [role="region"][aria-label="Tin"] a[href*="/stories/"] span,
        [role="region"][aria-label="Stories"] a[href*="/stories/"] span { filter: blur(5px) !important; }
      `);
    }

    if (settings.hideStories) {
      rules.push('[aria-label="Tin"], [aria-label="Stories"], [role="region"][aria-label="Stories"], [role="region"][aria-label="Tin"] { display: none !important; }');
    }

    if (settings.hideMetaPromos) {
      rules.push(`
        a[href*="meta.ai"], a[href*="ai.meta.com"], a[href*="/ad_center/"], a[href*="business.facebook.com"],
        [role="navigation"] li:has(a[href*="meta.ai"]):not(:has(ul)),
        [role="navigation"] li:has(a[href*="ai.meta.com"]):not(:has(ul)),
        [role="navigation"] li:has(a[href*="/ad_center/"]):not(:has(ul)),
        [role="navigation"] li:has(a[href*="business.facebook.com"]):not(:has(ul)) { display: none !important; }
      `);
    }

    if (settings.widerFeed && isHomePage()) {
      const w = settings.feedWidth === 'full' ? '100%' : `${settings.feedWidth}px`;
      rules.push(`
        [data-pan-wide] { box-sizing: border-box !important; width: ${w} !important; max-width: 100% !important; }
        [data-pan-wide-fill] { width: auto !important; max-width: 100% !important; }
        [data-pan-folded] { flex: 0 0 0px !important; width: 0 !important; min-width: 0 !important; max-width: 0 !important; margin: 0 !important; padding: 0 !important; border: 0 !important; overflow: hidden !important; }
      `);
    }

    if (settings.keepControls) {
      rules.push('video ~ div { opacity: 1 !important; visibility: visible !important; }');
    }

    if (settings.collapsibleLeftSidebar) {
      rules.push(`
        [data-pan-header-shifted] { left: 56px !important; }
        [data-pan-left-sidebar] {
          transition: width .15s ease, min-width .15s ease, max-width .15s ease, flex-basis .15s ease !important;
        }
        [data-pan-left-collapsed] {
          flex: 0 0 68px !important;
          width: 68px !important;
          min-width: 68px !important;
          max-width: 68px !important;
        }
        [data-pan-left-collapsed] :is(h3, footer, [role="contentinfo"]) {
          display: none !important;
        }
        [data-pan-left-collapsed] div:has(h3):not(:has(ul)):not(:has(a)):not(:has([role="separator"])) {
          display: none !important;
        }
        [data-pan-left-collapsed] [role="separator"] {
          margin: 8px 12px !important;
          width: auto !important;
        }
        [data-pan-left-collapsed] div:has(> a[role="link"], > [role="button"]) {
          padding-left: 0 !important;
          padding-right: 0 !important;
          justify-content: center !important;
        }
        [data-pan-left-collapsed] :is(a[role="link"], [role="button"]) {
          width: 52px !important;
          min-width: 52px !important;
          max-width: 52px !important;
          margin: 0 auto !important;
          display: flex !important;
          justify-content: center !important;
          align-items: center !important;
          position: relative !important;
        }
        [data-pan-left-collapsed] :is(a[role="link"], [role="button"]) > div:first-child {
          margin: 0 !important;
          padding: 0 !important;
          width: auto !important;
          justify-content: center !important;
        }
        [data-pan-left-collapsed] :is(a[role="link"], [role="button"]) > div:first-child > div:first-child {
          width: auto !important;
          justify-content: center !important;
        }
        [data-pan-left-collapsed] :is(a[role="link"], [role="button"]) > div:first-child > div:first-child > div:first-child {
          width: auto !important;
          padding: 6px 0 !important;
          margin: 0 !important;
          justify-content: center !important;
        }
        [data-pan-left-collapsed] :is(a[role="link"], [role="button"]) > div:first-child > div:first-child > div:nth-child(2) {
          display: none !important;
        }
      `);
    }

    if (settings.hideRightSidebar) {
      rules.push('#right_rail_container[role="complementary"]:not(:has([contenteditable="true"][role="textbox"])) { display: none !important; }');
    }

    const logoSrc = FB_LOGO_MAP[settings.fbLogo];
    if (logoSrc) {
      rules.push(`
        a[aria-label="Facebook"]:has(> svg[viewBox="0 0 36 36"]) {
          background: url("${logoSrc}") center / 40px 40px no-repeat !important;
        }
        a[aria-label="Facebook"] > svg[viewBox="0 0 36 36"] { opacity: 0 !important; }
      `);
    }

    if (settings.customCss.trim()) {
      rules.push(settings.customCss);
    }

    return rules.join('\n');
  }

  function applyFavicon() {
    const link = document.querySelector('link[rel*="icon" i]');
    if (!link) return;
    if (!link.hasAttribute('data-pan-orig-href')) {
      link.setAttribute('data-pan-orig-href', link.getAttribute('href') || '');
      link.setAttribute('data-pan-orig-default', link.getAttribute('data-default-icon') || '');
      link.setAttribute('data-pan-orig-badged', link.getAttribute('data-badged-icon') || '');
    }
    const logoSrc = FB_LOGO_MAP[settings.fbLogo];
    const targetHref = logoSrc || link.getAttribute('data-pan-orig-href');
    const targetDef = logoSrc || link.getAttribute('data-pan-orig-default');
    const targetBadged = logoSrc || link.getAttribute('data-pan-orig-badged');
    if (link.getAttribute('href') !== targetHref) link.setAttribute('href', targetHref);
    if (link.getAttribute('data-default-icon') !== targetDef) link.setAttribute('data-default-icon', targetDef);
    if (link.getAttribute('data-badged-icon') !== targetBadged) link.setAttribute('data-badged-icon', targetBadged);
  }

  function applyPageCss() {
    const css = buildPageCss();
    if (styleTag.textContent !== css) styleTag.textContent = css;
    if (!styleTag.isConnected) (document.head || document.documentElement)?.append(styleTag);
    applyFavicon();
  }

  applyPageCss();
