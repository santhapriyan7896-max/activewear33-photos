// Flat product drawings, used until the shop sends real photos.
// A product with an `image` field shows that photo instead.
(() => {
  let uid = 0;
  const lum = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  };
  const inkOn = (hex) => (lum(hex) > 0.6 ? "#151515" : "#ffffff");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const shadow = `<ellipse cx="120" cy="220" rx="72" ry="6" fill="rgba(0,0,0,.10)"/>`;
  const shade = (d) => `<path d="${d}" fill="rgba(0,0,0,.09)"/>`;

  const BODY = "M62 34 L96 22 Q120 40 144 22 L178 34 L182 44 L178 96 L180 212 Q120 222 60 212 L62 96 L58 44 Z";
  const VEST = "M70 26 L98 20 Q120 54 142 20 L170 26 Q166 60 182 84 L180 212 Q120 222 60 212 L58 84 Q74 60 70 26 Z";

  function top(p, kind, print) {
    const [c1, c2] = p.colors;
    const id = "c" + ++uid;
    const body = kind === "vest" ? VEST : BODY;
    let sleeves = "";
    if (kind === "jersey" || kind === "tee")
      sleeves = `<path d="M58 44 L18 74 L34 112 L62 96 Z" fill="${c1}"/><path d="M182 44 L222 74 L206 112 L178 96 Z" fill="${c1}"/>
        <path d="M18 74 L34 112 L40 109 L25 72 Z" fill="${c2}"/><path d="M222 74 L206 112 L200 109 L215 72 Z" fill="${c2}"/>`;
    if (kind === "jacket" || kind === "halfzip")
      sleeves = `<path d="M60 40 L26 74 L16 200 L42 204 L58 110 Z" fill="${c1}"/><path d="M180 40 L214 74 L224 200 L198 204 L182 110 Z" fill="${c1}"/>
        <rect x="14" y="192" width="30" height="12" rx="3" fill="${c2}"/><rect x="196" y="192" width="30" height="12" rx="3" fill="${c2}"/>`;
    const stripes = /argentina|barcelona/.test(p.id)
      ? [0, 1, 2].map((i) => `<rect x="${78 + i * 34}" y="20" width="17" height="200" fill="${c2}" clip-path="url(#${id})"/>`).join("")
      : p.category === "f1"
      ? `<rect x="58" y="120" width="130" height="14" fill="${c2}" clip-path="url(#${id})"/>`
      : "";
    const zip = kind === "jacket" ? `<line x1="120" y1="34" x2="120" y2="214" stroke="${c2}" stroke-width="4"/>`
      : kind === "halfzip" ? `<line x1="120" y1="34" x2="120" y2="100" stroke="${c2}" stroke-width="4"/>` : "";
    const collar = kind === "vest"
      ? `<path d="M98 20 Q120 54 142 20 L136 19 Q120 44 104 19 Z" fill="${c2}"/>`
      : kind === "jacket" || kind === "halfzip"
      ? `<path d="M96 22 L104 10 H136 L144 22 Q120 34 96 22 Z" fill="${c2}"/>`
      : `<path d="M96 22 Q120 40 144 22 L138 20 Q120 32 102 20 Z" fill="${c2}"/>`;
    let back = "";
    if (print && (print.name || print.num)) {
      const ink = inkOn(c1);
      const nm = esc(print.name.toUpperCase().slice(0, 12));
      const size = nm.length > 8 ? 18 : 22;
      back = `<text x="120" y="88" text-anchor="middle" font-family="Anton, Impact, sans-serif" font-size="${size}" letter-spacing="1.5" fill="${ink}" stroke="${c1}" stroke-width="3" paint-order="stroke">${nm}</text>
        <text x="120" y="170" text-anchor="middle" font-family="Anton, Impact, sans-serif" font-size="76" fill="${ink}" stroke="${c1}" stroke-width="4" paint-order="stroke">${esc(String(print.num).slice(0, 2))}</text>`;
    }
    return `<defs><clipPath id="${id}"><path d="${body}"/></clipPath></defs>${shadow}${sleeves}
      <path d="${body}" fill="${c1}"/>${stripes}${zip}${shade("M150 30 L178 34 L182 44 L178 96 L180 212 Q165 215 150 216 Z")}${collar}${back}`;
  }

  const shorts = ([c1, c2]) => `${shadow}
    <path d="M58 46 H182 L200 196 H132 L120 112 L108 196 H40 Z" fill="${c1}"/>
    <rect x="56" y="40" width="128" height="16" rx="4" fill="${c2}"/>
    <path d="M44 170 L60 172 L56 196 H40 Z M196 170 L180 172 L184 196 H200 Z" fill="${c2}"/>
    ${shade("M150 56 H182 L200 196 H160 Z")}`;

  const trousers = ([c1, c2]) => `${shadow}
    <path d="M72 22 H168 L180 214 H134 L120 76 L106 214 H60 Z" fill="${c1}"/>
    <rect x="70" y="16" width="100" height="14" rx="4" fill="${c2}"/>
    <path d="M68 40 L72 40 L64 212 L60 212 Z M172 40 L168 40 L176 212 L180 212 Z" fill="${c2}"/>
    ${shade("M146 30 H168 L180 214 H156 Z")}`;

  const boot = ([c1, c2]) => `<ellipse cx="122" cy="186" rx="96" ry="6" fill="rgba(0,0,0,.10)"/>
    <path d="M28 128 Q34 92 82 88 L118 66 Q150 56 162 78 L172 114 Q204 116 218 134 Q224 148 210 156 L38 158 Q22 146 28 128 Z" fill="${c1}"/>
    <path d="M84 96 Q120 108 168 112" stroke="${c2}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M120 70 L130 96 M132 64 L142 92 M144 62 L152 88" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>
    <path d="M26 154 H214 Q216 166 204 168 H40 Q24 166 26 154 Z" fill="${c2}"/>
    ${[52, 84, 116, 160, 192].map((x) => `<rect x="${x}" y="166" width="10" height="12" rx="3" fill="${c2}"/>`).join("")}
    ${shade("M160 78 L172 114 Q204 116 218 134 Q224 148 210 156 L170 156 Z")}`;

  const bag = ([c1, c2]) => `${shadow}
    <path d="M76 70 Q76 30 120 30 Q164 30 164 70" stroke="${c2}" stroke-width="10" fill="none"/>
    <rect x="44" y="66" width="152" height="146" rx="22" fill="${c1}"/>
    <rect x="44" y="96" width="152" height="10" fill="${c2}"/>
    <rect x="70" y="128" width="100" height="56" rx="12" fill="rgba(255,255,255,.08)" stroke="${c2}" stroke-width="3"/>
    ${shade("M150 66 H174 Q196 66 196 88 V190 Q196 212 174 212 H150 Z")}`;

  const sock = (x, c1, c2) => `<g transform="translate(${x} 0)">
    <path d="M60 24 H106 V128 Q106 140 116 146 L150 166 Q166 176 158 194 Q150 208 132 200 L72 172 Q60 166 60 148 Z" fill="${c1}" stroke="rgba(0,0,0,.08)"/>
    <rect x="60" y="24" width="46" height="18" fill="${c2}"/>
    ${[0, 1, 2].map((i) => `<circle cx="${92 + i * 18}" cy="${174 + i * 6}" r="4" fill="${c2}"/>`).join("")}</g>`;
  const socks = ([c1, c2]) => `${shadow}${sock(-30, c1, c2)}${sock(36, c1, c2)}`;

  const glasses = ([c1, c2]) => `<ellipse cx="120" cy="176" rx="90" ry="6" fill="rgba(0,0,0,.10)"/>
    <path d="M24 96 Q120 70 216 96 L210 128 Q190 152 154 146 Q130 140 120 120 Q110 140 86 146 Q50 152 30 128 Z" fill="${c2}"/>
    <path d="M24 96 Q120 70 216 96 L214 104 Q120 80 26 104 Z" fill="${c1}"/>
    <path d="M40 104 Q70 96 100 104" stroke="#fff" stroke-opacity=".5" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M24 98 Q8 104 6 130 M216 98 Q232 104 234 130" stroke="${c1}" stroke-width="6" fill="none" stroke-linecap="round"/>`;

  // The AW33 mark on the shop's own pieces: left chest on tops, on the leg below.
  const MARK = { jersey: [150, 66], tee: [150, 66], vest: [146, 74], jacket: [146, 70], halfzip: [146, 74], shorts: [160, 150], trousers: [150, 64] };
  const mark = (k, [c1, c2]) => {
    if (!MARK[k]) return "";
    const [x, y] = MARK[k];
    const ink = c2.toLowerCase() === c1.toLowerCase() ? inkOn(c1) : c2;
    return `<text x="${x}" y="${y}" text-anchor="middle" font-family="Manrope, sans-serif" font-weight="800" font-size="12" letter-spacing=".5" fill="${ink}">AW33</text>`;
  };

  const kindOf = (p) => {
    if (p.category === "basketball") return "vest";
    if (p.category === "boots") return "boot";
    return {
      "tr-dryfit-tee": "tee", "tr-shorts": "shorts", "tr-jordan-trousers": "trousers", "tr-trackpants": "trousers",
      "tr-halfzip": "halfzip", "tr-aw33-jacket": "jacket", "aw-tee": "tee", "aw-shorts": "shorts", "aw-trackpants": "trousers", "aw-halfzip": "halfzip", "ac-kitbag": "bag", "ac-gripsocks": "socks", "ac-oakley": "glasses",
    }[p.id] || "jersey";
  };

  // Photo version: a product with an `image` shows the photo, except when the
  // print preview is asked for (the back with a name and number), which stays a drawing.
  window.drawProduct = (p, print) => {
    if (p.image && !print) return `<img class="art photo" src="${p.image}" alt="${esc(p.name)}" loading="lazy">`;
    return drawArt(p, print);
  };
  const drawArt = (p, print) => {
    const k = kindOf(p);
    const inner = ["jersey", "vest", "tee", "jacket", "halfzip"].includes(k) ? top(p, k, print)
      : { shorts, trousers, boot, bag, socks, glasses }[k](p.colors);
    return `<svg viewBox="0 0 240 230" class="art" role="img" aria-label="${esc(p.name)}">${inner}${p.own ? mark(k, p.colors) : ""}</svg>`;
  };
  window.drawArt = drawArt;
  window.canPrintOn = (p) => !!p.print;
})();
