  const FB_CIRCLE_PATH = 'M20.181 35.87C29.094 34.791 36 27.202 36 18c0-9.941-8.059-18-18-18S0 8.059 0 18c0 8.442 5.811 15.526 13.652 17.471L14 34h5.5l.681 1.87Z';
  const FB_F_PATH = 'M13.651 35.471v-11.97H9.936V18h3.715v-2.37c0-6.127 2.772-8.964 8.784-8.964 1.138 0 3.103.223 3.91.446v4.983c-.425-.043-1.167-.065-2.081-.065-2.952 0-4.09 1.116-4.09 4.025V18h5.883l-1.008 5.5h-4.867v12.37a18.183 18.183 0 0 1-6.53-.399Z';

  function fbSvgUri(defs, art, fAttrs = 'fill="#fff"') {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36">`
      + `<defs><clipPath id="c"><path d="${FB_CIRCLE_PATH}"/></clipPath>${defs}</defs>`
      + `<g clip-path="url(#c)">${art}<path ${fAttrs} d="${FB_F_PATH}"/></g></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  const FB_LOGOS = [
    {
      id: 'purple-hearts',
      vi: 'Trái tim tím',
      en: 'Purple Hearts',
      src: fbSvgUri(
        '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9B2CFF"/><stop offset=".55" stop-color="#5B0599"/><stop offset="1" stop-color="#B0158F"/></linearGradient>'
        + '<linearGradient id="ht" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFD9FA"/><stop offset=".45" stop-color="#C08EFF"/><stop offset="1" stop-color="#3A8EFF"/></linearGradient>',
        '<rect width="36" height="36" fill="url(#bg)"/>'
        + '<path fill="url(#ht)" stroke="#fff" stroke-opacity=".65" stroke-width=".4" transform="translate(1.5 2.5) rotate(-22 6 6) scale(1.32)" d="M5 9.2C5 9.2 1 6.3 1 3.3A2.2 2.2 0 0 1 5 2.1a2.2 2.2 0 0 1 4 1.2c0 3-4 5.9-4 5.9Z"/>'
        + '<path fill="url(#ht)" stroke="#fff" stroke-opacity=".65" stroke-width=".4" transform="translate(23.2 14.2) rotate(18 5 5) scale(1.22)" d="M5 9.2C5 9.2 1 6.3 1 3.3A2.2 2.2 0 0 1 5 2.1a2.2 2.2 0 0 1 4 1.2c0 3-4 5.9-4 5.9Z"/>'
        + '<path fill="url(#ht)" stroke="#fff" stroke-opacity=".6" stroke-width=".38" transform="translate(.5 22.8) rotate(-14 5 5) scale(1.25)" d="M5 9.2C5 9.2 1 6.3 1 3.3A2.2 2.2 0 0 1 5 2.1a2.2 2.2 0 0 1 4 1.2c0 3-4 5.9-4 5.9Z"/>'
        + '<circle cx="29" cy="6" r="2.2" fill="#E39BFF" opacity=".45"/>'
      )
    },
    {
      id: 'striped-blue',
      vi: 'Xanh sọc neon',
      en: 'Striped Blue',
      src: fbSvgUri(
        '<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B3DFF"/><stop offset=".55" stop-color="#0018B5"/><stop offset="1" stop-color="#00095E"/></linearGradient>'
        + '<pattern id="st" width="2.25" height="36" patternUnits="userSpaceOnUse"><rect width="1.15" height="36" fill="#3D7BFF" fill-opacity=".42"/><rect x="1.15" width=".5" height="36" fill="#000428" fill-opacity=".5"/></pattern>'
        + '<radialGradient id="gl" cx=".5" cy=".52" r=".42"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".45" stop-color="#75B5FF" stop-opacity=".35"/><stop offset="1" stop-color="#0018B5" stop-opacity="0"/></radialGradient>'
        + '<pattern id="fs" width="2.25" height="36" patternUnits="userSpaceOnUse"><rect width="1.15" height="36" fill="#fff" fill-opacity=".95"/><rect x="1.15" width="1.1" height="36" fill="#DCEBFF" fill-opacity=".72"/></pattern>',
        '<rect width="36" height="36" fill="url(#bg)"/>'
        + '<rect width="36" height="36" fill="url(#st)"/>'
        + '<rect width="36" height="36" fill="url(#gl)"/>',
        'fill="url(#fs)" stroke="#CFE6FF" stroke-width=".35" stroke-opacity=".8"'
      )
    },
    {
      id: 'sky-bubbles',
      vi: 'Bong bóng xanh',
      en: 'Sky Bubbles',
      src: fbSvgUri(
        '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1D4BFF"/><stop offset=".5" stop-color="#0085F5"/><stop offset="1" stop-color="#5B7EFF"/></linearGradient>'
        + '<radialGradient id="b1" cx=".3" cy=".3" r=".75"><stop offset="0" stop-color="#E8F6FF" stop-opacity=".8"/><stop offset=".55" stop-color="#7FD4FF" stop-opacity=".68"/><stop offset="1" stop-color="#6A6EFF" stop-opacity=".4"/></radialGradient>'
        + '<radialGradient id="b2" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#FFE6F6" stop-opacity=".9"/><stop offset=".6" stop-color="#FF9BE0" stop-opacity=".75"/><stop offset="1" stop-color="#9A7BFF" stop-opacity=".45"/></radialGradient>',
        '<rect width="36" height="36" fill="url(#bg)"/>'
        + '<circle cx="4.5" cy="9.5" r="8.2" fill="url(#b1)"/>'
        + '<circle cx="29.5" cy="30" r="8.8" fill="url(#b2)"/>'
        + '<circle cx="9.5" cy="33" r="5.5" fill="url(#b1)" opacity=".88"/>'
        + '<circle cx="31.5" cy="5.5" r="4.8" fill="url(#b2)" opacity=".75"/>'
      )
    },
    {
      id: 'prism-neon',
      vi: 'Lăng kính neon',
      en: 'Prism Neon',
      src: fbSvgUri(
        '<linearGradient id="p1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF1AD9"/><stop offset="1" stop-color="#7A2BFF"/></linearGradient>'
        + '<linearGradient id="p2" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#00E1FF"/><stop offset="1" stop-color="#5B7CFF"/></linearGradient>',
        '<rect width="36" height="36" fill="#3B6BFF"/>'
        + '<polygon points="0,0 24,0 14,19 0,14" fill="url(#p1)"/>'
        + '<polygon points="24,0 36,0 36,15 14,19" fill="#FF2B6B"/>'
        + '<polygon points="0,14 14,19 10,36 0,36" fill="#00B8F0"/>'
        + '<polygon points="14,19 36,15 36,36 10,36" fill="url(#p2)"/>'
        + '<polygon points="0,19 18,16 36,31 18,36 0,29" fill="#FF44D8" fill-opacity=".42"/>'
        + '<polygon points="18,0 36,12 18,22 4,8" fill="#FFFFFF" fill-opacity=".12"/>'
        + '<polygon points="18,16 36,18 22,36" fill="#8B00FF" fill-opacity=".5"/>'
      )
    },
    {
      id: 'liquid-chrome',
      vi: 'Kim loại xanh',
      en: 'Liquid Chrome',
      src: fbSvgUri(
        '<radialGradient id="bg" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#002BFF"/><stop offset=".6" stop-color="#000B9E"/><stop offset="1" stop-color="#020038"/></radialGradient>'
        + '<linearGradient id="sw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A5E7FF"/><stop offset=".35" stop-color="#1E68FF"/><stop offset=".7" stop-color="#00167A"/><stop offset="1" stop-color="#7FD5FF"/></linearGradient>',
        '<rect width="36" height="36" fill="url(#bg)"/>'
        + '<path fill="url(#sw)" stroke="#B8F0FF" stroke-opacity=".55" stroke-width=".45" d="M-2 7C6 2 14 7 12 15C10 22 2 21 -2 17Z"/>'
        + '<path fill="#02085E" d="M1 12.2C4.5 9.2 8.2 11.4 7.3 15.2C6.4 18.2 2.5 17.8 1 15.5Z"/>'
        + '<path fill="url(#sw)" stroke="#D4F5FF" stroke-opacity=".6" stroke-width=".45" d="M18 37C20 26 28 19 38 22V38Z"/>'
        + '<path fill="#020A70" d="M23.5 36C25 29.5 30 25.5 35.5 27.5V36Z"/>'
        + '<path fill="none" stroke="#9EE4FF" stroke-opacity=".65" stroke-width=".9" d="M6 -1C11 6 19 9 29 3"/>'
        + `<path fill="none" stroke="#5AAEFF" stroke-opacity=".38" stroke-width=".7" d="${FB_CIRCLE_PATH}"/>`
      )
    },
    {
      id: 'synthwave-grid',
      vi: 'Lưới synthwave',
      en: 'Synthwave Grid',
      src: fbSvgUri(
        '<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A0E38"/><stop offset=".52" stop-color="#063F5C"/><stop offset=".76" stop-color="#00B8C9"/><stop offset="1" stop-color="#04263D"/></linearGradient>'
        + '<linearGradient id="ff" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".68" stop-color="#CCF6FF"/><stop offset="1" stop-color="#7EE8FF"/></linearGradient>',
        '<rect width="36" height="36" fill="url(#bg)"/>'
        + '<line x1="0" y1="12" x2="36" y2="3" stroke="#FF4FB8" stroke-width=".7" stroke-opacity=".8"/>'
        + '<line x1="0" y1="14" x2="36" y2="5" stroke="#45F5FF" stroke-width=".45" stroke-opacity=".75"/>'
        + '<path stroke="#35F5FF" stroke-width=".38" stroke-opacity=".72" fill="none" d="M0 28.5H36M0 30.8H36M0 33.4H36M18 26.5V36M13 26.5L7 36M8 26.5L0 34.5M23 26.5L29 36M28 26.5L36 34.5"/>'
        + '<path stroke="#FF4FB8" stroke-width=".3" stroke-opacity=".45" fill="none" d="M0 26.8H36"/>'
        + `<path fill="none" stroke="#45F5FF" stroke-opacity=".36" stroke-width=".7" d="${FB_CIRCLE_PATH}"/>`,
        'fill="url(#ff)" stroke="#FFFFFF" stroke-width=".35" stroke-opacity=".9"'
      )
    }
  ];

  const FB_LOGO_MAP = Object.fromEntries(FB_LOGOS.map((l) => [l.id, l.src]));
