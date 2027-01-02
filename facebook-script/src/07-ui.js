  let uiHost = null;
  let navSlot = null;
  let leftToggleSlot = null;
  let leftToggleBtn = null;
  let shadow = null;
  let backdrop = null;
  let contentBox = null;
  let navBox = null;
  let fabBadge = null;
  let navBtn = null;
  let searchInput = null;
  let closeBtn = null;
  let ftrHint = null;
  let toastBox = null;
  let toastTimer = 0;
  let leftSidebarActive = false;
  let activeTab = 'feed';
  let searchQuery = '';

  const TABS = [
    { id: 'feed', icon: '◈', label: { vi: 'Bảng tin', en: 'Feed' } },
    { id: 'video', icon: '▸', label: { vi: 'Video & Âm', en: 'Video & Audio' } },
    { id: 'privacy', icon: '◇', label: { vi: 'Riêng tư', en: 'Privacy' } },
    { id: 'appearance', icon: '◐', label: { vi: 'Giao diện', en: 'Appearance' } },
    { id: 'system', icon: '≡', label: { vi: 'Thống kê', en: 'System' } }
  ];

  const STAT_ITEMS = [
    ['sponsored', 't-explosive', 'Quảng cáo', 'Sponsored'],
    ['suggested', 't-piercing', 'Gợi ý', 'Suggested'],
    ['pymk', 't-mystic', 'Gợi ý kết bạn', 'PYMK'],
    ['reels', 't-mystic', 'Dải Reels', 'Reels row'],
    ['ai', 't-sonic', 'Bài AI', 'AI posts'],
    ['keyword', 't-success', 'Từ khóa', 'Keywords']
  ];

  const FEED_WIDTHS = ['800', '900', '1000', '1200', '1400'];

  function findTopNavContainer() {
    const messengerBtn = document.querySelector('[role="banner"] [role="button"][aria-label*="Messenger" i]');
    const byMessenger = messengerBtn?.closest?.('[role="navigation"]');
    if (byMessenger) return byMessenger;
    return document.querySelector('[role="banner"] [role="navigation"][aria-label*="Cài đặt và kiểm soát" i], [role="banner"] [role="navigation"][aria-label*="Account Controls" i]') || null;
  }

  function mountNavButton() {
    const nav = findTopNavContainer();
    if (!nav) return;
    if (navSlot?.isConnected && navSlot.parentElement === nav) return;
    if (!navSlot) {
      navSlot = document.createElement('div');
      navSlot.id = 'pan-fb-adv-nav-slot';
      navSlot.style.cssText = 'display:flex;align-items:center;height:56px;margin-right:8px;flex:0 0 auto;';
      const navShadow = navSlot.attachShadow({ mode: 'open' });
      fabBadge = el('span', { class: 'nav-badge', style: 'display:none', text: '0' });
      navBtn = el('button', {
        type: 'button',
        class: 'nav-btn',
        title: 'Facebook Advanced',
        'aria-label': tr('Mở cài đặt Facebook Advanced', 'Open Facebook Advanced settings'),
        onclick: (ev) => {
          ev.stopPropagation();
          togglePanel();
        }
      }, gearSvg(24), fabBadge);
      navShadow.append(el('style', { text: NAV_BTN_CSS }), navBtn);
    }
    nav.prepend(navSlot);
    updateBadge();
  }

  function findLeftSidebar() {
    return document.querySelector('[role="navigation"][aria-label="Lối tắt" i], [role="navigation"][aria-label="Shortcuts" i]');
  }

  function clearLeftSidebarUi() {
    if (!leftSidebarActive && !leftToggleSlot) return;
    document.querySelectorAll('[data-pan-header-shifted]').forEach((n) => n.removeAttribute('data-pan-header-shifted'));
    document.querySelectorAll('[data-pan-left-collapsed]').forEach((n) => n.removeAttribute('data-pan-left-collapsed'));
    document.querySelectorAll('[data-pan-left-sidebar]').forEach((n) => n.removeAttribute('data-pan-left-sidebar'));
    document.querySelectorAll('[data-pan-left-title]').forEach((n) => {
      n.removeAttribute('title');
      n.removeAttribute('data-pan-left-title');
    });
    if (leftToggleSlot) leftToggleSlot.style.display = 'none';
    leftSidebarActive = false;
  }

  function syncLeftSidebar() {
    const leftNav = settings.collapsibleLeftSidebar ? findLeftSidebar() : null;
    if (!leftNav) {
      clearLeftSidebarUi();
      return;
    }

    const logoWrap = document.querySelector('[role="banner"] a[aria-label="Facebook"]')?.closest?.('[role="banner"] > div');
    const searchWrap = document.querySelector('[role="banner"] input[role="combobox"]')?.closest?.('[role="banner"] > div');
    if (!logoWrap || !searchWrap) {
      clearLeftSidebarUi();
      return;
    }

    for (const old of document.querySelectorAll('[data-pan-header-shifted]')) {
      if (old !== logoWrap && old !== searchWrap) old.removeAttribute('data-pan-header-shifted');
    }
    logoWrap.setAttribute('data-pan-header-shifted', '');
    searchWrap.setAttribute('data-pan-header-shifted', '');

    if (!leftToggleSlot) {
      leftToggleSlot = document.createElement('div');
      leftToggleSlot.id = 'pan-fb-adv-left-toggle';
      leftToggleSlot.style.cssText = 'position:fixed;top:8px;left:16px;width:40px;height:40px;z-index:3;display:flex;align-items:center;justify-content:center;';
      const tShadow = leftToggleSlot.attachShadow({ mode: 'open' });
      leftToggleBtn = el('button', {
        type: 'button',
        class: 'left-toggle-btn',
        onclick: (ev) => {
          ev.stopPropagation();
          saveSettings({ leftSidebarCollapsed: !settings.leftSidebarCollapsed });
          syncLeftSidebar();
        }
      }, hamburgerSvg());
      tShadow.append(el('style', { text: LEFT_TOGGLE_CSS }), leftToggleBtn);
    }
    if (!leftToggleSlot.isConnected) document.body?.append(leftToggleSlot);
    leftToggleSlot.style.display = 'flex';
    leftSidebarActive = true;

    const collapsed = Boolean(settings.leftSidebarCollapsed);
    leftNav.setAttribute('data-pan-left-sidebar', '');
    if (collapsed) leftNav.setAttribute('data-pan-left-collapsed', '');
    else leftNav.removeAttribute('data-pan-left-collapsed');

    if (leftToggleBtn) {
      const label = collapsed
        ? tr('Mở rộng thanh bên trái', 'Expand left sidebar')
        : tr('Thu gọn thanh bên trái', 'Collapse left sidebar');
      leftToggleBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      leftToggleBtn.setAttribute('aria-label', label);
      leftToggleBtn.setAttribute('title', label);
    }

    // Thêm tooltip tên mục khi thu gọn chỉ còn icon
    for (const item of leftNav.querySelectorAll('a[role="link"], [role="button"]')) {
      if (item.closest('footer, [role="contentinfo"]')) continue;
      if (collapsed) {
        if (!item.getAttribute('title')) {
          const text = (item.textContent || '').replace(/\s+/g, ' ').trim();
          if (text) {
            item.setAttribute('title', text);
            item.setAttribute('data-pan-left-title', '');
          }
        }
      } else if (item.hasAttribute('data-pan-left-title')) {
        item.removeAttribute('title');
        item.removeAttribute('data-pan-left-title');
      }
    }
  }

  function showToast(msg, ms = 2200) {
    if (!toastBox) return;
    toastBox.textContent = msg;
    toastBox.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastBox?.classList.remove('show'), ms);
  }

  function updateBadge() {
    if (!fabBadge) return;
    const n = totalHidden();
    fabBadge.textContent = String(n);
    fabBadge.style.display = n > 0 ? 'inline-block' : 'none';
  }

  const section = (vi, en) => el('div', { class: 'section-title', text: tr(vi, en) });

  function settingCard(title, desc, control, col = false, searchText = `${title} ${desc}`) {
    return el('div', { class: col ? 'card col' : 'card', dataset: { search: searchText.toLowerCase() } },
      el('div', { class: 'meta' },
        el('div', { class: 'title', text: title }),
        el('div', { class: 'desc', text: desc })
      ),
      control
    );
  }

  function toggleCard(key, title, desc, onChange) {
    const id = `pan-fb-adv-${key}`;
    const input = el('input', {
      id,
      name: id,
      type: 'checkbox',
      'aria-label': title,
      checked: settings[key],
      onchange: () => {
        saveSettings({ [key]: input.checked });
        onChange?.(input.checked);
      }
    });
    return settingCard(title, desc, el('label', { class: 'switch' }, input, el('span', { class: 'slider' })));
  }

  function selectCard(key, title, desc, choices, onChange) {
    const id = `pan-fb-adv-${key}`;
    const sel = el('select', {
      id,
      name: id,
      'aria-label': title,
      onchange: () => {
        saveSettings({ [key]: sel.value });
        onChange?.(sel.value);
      }
    }, choices.map((c) => el('option', { value: c.value, selected: settings[key] === c.value, text: c.label })));
    return settingCard(title, desc, sel);
  }

  function rangeCard(key, title, desc, min, max, step, fmt) {
    const id = `pan-fb-adv-${key}`;
    const readout = el('span', { text: fmt(settings[key]), style: 'min-width:44px;text-align:right;font-weight:800;color:var(--piercing)' });
    const slider = el('input', {
      id,
      name: id,
      'aria-label': title,
      type: 'range', min: String(min), max: String(max), step: String(step), value: String(settings[key]),
      oninput: () => {
        const val = Number(slider.value);
        readout.textContent = fmt(val);
        saveSettings({ [key]: val });
      }
    });
    return settingCard(title, desc, el('div', { class: 'row' }, slider, readout));
  }

  function textareaCard(key, id, title, desc, ariaLabel, placeholder, searchText, onChange) {
    return settingCard(title, desc, el('textarea', {
      id,
      name: id,
      'aria-label': ariaLabel,
      placeholder,
      value: settings[key],
      onchange: (ev) => onChange(ev.target.value)
    }), true, searchText);
  }

  function fbDefaultLogoSvg() {
    const svg = svgEl('svg', { viewBox: '0 0 36 36', width: 40, height: 40, fill: 'none', 'aria-hidden': 'true' });
    svg.append(
      svgEl('path', { fill: '#0866FF', d: FB_CIRCLE_PATH }),
      svgEl('path', { fill: '#FFFFFF', d: FB_F_PATH })
    );
    return svg;
  }

  function logoPickerCard() {
    const items = [
      { id: 'default', label: tr('Mặc định', 'Default'), preview: fbDefaultLogoSvg() },
      ...FB_LOGOS.map((l) => ({
        id: l.id,
        label: tr(l.vi, l.en),
        preview: el('img', { src: l.src, alt: '' })
      }))
    ];
    const grid = el('div', { class: 'logo-grid', role: 'group', 'aria-label': tr('Chọn logo Facebook', 'Choose Facebook logo') });
    for (const item of items) {
      const active = settings.fbLogo === item.id;
      const btn = el('button', {
        type: 'button',
        class: `logo-opt${active ? ' active' : ''}`,
        dataset: { logo: item.id },
        'aria-pressed': active ? 'true' : 'false',
        title: item.label,
        onclick: () => {
          saveSettings({ fbLogo: item.id });
          for (const b of grid.querySelectorAll('.logo-opt')) {
            const on = b.dataset.logo === item.id;
            b.classList.toggle('active', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
          }
        }
      }, item.preview, el('span', { text: item.label }));
      grid.append(btn);
    }
    return settingCard(
      tr('Logo Facebook', 'Facebook logo'),
      tr('Đổi logo góc trên bên trái (Trang chủ & Reels) và favicon tab trình duyệt.', 'Change the top-left logo (Home & Reels) and browser tab favicon.'),
      grid,
      true,
      'logo facebook icon favicon biểu tượng'
    );
  }

  const TAB_BUILDERS = {
    feed: () => [
      section('Dọn rác Bảng tin', 'Clean up Feed'),
      toggleCard('hideSponsored',
        tr('Ẩn bài viết Được tài trợ', 'Hide Sponsored posts'),
        tr('Phát hiện và ẩn quảng cáo theo nhãn song ngữ Việt/Anh.', 'Detect and hide ads using Vietnamese/English labels.'),
        () => resetHiddenPosts()),
      toggleCard('hideSuggested',
        tr('Ẩn bài viết Gợi ý cho bạn', 'Hide Suggested posts'),
        tr('Ẩn các bài Facebook tự chèn từ trang/nhóm chưa theo dõi.', 'Hide posts inserted from unfollowed pages/groups.'),
        () => resetHiddenPosts()),
      toggleCard('hidePymk',
        tr('Ẩn Những người bạn có thể biết', 'Hide People You May Know'),
        tr('Loại bỏ khung gợi ý kết bạn giữa Bảng tin.', 'Remove friend suggestion cards from the Feed.'),
        () => resetHiddenPosts()),
      toggleCard('hideReelsRow',
        tr('Ẩn hàng Reels trên Bảng tin', 'Hide Reels row in Feed'),
        tr('Giấu các dải Reels xen giữa bài viết.', 'Hide Reels shelves between posts.'),
        () => resetHiddenPosts()),
      toggleCard('hideStories',
        tr('Ẩn thanh Tin (Stories)', 'Hide Stories bar'),
        tr('Ẩn hàng Tin ở đầu Trang chủ.', 'Hide the Stories row at the top of Home.')),
      toggleCard('hideAiPosts',
        tr('Ẩn bài viết gắn nhãn AI', 'Hide AI-labeled posts'),
        tr('Ẩn bài có nhãn "Được tạo bằng AI" / "AI info".', 'Hide posts labeled "AI info" / "Made with AI".'),
        () => resetHiddenPosts()),
      toggleCard('autoExpandPosts',
        tr('Tự động mở "Xem thêm" bài viết dài', 'Auto-expand long posts'),
        tr('Tự bấm mở rộng nội dung bài khi cuộn tới.', 'Automatically click "See more" as you scroll.')),
      section('Lọc tùy chỉnh & Độ rộng', 'Custom Filter & Width'),
      textareaCard('keywords', 'pan-fb-adv-keywords',
        tr('Ẩn theo từ khóa / regex (mỗi dòng 1 mục)', 'Hide by keyword / regex (one per line)'),
        tr('Dòng bắt đầu bằng # là ghi chú. Hỗ trợ regex dạng re:/pattern/i.', 'Lines starting with # are comments. Supports regex like re:/pattern/i.'),
        tr('Danh sách từ khóa hoặc regex cần ẩn', 'List of keywords or regex to hide'),
        tr('ví dụ:\nbán đất\nre:/tuyển ctv|việc nhẹ/i', 'example:\ncrypto\nre:/giveaway|spam/i'),
        'từ khóa regex chặn bài viết keyword filter',
        (val) => { saveSettings({ keywords: val }); resetHiddenPosts(); }),
      toggleCard('widerFeed',
        tr('Mở rộng Bảng tin Trang chủ', 'Wider Home Feed'),
        tr('Cho phép cột bài viết rộng hơn trên màn hình lớn.', 'Allow the post column to expand on large screens.')),
      selectCard('feedWidth',
        tr('Chiều rộng Bảng tin', 'Feed width'),
        tr('Áp dụng khi bật "Mở rộng Bảng tin Trang chủ".', 'Applies when "Wider Home Feed" is enabled.'),
        [
          ...FEED_WIDTHS.map((w) => ({ value: w, label: `${w} px` })),
          { value: 'full', label: tr('Toàn màn hình', 'Full width') }
        ])
    ],

    video: () => [
      section('Âm thanh (MediaSourceHandle Ready)', 'Audio (MediaSourceHandle Ready)'),
      toggleCard('volumeBoost',
        tr('Khuếch đại âm lượng vượt 100%', 'Boost volume above 100%'),
        tr('Dùng Web Audio + limiter chống méo, hỗ trợ srcObject/MediaSourceHandle.', 'Uses Web Audio + limiter to prevent clipping, supports srcObject/MediaSourceHandle.'), (on) => {
        if (on) {
          const c = ensureAudioContext();
          if (c && c.state !== 'running') c.resume().catch(() => {});
        }
        updateGainValue();
        scanVideos();
      }),
      rangeCard('volumeGain',
        tr('Hệ số khuếch đại', 'Boost gain'),
        tr('Độ lớn trước limiter (khuyến nghị 1.5x – 2.5x).', 'Pre-limiter gain (recommended 1.5x – 2.5x).'),
        1, 4, 0.1, (v) => `${v.toFixed(1)}x`),
      section('Điều khiển phát video', 'Video Playback Controls'),
      toggleCard('keepSpeed',
        tr('Cố định tốc độ phát video', 'Lock video playback speed'),
        tr('Áp dụng mức tốc độ dưới đây cho mọi video trên trang.', 'Apply the speed below to every video on the page.'),
        () => scanVideos()),
      rangeCard('playbackSpeed',
        tr('Tốc độ phát', 'Playback speed'),
        tr('Chỉnh từ 0.5x đến 3.0x.', 'Adjust from 0.5x to 3.0x.'),
        0.5, 3, 0.25, (v) => `${v.toFixed(2).replace(/\.00$/, '.0')}x`),
      toggleCard('holdReel2x',
        tr('Giữ chuột trên Reels để tua 2x', 'Hold on Reels for 2x speed'),
        tr('Nhấn giữ >300ms ở vùng trống trên Reels để tăng tốc.', 'Press and hold >300ms on an empty area of a Reel to speed up.')),
      toggleCard('enablePiP',
        tr('Bật PiP bằng phím Q', 'Toggle PiP with Q'),
        tr('Nhấn Q để bật/tắt cửa sổ nổi và chặn tự tạm dừng khi cuộn đi.', 'Press Q to toggle Picture-in-Picture and block auto-pause on scroll.')),
      toggleCard('downloadButton',
        tr('Nút tải Video & Reels', 'Video & Reels download button'),
        tr('Thêm nút tải vào thanh Like/Bình luận/Chia sẻ dưới video Bảng tin và cột nút bên phải Reels (bên thứ ba, có thể cần giải captcha nếu được yêu cầu).', 'Add a download button to the Like/Comment/Share bar under Feed videos and the right-side Reels column (third-party site).'),
        () => syncDownloadButtons()),
      toggleCard('pauseOffscreen',
        tr('Tự dừng video khi cuộn qua', 'Pause offscreen videos'),
        tr('Tạm dừng video khi khuất hẳn khỏi màn hình.', 'Pause videos when they scroll completely out of view.')),
      toggleCard('keepControls',
        tr('Luôn hiện thanh điều khiển video', 'Always show video controls'),
        tr('Ngăn thanh tua mờ đi khi rời chuột.', 'Keep the seek bar visible when moving the pointer away.')),
      toggleCard('frameStepKeys',
        tr('Tua từng khung hình bằng phím , và .', 'Step frames with , and . keys'),
        tr('Khi video đang tạm dừng, nhấn , (lùi) hoặc . (tiến) ~1/30 giây.', 'When paused, press , (back) or . (forward) by ~1/30s.'))
    ],

    privacy: () => [
      section('Bình luận', 'Comments'),
      toggleCard('allComments',
        tr('Tự chọn "Tất cả bình luận"', 'Auto-select "All comments"'),
        tr('Tự chuyển từ "Phù hợp nhất" / "Bình luận hàng đầu" (chỉ có trên bài Facebook hiện nút sắp xếp).', 'Switch from "Most relevant" / "Top comments" on posts that show the sort menu.'),
        () => runAllComments()),
      toggleCard('autoExpandReplies',
        tr('Tự mở phản hồi thu gọn', 'Auto-expand collapsed replies'),
        tr('Tự bấm "Xem X phản hồi", "Xem tất cả X phản hồi", "... đã trả lời · X phản hồi".', 'Auto-click "View X replies", "View all X replies", "... replied · X replies".')),
      section('Liên kết & Bảo mật', 'Links & Privacy'),
      toggleCard('cleanLinks',
        tr('Làm sạch liên kết theo dõi', 'Strip tracking parameters'),
        tr('Xóa fbclid, utm_*, __cft__, __tn__... khi click liên kết.', 'Remove fbclid, utm_*, __cft__, __tn__... on link clicks.')),
      toggleCard('directLinks',
        tr('Mở thẳng liên kết ngoài', 'Open external links directly'),
        tr('Bỏ qua trang trung gian l.facebook.com/l.php.', 'Bypass the l.facebook.com/l.php redirector.')),
      toggleCard('screenshotMode',
        tr('Chế độ chụp màn hình', 'Screenshot mode'),
        tr('Làm mờ tên, ảnh đại diện và tên nhóm để chia sẻ an toàn.', 'Blur names, avatars, and group names for safer sharing.')),
      toggleCard('blockStorySeen',
        tr('Chặn "Đã xem" Story', 'Block Story "Seen" status'),
        tr('Chặn gửi trạng thái đã xem Story qua fetch/XHR/sendBeacon (best-effort: có thể trượt nếu Meta đổi mutation/doc_id; mặc định tắt, nên tải lại trang sau khi bật hoặc tắt).', 'Block Story seen-state requests via fetch/XHR/sendBeacon (best-effort: may miss if Meta renames the mutation/doc_id; off by default, reload after toggling on or off).'), (on) => {
        if (on) {
          installStorySeenBlocker();
          showToast(tr(
            'Đã bật chặn "Đã xem" Story (nên tải lại trang nếu vừa mở Story).',
            'Story "Seen" blocker enabled (reload if a Story is already open).'
          ));
        }
      })
    ],

    appearance: () => [
      section('Phong cách & Hiển thị', 'Style & Display'),
      logoPickerCard(),
      toggleCard('amoledDark',
        tr('Chủ đề đen AMOLED', 'AMOLED dark theme'),
        tr('Đổi nền xám tối của Facebook dark mode sang đen tuyền #000.', 'Turn Facebook dark mode surfaces into pure #000 black.')),
      toggleCard('hideActiveDots',
        tr('Ẩn chấm xanh hoạt động', 'Hide green active dots'),
        tr('Ẩn trạng thái online trên avatar bạn bè.', 'Hide online status indicators on friend avatars.')),
      toggleCard('hideTabBadges',
        tr('Ẩn chấm số đỏ trên tab', 'Hide red tab badges'),
        tr('Giảm gây xao nhãng trên thanh điều hướng.', 'Reduce distractions on the top navigation bar.')),
      toggleCard('noTransitions',
        tr('Tắt hiệu ứng chuyển cảnh', 'Disable transitions'),
        tr('Menu và hộp thoại mở tức thì, nhẹ máy hơn.', 'Open menus and dialogs instantly with lower overhead.')),
      toggleCard('hideMetaPromos',
        tr('Ẩn lối tắt Meta AI / quảng cáo', 'Hide Meta AI / ad shortcuts'),
        tr('Ẩn liên kết meta.ai, ad_center, business trên thanh bên.', 'Hide meta.ai, ad_center, and business links in the sidebar.')),
      toggleCard('collapsibleLeftSidebar',
        tr('Thu gọn thanh trái', 'Collapsible left sidebar'),
        tr('Thêm nút ≡ cạnh logo Facebook để thu/mở thanh bên trái thành dải icon.', 'Add a ≡ button beside the Facebook logo to collapse the left sidebar to icons.'),
        () => syncLeftSidebar()),
      toggleCard('hideRightSidebar',
        tr('Ẩn thanh bên phải', 'Hide right sidebar'),
        tr('Ẩn cột bên phải (#right_rail_container) ở Trang chủ và bài viết đang mở, không ẩn khung bình luận Reels/Ảnh.', 'Hide #right_rail_container on Home and post views, keeping Reels/Photo comment panels.')),
      textareaCard('customCss', 'pan-fb-adv-custom-css',
        tr('CSS tùy chỉnh', 'Custom CSS'),
        tr('Áp dụng trực tiếp lên Facebook sau mọi quy tắc có sẵn.', 'Applied directly to Facebook after all built-in rules.'),
        tr('CSS tùy chỉnh', 'Custom CSS'),
        tr('/* Ví dụ: bo góc mềm hơn */\n[aria-posinset] { border-radius: 14px; }', '/* Example: softer corners */\n[aria-posinset] { border-radius: 14px; }'),
        'css tùy chỉnh style custom',
        (val) => saveSettings({ customCss: val }))
    ],

    system: () => {
      const fileInput = el('input', {
        type: 'file', accept: 'application/json,.json', style: 'display:none',
        onchange: async () => {
          const f = fileInput.files?.[0];
          if (!f) return;
          try {
            const parsed = JSON.parse(await f.text());
            saveSettings(parsed?.settings ?? parsed);
            applyUiLang();
            resetHiddenPosts();
            showToast(tr('Đã nhập cấu hình thành công!', 'Settings imported successfully!'));
          } catch {
            showToast(tr('Tệp cấu hình không hợp lệ.', 'Invalid settings file.'));
          }
          fileInput.value = '';
        }
      });

      return [
        section('Thống kê phiên hiện tại', 'Current Session Stats'),
        el('div', { class: 'stat-grid' },
          STAT_ITEMS.map(([key, tone, vi, en]) =>
            el('div', { class: `stat-box ${tone}`, dataset: { stat: key } },
              el('div', { class: 'stat-num', text: String(stats[key]) }),
              el('div', { class: 'stat-lbl', text: tr(vi, en) })
            )
          )
        ),
        section('Ngôn ngữ & Sao lưu', 'Language & Backup'),
        selectCard('lang',
          tr('Ngôn ngữ giao diện', 'Interface language'),
          tr('Tự động theo ngôn ngữ Facebook hoặc trình duyệt.', 'Automatically follows Facebook or browser language.'), [
            { value: 'auto', label: tr('Tự động (Auto)', 'Auto') },
            { value: 'vi', label: 'Tiếng Việt' },
            { value: 'en', label: 'English' }
          ], () => applyUiLang()),
        el('div', { class: 'card col' },
          el('div', { class: 'desc', text: tr('Mở nhanh: bấm nút bánh răng trên topbar hoặc giữ logo Facebook 0.5 giây.', 'Quick open: click the gear button in the topbar or hold the Facebook logo for 0.5s.') }),
          el('div', { class: 'row' },
            el('button', {
              type: 'button', class: 'btn', text: tr('Xuất cấu hình (.json)', 'Export settings (.json)'),
              onclick: () => {
                const blob = new Blob([JSON.stringify({ app: 'Facebook Advanced', author: 'Pan', version: VERSION, settings }, null, 2)], { type: 'application/json' });
                const a = el('a', { href: URL.createObjectURL(blob), download: `facebook-advanced-pan-${new Date().toISOString().slice(0, 10)}.json` });
                a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 1500);
                showToast(tr('Đã tải tệp cấu hình!', 'Settings file downloaded!'));
              }
            }),
            el('button', { type: 'button', class: 'btn alt', text: tr('Nhập cấu hình', 'Import settings'), onclick: () => fileInput.click() }),
            el('button', {
              type: 'button', class: 'btn ghost', text: tr('Quét lại bảng tin', 'Rescan feed'),
              onclick: () => { resetHiddenPosts(); showToast(tr('Đã quét lại bảng tin.', 'Feed rescanned.')); }
            }),
            el('button', {
              type: 'button', class: 'btn ghost', text: tr('Đặt lại mặc định', 'Reset defaults'),
              onclick: () => {
                saveSettings({ ...DEFAULT_SETTINGS });
                resetHiddenPosts();
                applyUiLang();
                showToast(tr('Đã đặt lại cài đặt mặc định.', 'Default settings restored.'));
              }
            }),
            fileInput
          )
        ),
        toggleCard('debug',
          tr('Bật log debug trong Console', 'Enable debug logs in Console'),
          tr('In thông tin chi tiết với tiền tố [FB-Adv].', 'Print detailed logs with the [FB-Adv] prefix.'))
      ];
    }
  };

  const buildTabNodes = (tabId) => (TAB_BUILDERS[tabId] || TAB_BUILDERS.feed)();

  function updateStatsView() {
    if (!shadow) return;
    for (const [k, val] of Object.entries(stats)) {
      const node = shadow.querySelector(`.stat-box[data-stat="${k}"] .stat-num`);
      if (node) node.textContent = String(val);
    }
  }

  function renderTab() {
    if (!contentBox || !navBox) return;
    for (const btn of navBox.querySelectorAll('.tab')) {
      const isAct = btn.dataset.tab === activeTab;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-current', isAct ? 'page' : 'false');
    }
    contentBox.replaceChildren();
    const q = searchQuery.trim().toLowerCase();
    const nodes = q ? TABS.flatMap((t) => buildTabNodes(t.id)) : buildTabNodes(activeTab);
    for (const n of nodes) {
      if (q) {
        if (!n.classList?.contains('card')) continue;
        const hay = `${n.dataset.search || ''} ${n.textContent || ''}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      contentBox.append(n);
    }
    if (q && !contentBox.children.length) {
      contentBox.append(el('div', {
        class: 'desc',
        text: tr(
          `Không tìm thấy mục nào khớp "${searchQuery.trim()}".`,
          `No settings match "${searchQuery.trim()}".`
        )
      }));
    }
  }

  function applyUiLang() {
    if (navBtn) {
      navBtn.setAttribute('aria-label', tr('Mở cài đặt Facebook Advanced', 'Open Facebook Advanced settings'));
    }
    if (searchInput) {
      const ph = tr('Tìm cài đặt...', 'Search settings...');
      searchInput.placeholder = ph;
      searchInput.setAttribute('aria-label', tr('Tìm cài đặt', 'Search settings'));
    }
    if (closeBtn) {
      closeBtn.title = tr('Đóng (Esc)', 'Close (Esc)');
      closeBtn.setAttribute('aria-label', tr('Đóng cài đặt', 'Close settings'));
    }
    if (navBox) {
      navBox.setAttribute('aria-label', tr('Menu cài đặt', 'Settings menu'));
      for (const t of TABS) {
        const span = navBox.querySelector(`.tab[data-tab="${t.id}"] > span`);
        if (span) span.textContent = `${t.icon} ${tr(t.label.vi, t.label.en)}`;
      }
    }
    if (ftrHint) {
      ftrHint.textContent = tr(
        'Q: PiP · Giữ logo FB: mở nhanh · Esc: đóng',
        'Q: PiP · Hold FB logo: quick open · Esc: close'
      );
    }
    syncLeftSidebar();
    refreshDownloadButtonLabels();
    renderTab();
  }

  function openPanel(tabId) {
    if (!uiHost?.isConnected) mountUi();
    if (tabId) activeTab = tabId;
    applyUiLang();
    backdrop.classList.add('open');
  }

  function closePanel() {
    backdrop?.classList.remove('open');
  }

  function togglePanel() {
    if (backdrop?.classList.contains('open')) closePanel();
    else openPanel();
  }

  function mountUi() {
    if (!uiHost?.isConnected) {
      uiHost = document.createElement('div');
      uiHost.id = 'pan-fb-advanced-ui';
      shadow = uiHost.attachShadow({ mode: 'open' });

      const style = el('style', { text: UI_CSS });
      toastBox = el('div', { class: 'toast', role: 'status' });

      searchInput = el('input', {
        id: 'pan-fb-adv-search',
        name: 'pan-fb-adv-search',
        class: 'search',
        type: 'search',
        placeholder: tr('Tìm cài đặt...', 'Search settings...'),
        'aria-label': tr('Tìm cài đặt', 'Search settings'),
        oninput: () => { searchQuery = searchInput.value; renderTab(); }
      });

      navBox = el('nav', { class: 'nav', 'aria-label': tr('Menu cài đặt', 'Settings menu') },
        el('div', { class: 'nav-label', text: 'MENU' }),
        TABS.map((t) => el('button', {
          type: 'button',
          class: `tab${t.id === activeTab ? ' active' : ''}`,
          dataset: { tab: t.id },
          onclick: () => {
            activeTab = t.id;
            searchQuery = '';
            searchInput.value = '';
            renderTab();
          }
        }, el('span', null, `${t.icon} ${tr(t.label.vi, t.label.en)}`)))
      );

      contentBox = el('div', { class: 'content' });

      closeBtn = el('button', {
        type: 'button',
        class: 'icon-btn',
        title: tr('Đóng (Esc)', 'Close (Esc)'),
        'aria-label': tr('Đóng cài đặt', 'Close settings'),
        text: '×',
        onclick: closePanel
      });

      ftrHint = el('span', {
        text: tr(
          'Q: PiP · Giữ logo FB: mở nhanh · Esc: đóng',
          'Q: PiP · Hold FB logo: quick open · Esc: close'
        )
      });

      const panel = el('div', { class: 'panel', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pan-fb-adv-title', onclick: (e) => e.stopPropagation() },
        el('div', { class: 'corner tl' }),
        el('div', { class: 'corner tr' }),
        el('div', { class: 'corner bl' }),
        el('div', { class: 'corner br' }),
        el('div', { class: 'hdr' },
          cornerDecorSvg(),
          el('div', { class: 'brand-badge' }, gearSvg(26)),
          el('div', { class: 'brand' },
            el('div', { class: 'brand-row' },
              el('h1', { id: 'pan-fb-adv-title', text: 'Facebook Advanced' }),
              el('span', { class: 'os-tag', text: `v${VERSION}` })
            ),
            el('div', { class: 'subtitle', text: 'https://github.com/Sang-gg/web-script' })
          ),
          el('div', { class: 'hdr-right' },
            searchInput,
            closeBtn
          )
        ),
        el('div', { class: 'body' }, navBox, contentBox),
        el('div', { class: 'ftr' },
          ftrHint,
          el('span', { class: 'ftr-right' }, combatTypesSvg(76), el('span', { text: 'Made by Pan' }))
        )
      );

      backdrop = el('div', { class: 'backdrop', onclick: closePanel }, panel);
      // Đặt toastBox sau backdrop để thông báo luôn nổi trên modal.
      shadow.append(style, backdrop, toastBox);
      document.body.append(uiHost);
    }
    mountNavButton();
    syncLeftSidebar();
  }
