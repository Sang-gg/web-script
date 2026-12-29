  let uiHost = null;
  let navSlot = null;
  let leftToggleSlot = null;
  let leftToggleBtn = null;
  let shadow = null;
  let backdrop = null;
  let contentBox = null;
  let navBox = null;
  let fabBadge = null;
  let toastBox = null;
  let toastTimer = 0;
  let activeTab = 'feed';
  let searchQuery = '';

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
      const navBtn = el('button', {
        type: 'button',
        class: 'nav-btn',
        title: 'Facebook Advanced',
        'aria-label': 'Mở cài đặt Facebook Advanced',
        onclick: (ev) => {
          ev.stopPropagation();
          if (backdrop?.classList.contains('open')) closePanel();
          else openPanel();
        }
      }, haloSvg(26), fabBadge);
      navShadow.append(el('style', { text: NAV_BTN_CSS }), navBtn);
    }
    nav.prepend(navSlot);
    updateBadge();
  }

  function hamburgerSvg() {
    const svg = svgEl('svg', { viewBox: '0 0 24 24', width: 22, height: 22, fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'aria-hidden': 'true' });
    svg.append(
      svgEl('line', { x1: 4, y1: 7, x2: 20, y2: 7 }),
      svgEl('line', { x1: 4, y1: 12, x2: 20, y2: 12 }),
      svgEl('line', { x1: 4, y1: 17, x2: 20, y2: 17 })
    );
    return svg;
  }

  function findLeftSidebar() {
    return document.querySelector('[role="navigation"][aria-label="Lối tắt" i], [role="navigation"][aria-label="Shortcuts" i]');
  }

  function clearLeftSidebarUi() {
    document.querySelectorAll('[data-pan-header-shifted]').forEach((n) => n.removeAttribute('data-pan-header-shifted'));
    document.querySelectorAll('[data-pan-left-collapsed]').forEach((n) => n.removeAttribute('data-pan-left-collapsed'));
    document.querySelectorAll('[data-pan-left-sidebar]').forEach((n) => n.removeAttribute('data-pan-left-sidebar'));
    document.querySelectorAll('[data-pan-left-title]').forEach((n) => {
      n.removeAttribute('title');
      n.removeAttribute('data-pan-left-title');
    });
    if (leftToggleSlot) leftToggleSlot.style.display = 'none';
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

    const collapsed = Boolean(settings.leftSidebarCollapsed);
    leftNav.setAttribute('data-pan-left-sidebar', '');
    if (collapsed) leftNav.setAttribute('data-pan-left-collapsed', '');
    else leftNav.removeAttribute('data-pan-left-collapsed');

    if (leftToggleBtn) {
      const label = collapsed ? 'Mở rộng thanh bên trái' : 'Thu gọn thanh bên trái';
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
    return el('div', { class: 'card', dataset: { search: `${title} ${desc}`.toLowerCase() } },
      el('div', { class: 'meta' },
        el('div', { class: 'title', text: title }),
        el('div', { class: 'desc', text: desc })
      ),
      el('label', { class: 'switch' }, input, el('span', { class: 'slider' }))
    );
  }

  function selectCard(key, title, desc, choices) {
    const id = `pan-fb-adv-${key}`;
    const sel = el('select', {
      id,
      name: id,
      'aria-label': title,
      onchange: () => saveSettings({ [key]: sel.value })
    }, choices.map((c) => el('option', { value: c.value, selected: settings[key] === c.value, text: c.label })));
    return el('div', { class: 'card', dataset: { search: `${title} ${desc}`.toLowerCase() } },
      el('div', { class: 'meta' },
        el('div', { class: 'title', text: title }),
        el('div', { class: 'desc', text: desc })
      ),
      sel
    );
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
    return el('div', { class: 'card', dataset: { search: `${title} ${desc}`.toLowerCase() } },
      el('div', { class: 'meta' },
        el('div', { class: 'title', text: title }),
        el('div', { class: 'desc', text: desc })
      ),
      el('div', { class: 'row' }, slider, readout)
    );
  }

  function buildTabNodes(tabId) {
    if (tabId === 'feed') {
      return [
        el('div', { class: 'section-title', text: 'Dọn rác Bảng tin' }),
        toggleCard('hideSponsored', 'Ẩn bài viết Được tài trợ', 'Phát hiện và ẩn quảng cáo theo nhãn song ngữ Việt/Anh.', () => resetHiddenPosts()),
        toggleCard('hideSuggested', 'Ẩn bài viết Gợi ý cho bạn', 'Ẩn các bài Facebook tự chèn từ trang/nhóm chưa theo dõi.', () => resetHiddenPosts()),
        toggleCard('hidePymk', 'Ẩn Những người bạn có thể biết', 'Loại bỏ khung gợi ý kết bạn giữa Bảng tin.', () => resetHiddenPosts()),
        toggleCard('hideReelsRow', 'Ẩn hàng Reels trên Bảng tin', 'Giấu các dải Reels xen giữa bài viết.', () => resetHiddenPosts()),
        toggleCard('hideStories', 'Ẩn thanh Tin (Stories)', 'Ẩn hàng Tin ở đầu Trang chủ.'),
        toggleCard('hideAiPosts', 'Ẩn bài viết gắn nhãn AI', 'Ẩn bài có nhãn "Được tạo bằng AI" / "AI info".', () => resetHiddenPosts()),
        toggleCard('autoExpandPosts', 'Tự động mở "Xem thêm" bài viết dài', 'Tự bấm mở rộng nội dung bài khi cuộn tới.'),
        el('div', { class: 'section-title', text: 'Lọc tùy chỉnh & Độ rộng' }),
        el('div', { class: 'card col', dataset: { search: 'từ khóa regex chặn bài viết' } },
          el('div', { class: 'meta' },
            el('div', { class: 'title', text: 'Ẩn theo từ khóa / regex (mỗi dòng 1 mục)' }),
            el('div', { class: 'desc', text: 'Dòng bắt đầu bằng # là ghi chú. Hỗ trợ regex dạng re:/pattern/i.' })
          ),
          el('textarea', {
            id: 'pan-fb-adv-keywords',
            name: 'pan-fb-adv-keywords',
            'aria-label': 'Danh sách từ khóa hoặc regex cần ẩn',
            placeholder: 'ví dụ:\nbán đất\nre:/tuyển ctv|việc nhẹ/i',
            value: settings.keywords,
            onchange: (ev) => { saveSettings({ keywords: ev.target.value }); resetHiddenPosts(); }
          })
        ),
        toggleCard('widerFeed', 'Mở rộng Bảng tin Trang chủ', 'Cho phép cột bài viết rộng hơn trên màn hình lớn.'),
        selectCard('feedWidth', 'Chiều rộng Bảng tin', 'Áp dụng khi bật "Mở rộng Bảng tin Trang chủ".', [
          { value: '800', label: '800 px' },
          { value: '900', label: '900 px' },
          { value: '1000', label: '1000 px' },
          { value: '1200', label: '1200 px' },
          { value: '1400', label: '1400 px' },
          { value: 'full', label: 'Toàn màn hình' }
        ])
      ];
    }

    if (tabId === 'video') {
      return [
        el('div', { class: 'section-title', text: 'Âm thanh (MediaSourceHandle Ready)' }),
        toggleCard('volumeBoost', 'Khuếch đại âm lượng vượt 100%', 'Dùng Web Audio + limiter chống méo, hỗ trợ srcObject/MediaSourceHandle.', (on) => {
          if (on) {
            const c = ensureAudioContext();
            if (c && c.state !== 'running') c.resume().catch(() => {});
          }
          updateGainValue();
          scanVideos();
        }),
        rangeCard('volumeGain', 'Hệ số khuếch đại', 'Độ lớn trước limiter (khuyến nghị 1.5x – 2.5x).', 1, 4, 0.1, (v) => `${v.toFixed(1)}x`),
        el('div', { class: 'section-title', text: 'Điều khiển phát video' }),
        toggleCard('keepSpeed', 'Cố định tốc độ phát video', 'Áp dụng mức tốc độ dưới đây cho mọi video trên trang.', () => scanVideos()),
        rangeCard('playbackSpeed', 'Tốc độ phát', 'Chỉnh từ 0.5x đến 3.0x.', 0.5, 3, 0.25, (v) => `${v.toFixed(2).replace(/\.00$/, '.0')}x`),
        toggleCard('holdReel2x', 'Giữ chuột trên Reels để tua 2x', 'Nhấn giữ >300ms ở vùng trống trên Reels để tăng tốc.'),
        toggleCard('enablePiP', 'Bật PiP bằng phím Q', 'Nhấn Q để bật/tắt cửa sổ nổi và chặn tự tạm dừng khi cuộn đi.'),
        toggleCard('pauseOffscreen', 'Tự dừng video khi cuộn qua', 'Tạm dừng video khi khuất hẳn khỏi màn hình.'),
        toggleCard('keepControls', 'Luôn hiện thanh điều khiển video', 'Ngăn thanh tua mờ đi khi rời chuột.'),
        toggleCard('frameStepKeys', 'Tua từng khung hình bằng phím , và .', 'Khi video đang tạm dừng, nhấn , (lùi) hoặc . (tiến) ~1/30 giây.')
      ];
    }

    if (tabId === 'privacy') {
      return [
        el('div', { class: 'section-title', text: 'Bình luận' }),
        toggleCard('allComments', 'Tự chọn "Tất cả bình luận"', 'Tự chuyển từ "Phù hợp nhất" / "Bình luận hàng đầu" (chỉ có trên bài Facebook hiện nút sắp xếp).', () => runAllComments()),
        toggleCard('autoExpandReplies', 'Tự mở phản hồi thu gọn', 'Tự bấm "Xem X phản hồi", "Xem tất cả X phản hồi", "... đã trả lời · X phản hồi".'),
        el('div', { class: 'section-title', text: 'Liên kết & Bảo mật' }),
        toggleCard('cleanLinks', 'Làm sạch liên kết theo dõi', 'Xóa fbclid, utm_*, __cft__, __tn__... khi click liên kết.'),
        toggleCard('directLinks', 'Mở thẳng liên kết ngoài', 'Bỏ qua trang trung gian l.facebook.com/l.php.'),
        toggleCard('screenshotMode', 'Chế độ chụp màn hình', 'Làm mờ tên, ảnh đại diện và tên nhóm để chia sẻ an toàn.')
      ];
    }

    if (tabId === 'appearance') {
      return [
        el('div', { class: 'section-title', text: 'Phong cách & Hiển thị' }),
        toggleCard('amoledDark', 'Chủ đề đen AMOLED', 'Đổi nền xám tối của Facebook dark mode sang đen tuyền #000.'),
        toggleCard('hideActiveDots', 'Ẩn chấm xanh hoạt động', 'Ẩn trạng thái online trên avatar bạn bè.'),
        toggleCard('hideTabBadges', 'Ẩn chấm số đỏ trên tab', 'Giảm gây xao nhãng trên thanh điều hướng.'),
        toggleCard('noTransitions', 'Tắt hiệu ứng chuyển cảnh', 'Menu và hộp thoại mở tức thì, nhẹ máy hơn.'),
        toggleCard('hideMetaPromos', 'Ẩn lối tắt Meta AI / quảng cáo', 'Ẩn liên kết meta.ai, ad_center, business trên thanh bên.'),
        toggleCard('collapsibleLeftSidebar', 'Thu gọn thanh trái', 'Thêm nút ≡ cạnh logo Facebook để thu/mở thanh bên trái thành dải icon.', () => syncLeftSidebar()),
        toggleCard('hideRightSidebar', 'Ẩn thanh bên phải', 'Ẩn cột bên phải (#right_rail_container) ở Trang chủ và bài viết đang mở, không ẩn khung bình luận Reels/Ảnh.'),
        el('div', { class: 'card col', dataset: { search: 'css tùy chỉnh style' } },
          el('div', { class: 'meta' },
            el('div', { class: 'title', text: 'CSS tùy chỉnh' }),
            el('div', { class: 'desc', text: 'Áp dụng trực tiếp lên Facebook sau mọi quy tắc có sẵn.' })
          ),
          el('textarea', {
            id: 'pan-fb-adv-custom-css',
            name: 'pan-fb-adv-custom-css',
            'aria-label': 'CSS tùy chỉnh',
            placeholder: '/* Ví dụ: bo góc mềm hơn */\n[aria-posinset] { border-radius: 14px; }',
            value: settings.customCss,
            onchange: (ev) => saveSettings({ customCss: ev.target.value })
          })
        )
      ];
    }

    // system tab
    const fileInput = el('input', {
      type: 'file', accept: 'application/json,.json', style: 'display:none',
      onchange: async () => {
        const f = fileInput.files?.[0];
        if (!f) return;
        try {
          const parsed = JSON.parse(await f.text());
          const data = parsed?.settings ?? parsed;
          saveSettings(data);
          renderTab();
          resetHiddenPosts();
          showToast('Đã nhập cấu hình thành công!');
        } catch {
          showToast('Tệp cấu hình không hợp lệ.');
        }
        fileInput.value = '';
      }
    });

    return [
      el('div', { class: 'section-title', text: 'Thống kê phiên hiện tại' }),
      el('div', { class: 'stat-grid' },
        el('div', { class: 'stat-box t-explosive', dataset: { stat: 'sponsored' } }, el('div', { class: 'stat-num', text: String(stats.sponsored) }), el('div', { class: 'stat-lbl', text: 'Quảng cáo' })),
        el('div', { class: 'stat-box t-piercing', dataset: { stat: 'suggested' } }, el('div', { class: 'stat-num', text: String(stats.suggested) }), el('div', { class: 'stat-lbl', text: 'Gợi ý' })),
        el('div', { class: 'stat-box t-mystic', dataset: { stat: 'pymk' } }, el('div', { class: 'stat-num', text: String(stats.pymk) }), el('div', { class: 'stat-lbl', text: 'Gợi ý kết bạn' })),
        el('div', { class: 'stat-box t-mystic', dataset: { stat: 'reels' } }, el('div', { class: 'stat-num', text: String(stats.reels) }), el('div', { class: 'stat-lbl', text: 'Dải Reels' })),
        el('div', { class: 'stat-box t-sonic', dataset: { stat: 'ai' } }, el('div', { class: 'stat-num', text: String(stats.ai) }), el('div', { class: 'stat-lbl', text: 'Bài AI' })),
        el('div', { class: 'stat-box t-success', dataset: { stat: 'keyword' } }, el('div', { class: 'stat-num', text: String(stats.keyword) }), el('div', { class: 'stat-lbl', text: 'Từ khóa' }))
      ),
      el('div', { class: 'section-title', text: 'Sao lưu & Khôi phục' }),
      el('div', { class: 'card col' },
        el('div', { class: 'desc', text: 'Phím tắt mở nhanh: Alt + Shift + A hoặc giữ logo Facebook 0.5 giây.' }),
        el('div', { class: 'row' },
          el('button', {
            type: 'button', class: 'btn', text: 'Xuất cấu hình (.json)',
            onclick: () => {
              const blob = new Blob([JSON.stringify({ app: 'Facebook Advanced', author: 'Pan', version: '1.2.10', settings }, null, 2)], { type: 'application/json' });
              const a = el('a', { href: URL.createObjectURL(blob), download: `facebook-advanced-pan-${new Date().toISOString().slice(0, 10)}.json` });
              a.click();
              setTimeout(() => URL.revokeObjectURL(a.href), 1500);
              showToast('Đã tải tệp cấu hình!');
            }
          }),
          el('button', { type: 'button', class: 'btn alt', text: 'Nhập cấu hình', onclick: () => fileInput.click() }),
          el('button', {
            type: 'button', class: 'btn ghost', text: 'Quét lại bảng tin',
            onclick: () => { resetHiddenPosts(); showToast('Đã quét lại bảng tin.'); }
          }),
          el('button', {
            type: 'button', class: 'btn ghost', text: 'Đặt lại mặc định',
            onclick: () => {
              saveSettings({ ...DEFAULT_SETTINGS });
              resetHiddenPosts();
              renderTab();
              showToast('Đã đặt lại cài đặt mặc định.');
            }
          }),
          fileInput
        )
      ),
      toggleCard('debug', 'Bật log debug trong Console', 'In thông tin chi tiết với tiền tố [FB-Adv].')
    ];
  }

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
      contentBox.append(el('div', { class: 'desc', text: `Không tìm thấy mục nào khớp "${searchQuery.trim()}".` }));
    }
  }

  function openPanel(tabId) {
    if (!uiHost?.isConnected) mountUi();
    if (tabId) activeTab = tabId;
    renderTab();
    backdrop.classList.add('open');
  }

  function closePanel() {
    backdrop?.classList.remove('open');
  }

  function syncUiTheme() {
    if (!uiHost) return;
    uiHost.setAttribute('data-theme', settings.uiTheme);
    const btn = shadow?.querySelector('.theme-toggle');
    if (btn) btn.textContent = settings.uiTheme === 'light' ? '☾' : '☀';
  }

  function mountUi() {
    if (!uiHost?.isConnected) {
      uiHost = document.createElement('div');
      uiHost.id = 'pan-fb-advanced-ui';
      shadow = uiHost.attachShadow({ mode: 'open' });

      const style = el('style', { text: UI_CSS });
      toastBox = el('div', { class: 'toast', role: 'status' });

      const searchInput = el('input', {
        id: 'pan-fb-adv-search',
        name: 'pan-fb-adv-search',
        class: 'search',
        type: 'search',
        placeholder: 'Tìm cài đặt...',
        'aria-label': 'Tìm cài đặt',
        oninput: () => { searchQuery = searchInput.value; renderTab(); }
      });

      const themeBtn = el('button', {
        type: 'button',
        class: 'icon-btn theme-toggle',
        title: 'Chuyển giao diện Daylight / Night',
        'aria-label': 'Chuyển giao diện sáng tối',
        onclick: () => {
          saveSettings({ uiTheme: settings.uiTheme === 'light' ? 'dark' : 'light' });
          syncUiTheme();
        }
      });

      navBox = el('nav', { class: 'nav', 'aria-label': 'Menu cài đặt' },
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
        }, el('span', null, t.icon, ' ', t.label)))
      );

      contentBox = el('div', { class: 'content' });

      const panel = el('div', { class: 'panel', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pan-fb-adv-title', onclick: (e) => e.stopPropagation() },
        el('div', { class: 'corner tl' }),
        el('div', { class: 'corner tr' }),
        el('div', { class: 'corner bl' }),
        el('div', { class: 'corner br' }),
        el('div', { class: 'hdr' },
          cornerDecorSvg(),
          el('div', { class: 'halo-badge' }, haloSvg(28)),
          el('div', { class: 'brand' },
            el('div', { class: 'brand-row' },
              el('h1', { id: 'pan-fb-adv-title', text: 'Facebook Advanced' }),
              el('span', { class: 'os-tag', text: 'v1.2.10' })
            ),
            el('div', { class: 'subtitle', text: 'https://github.com/Sang-gg/web-script' })
          ),
          el('div', { class: 'hdr-right' },
            searchInput,
            themeBtn,
            el('button', { type: 'button', class: 'icon-btn', title: 'Đóng (Esc)', 'aria-label': 'Đóng cài đặt', text: '×', onclick: closePanel })
          )
        ),
        el('div', { class: 'body' }, navBox, contentBox),
        el('div', { class: 'ftr' },
          el('span', { text: 'Alt+Shift+A: mở bảng · Q: PiP · Giữ logo FB: mở nhanh' }),
          el('span', { class: 'ftr-right' }, combatTypesSvg(76), el('span', { text: 'Made by Pan' }))
        )
      );

      backdrop = el('div', { class: 'backdrop', onclick: closePanel }, panel);
      // Đặt toastBox sau backdrop để thông báo luôn nổi trên modal.
      shadow.append(style, backdrop, toastBox);
      document.body.append(uiHost);
      syncUiTheme();
    }
    mountNavButton();
    syncLeftSidebar();
  }
