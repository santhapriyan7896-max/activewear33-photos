// Activewear33 site: catalogue, category page, product sheet, bag, WhatsApp order, team quote.
{
  // Shop's WhatsApp number with country code, digits only (e.g. "91XXXXXXXXXX").
  // Leave empty in the preview: orders are shown as a message instead of being sent.
  const WHATSAPP = "";

  const C = window.AW33_CATALOG, S = C.shop;
  const $ = (s, r = document) => r.querySelector(s);
  const rupee = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const store = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  const PRINT = S.printPrice;
  const FREE = S.shipping.freeAbove;
  const XXL_DEAL = { qty: 3, price: 999 }; // the shop's "XXL offer – 3 pieces for ₹999"
  const VLABEL = { fan: "Fan version", player: "Player version", set: "Jersey + shorts", jersey: "Jersey only" };
  const byId = (id) => C.products.find((p) => p.id === id);
  const versions = (p) => p.versions
    ? Object.entries(p.versions).map(([k, price]) => ({ k, label: (p.versionLabels && p.versionLabels[k]) || VLABEL[k] || k, price }))
    : [{ k: "std", label: "", price: p.price }];
  const fromPrice = (p) => Math.min(...versions(p).map((v) => v.price));
  const isTop = (p) => ["club", "country", "f1", "basketball"].includes(p.category);
  const sizesOf = (p) => Object.entries(p.sizes);
  const soldOut = (p) => !sizesOf(p).some(([, n]) => n > 0);
  const own = (p) => !!p.own;

  let toastT;
  const toast = (m) => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2600); };
  const bump = (el) => { el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); };
  const setText = (sel, t) => { const el = $(sel); if (el) el.textContent = t; };
  const smooth = () => (matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth");

  // Which page this is. Links to the home page and to category views are written relative to it.
  const page = $("#stage") ? "home" : $("#side") ? "shop" : $("#picks") ? "sale" : "team";
  const H = page === "home" ? "" : "index.html";
  const SH = page === "shop" ? "" : "shop.html";
  const SP = page === "sale" ? "" : "sale.html";
  const saved = store.get("aw33-saved", []).filter((id) => byId(id));

  /* ── limited-time sale: real end date from the catalogue, hides itself when over ── */
  const SALE = S.sale, ends = SALE ? new Date(SALE.ends) : null;
  const saleLive = () => !!ends && ends > new Date();
  const endsDay = ends ? ends.toLocaleDateString("en-IN", { day: "numeric", month: "long" }) : "";
  const endsTime = ends ? ends.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }) : "";

  /* ── category views, shared by the menus, the home tabs and the shop page ── */
  const inCat = (...cs) => (p) => cs.includes(p.category);
  const VIEWS = {
    all: { label: "Everything", short: "All", test: () => true },
    jerseys: { label: "All jerseys", test: isTop, note: () => `Every jersey can carry your name and number for ${rupee(PRINT)}. Taking three or four? Ask for the combo price when you order.` },
    club: { label: "Club jerseys", short: "Clubs", test: inCat("club") },
    country: { label: "World Cup jerseys", short: "Countries", test: inCat("country") },
    f1: { label: "F1 jerseys", short: "F1", test: inCat("f1") },
    basketball: { label: "Basketball jerseys", short: "Basketball", test: inCat("basketball") },
    football: { label: "Everything football", test: inCat("club", "country", "boots") },
    boots: { label: "Football boots", short: "Boots", test: inCat("boots") },
    training: { label: "Training wear", short: "Training", test: inCat("training") },
    accessories: { label: "Accessories", short: "Accessories", test: inCat("accessories") },
    own: { label: "The AW33 line", short: "AW33 line", test: own },
    xxl: { label: "XXL jerseys", test: (p) => isTop(p) && p.sizes.XXL > 0,
      note: () => `${saleLive() ? SALE.name + ": a" : "A"}ny ${XXL_DEAL.qty} XXL jerseys for ${rupee(XXL_DEAL.price)}. Add ${XXL_DEAL.qty} to your bag and the shop takes the price down when they confirm.` },
    saved: { label: "Saved items", test: (p) => saved.includes(p.id) },
  };

  /* ── shared by every page ── */
  const tw = C.teamwear;
  setText("#navFree", `Free delivery above ${rupee(FREE)}`);
  if ($("#kits")) $("#kits").innerHTML = `<img class="kitphoto" src="images/team.jpg" alt="Team jerseys hanging in a changing room" loading="lazy">`;
  setText("#prodTime", "Kits ready " + tw.production);
  setText("#tbMin", `From ${tw.minQty} sets`);
  setText("#tbPrice", `${rupee(tw.perSetLow)}–${rupee(tw.perSetHigh)} a set`);
  setText("#kMin", tw.minQty);
  setText("#kPrice", rupee(tw.perSetLow) + "+");
  setText("#kRange", `${rupee(tw.perSetLow)} to ${rupee(tw.perSetHigh)}`);
  setText("#kDays", (tw.production.match(/^[\d–-]+/) || ["7–10"])[0]);

  /* ── header: hover menus, icons, phone menu ── */
  const nav = $("#nav");
  const link = (href, text, i) => `<li style="--d:${i}"><a href="${href}">${esc(text)}</a></li>`;
  const col = (title, href, items) => `<div><h4><a href="${href}">${esc(title)}</a></h4><ul>${items.map(([h, t], i) => link(h, t, i)).join("")}</ul></div>`;
  const v = (k, text) => [`${SH}#c-${k}`, text || VIEWS[k].label];
  $("#megaShop").innerHTML = `<div class="cols" style="--n:4;max-width:1040px">
    ${col("Featured", `${SH}#c-all`, [...(saleLive() ? [[SP || "#top", SALE.name]] : []), v("own"), v("jerseys", "Personalise a jersey"), v("saved"), v("all", "Shop everything")])}
    ${col("Jerseys", `${SH}#c-jerseys`, [v("jerseys"), v("club"), v("country"), v("f1"), v("basketball")])}
    ${col("Shop by sport", `${SH}#c-all`, [v("football", "Football"), v("f1", "Formula 1"), v("basketball", "Basketball"), v("training", "Gym and training")])}
    ${col("Gear", `${SH}#c-all`, [v("boots"), v("training"), v("accessories")])}
  </div>`;
  $("#megaTeam").innerHTML = `<div class="cols" style="--n:3;max-width:820px">
    ${col("Team kits", "team.html#team", [["team.html#team", "Get a team quote"], ["team.html#team-football", "Football kits"], ["team.html#team-cricket", "Cricket kits"], ["team.html#team-basketball", "Basketball kits"], ["team.html#team-volleyball", "Volleyball kits"]])}
    ${col("Bulk orders", "team.html#bulk", [["team.html#bulk", "Get a bulk quote"], ["team.html#bulk-dry-fit", "Dry-fit t-shirts"], ["team.html#bulk-jackets", "Jackets"], ["team.html#bulk-track", "Track pants"]])}
    ${col("Good to know", "team.html#know", [["team.html#know", "Minimum order"], ["team.html#know", "Price per set"], ["team.html#know", "Names and numbers"], ["team.html#know", "How long it takes"]])}
  </div>`;
  if (saleLive()) {
    $("#megaSale").innerHTML = `<div class="cols" style="--n:3;max-width:900px">
      ${col(SALE.name, `${SP}`, [[`${SP}#xxl`, `${XXL_DEAL.qty} XXL jerseys for ${rupee(XXL_DEAL.price)}`], [`${SP}#combo`, "Combo price on 3 or 4 jerseys"], [SP || "#top", "See the whole sale"]])}
      <a class="megafan" href="${SP || "#top"}" aria-label="See the whole sale">${["fb-barcelona", "fb-realmadrid", "ct-argentina"].map((id) => drawProduct(byId(id))).join("")}</a>
      <div class="ends"><h4>Ends ${esc(endsDay)}</h4><p data-left></p><p class="dim">Last orders by ${esc(endsTime)} that night.</p></div>
    </div>`;
  }
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const leftText = () => {
    const m = Math.max(1, Math.ceil((ends - Date.now()) / 60000)), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mi = m % 60;
    return d >= 2 ? `${plural(d, "day")} left` : d === 1 ? `1 day, ${plural(h, "hour")} left` : h ? `${plural(h, "hour")}, ${plural(mi, "minute")} left` : `${plural(mi, "minute")} left`;
  };
  function tickSale() {
    if (!saleLive()) return endSale();
    const t = leftText();
    document.querySelectorAll("[data-left]").forEach((el) => { if (el.textContent !== t) el.textContent = t; });
  }
  function endSale() {
    clearInterval(saleTimer);
    setText("#saleNote", "");
    const top = $("#saleTop");
    top.textContent = "Offers"; top.classList.remove("sale");
    $("#saleMi").classList.remove("has");
    if ($("#megaSale")) $("#megaSale").remove();
    setText("#saleName", "Offers");
    if ($("#saleWhen")) $("#saleWhen").hidden = true;
    document.querySelectorAll(".liveonly").forEach((el) => (el.hidden = true));
  }
  const saleTimer = setInterval(tickSale, 10000);
  if (saleLive()) { setText("#saleNote", `${SALE.name} until ${endsDay}`); setText("#saleDay", endsDay); }
  tickSale();

  const narrow = () => matchMedia("(max-width:860px)").matches;
  let route = () => {}, drawPicks = () => {};
  nav.addEventListener("mouseleave", () => nav.classList.remove("shut"));
  nav.addEventListener("click", (e) => {
    const top = e.target.closest(".mi.has > .top");
    if (top && narrow()) { e.preventDefault(); top.parentElement.classList.toggle("open"); return; }
    if (e.target.closest(".mega a, .mi > .top")) { nav.classList.add("shut"); nav.classList.remove("open"); $("#menuBtn").setAttribute("aria-expanded", "false"); document.activeElement.blur(); }
  });
  $("#menuBtn").addEventListener("click", () => { const o = nav.classList.toggle("open"); $("#menuBtn").setAttribute("aria-expanded", o); });
  // Same-page links to a view (#c-club, #p-id, #team-football…) route in place, even when clicked twice.
  const goHash = (h) => { if (location.hash !== h) history.pushState(null, "", h); route(); };
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href*='#']");
    if (!a) return;
    const u = new URL(a.href);
    if (u.pathname !== location.pathname || u.hash.length < 2 || document.getElementById(u.hash.slice(1))) return;
    e.preventDefault();
    goHash(u.hash);
  });
  window.addEventListener("popstate", () => route());
  $("#searchBtn").addEventListener("click", () => {
    if (!$("#q")) return (location.href = "shop.html#search");
    scrollTo({ top: 0, behavior: smooth() });
    $("#q").focus({ preventScroll: true });
  });
  $("#savedBtn").addEventListener("click", () => (page === "shop" ? goHash("#c-saved") : (location.href = "shop.html#c-saved")));
  const drawSaved = () => { const c = $("#savedCount"); c.textContent = saved.length; c.hidden = !saved.length; };
  drawSaved();

  /* ── home page: fixed content ── */
  const hero = byId("fb-realmadrid");
  if (page === "home") {
    $("#printFact").textContent = rupee(PRINT);
    $("#stage").insertAdjacentHTML("afterbegin", `<img class="herophoto" src="images/hero.jpg" alt="Wearing the Real Madrid home jersey">`);
    $("#heroPrice").textContent = rupee(hero.versions.player + PRINT);
    $("#heroPick").addEventListener("click", () => openSheet(hero.id, { ver: "player", print: true, name: "BELLINGHAM", num: "5", side: "back" }));
    const fan = (ids) => ids.map((id) => drawProduct(byId(id))).join("");
    $("#fanXxl").innerHTML = fan(C.products.filter(VIEWS.xxl.test).filter((p) => p.category !== "basketball").slice(0, 3).map((p) => p.id));
    $("#fanCombo").innerHTML = fan(["ct-india", "ct-argentina", "f1-ferrari"]);
    setText("#xxlPrice", `${XXL_DEAL.qty} XXL jerseys for ${rupee(XXL_DEAL.price)}`);
    $("#sizeRows").innerHTML = Object.entries(C.sizeChart).map(([s, c]) => `<tr><td>${s}</td><td>${c}</td></tr>`).join("");
    const sh = S.shipping;
    $("#qa").innerHTML = [
      ["Delivery", `Coimbatore ${sh.local}, rest of Tamil Nadu ${sh.state}, rest of India ${sh.india}. Free above ${rupee(FREE)}, otherwise ${rupee(sh.charge)}.`],
      ["Payment", `Pay by UPI when you order, or cash on delivery (${rupee(S.codFee)} extra). Cash-on-delivery orders are confirmed by the shop first.`],
      ["Exchange", S.exchange.charAt(0).toUpperCase() + S.exchange.slice(1) + "."],
      ["Name and number", `${rupee(PRINT)} per jersey. Choose it on the product page and see it on the jersey before you order.`],
    ].map(([q, a]) => `<div><b>${q}</b><p>${esc(a)}</p></div>`).join("");
    $("#visitList").innerHTML = [
      ["Address", S.address], ["Landmark", S.landmark], ["Shop open", S.storeHours], ["Chat replies", S.staffHours], ["Phone", S.phone],
    ].map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("");
    $("#mapsBtn").href = S.mapsUrl;
    $("#callBtn").href = "tel:" + S.phone.replace(/\s/g, "");
    $("#mini").innerHTML = ["fb-realmadrid", "f1-ferrari", "ct-india"]
      .map((id, i) => drawArt(byId(id)).replace("<svg ", `<svg x="${160 + i * 44}" y="${172 + (i % 2) * 8}" width="52" height="52" `)).join("");
  }

  /* ── sale page: fixed content ── */
  if (page === "sale") {
    // A wall of kits: [product, x %, y %, tilt, scale, layer]
    const W = [["fb-realmadrid", 50, 50, 0, 1, 4], ["fb-barcelona", 26, 40, -9, .78, 3], ["ct-argentina", 74, 40, 9, .78, 3],
      ["nba-lebron", 12, 60, -15, .6, 2], ["f1-ferrari", 88, 60, 15, .6, 2], ["ct-india", 33, 80, -5, .62, 5], ["fb-manutd", 67, 80, 5, .62, 5]];
    $("#wall").innerHTML = W.map(([id, x, y, r, sc, z], i) => `<div class="w" style="--x:${x}%;--y:${y}%;--r:${r}deg;--s:${sc};--i:${i};z-index:${z}">${drawProduct(byId(id))}</div>`).join("");
    const deal = `${XXL_DEAL.qty} XXL jerseys for ${rupee(XXL_DEAL.price)}`;
    setText("#xxlPrice", deal);
    setText("#xxlBtn", `${XXL_DEAL.qty} XXL for ${rupee(XXL_DEAL.price)}`);
    if (ends) setText("#fineEnd", `${endsDay} at ${endsTime}. Prices go back to normal after that.`);
    setText("#finePrint", `Add a name and number to any sale jersey for ${rupee(PRINT)}.`);
    $("#pickBag").addEventListener("click", () => openBag());
  }

  /* ── catalogue: the home collection, the shop page and the sale page ── */
  if ($("#sheet")) {
  let view = page === "home" ? "own" : "all", query = "", sort = "featured";
  const SPOT = "tr-aw33-jacket"; // the big piece in the home AW33 section
  const card = (p, i) => {
    const flips = window.canPrintOn(p) && isTop(p), out = soldOut(p);
    const vs = versions(p), topV = vs.find((x) => x.k === "player") || vs[vs.length - 1];
    const price = vs.length > 1 ? `<span class="nw">from ${rupee(fromPrice(p))}</span><s>${esc(topV.label)} ${rupee(topV.price)}</s>` : rupee(fromPrice(p));
    const lab = own(p) && page !== "home" ? `<span class="lab">AW33 line</span>` : out ? `<span class="lab out">Sold out</span>` : "";
    return `<button type="button" class="item${flips ? " flip" : ""}${out ? " out" : ""}" data-id="${p.id}" style="--i:${Math.min(i, 12)}">
      <div class="panel">
        <div class="face front${flips ? " flips" : ""}">${drawProduct(p)}</div>
        ${flips ? `<div class="face back">${drawProduct(p, { name: "Your name", num: "33" })}</div><span class="hint">Back with your print</span>` : ""}
      </div>
      <div class="meta"><div>${lab}<h3>${esc(p.name)}</h3><small>${esc(p.colour || "")}</small></div><div class="pr">${price}</div></div>
    </button>`;
  };
  const matches = (p) => {
    if (!VIEWS[view].test(p)) return false;
    if (!query) return true;
    const hay = [p.name, p.short, p.colour, ...(p.keys || [])].join(" ").toLowerCase();
    return query.split(/\s+/).every((w) => hay.includes(w));
  };
  const list = () => {
    const l = C.products.filter(matches);
    if (sort === "low") l.sort((a, b) => fromPrice(a) - fromPrice(b));
    if (sort === "high") l.sort((a, b) => fromPrice(b) - fromPrice(a));
    return l;
  };
  const drawGal = () => {
    const l = list().filter((p) => page !== "home" || p.id !== SPOT);
    $("#gal").innerHTML = l.length ? l.map(card).join("") : view === "saved" && !query
      ? `<div class="empty"><b>Nothing saved yet.</b><p class="dim">Tap the heart on any product to keep it here.</p></div>`
      : `<div class="empty"><b>Nothing matches “${esc(query)}”${view !== "all" ? ` in ${esc(VIEWS[view].label.toLowerCase())}` : ""}.</b><p class="dim">Try a club, a player or a category, or ask us on WhatsApp.</p></div>`;
    return l.length;
  };

  // Shop page: sidebar of categories, title with count, note, sort.
  const SIDE = () => [
    ...(saleLive() ? [["Sale", ["xxl"]]] : []),
    ["", ["all", "own", "saved"]],
    ["Jerseys", ["jerseys", "club", "country", "f1", "basketball"]],
    ["Gear", ["football", "boots", "training", "accessories"]],
  ];
  const drawSide = () => {
    $("#side").innerHTML = SIDE().map(([h, keys]) => `<div class="grp${h === "Sale" ? " sale" : ""}">${h ? `<h4>${h}</h4>` : ""}<ul>${keys.map((k) =>
      `<li><a href="${k === "xxl" && saleLive() ? "sale.html" : `#c-${k}`}"${k === view ? ` aria-current="true"` : ""}>${esc(k === "saved" && saved.length ? `${VIEWS[k].label} (${saved.length})` : k === "xxl" && saleLive() ? SALE.name : VIEWS[k].label)}</a></li>`).join("")}</ul></div>`).join("");
    const a = $("#side [aria-current]"); // phones: the chip row scrolls sideways, keep the chosen one in view
    if (a && narrow()) $("#side").scrollLeft = a.offsetLeft - $("#side").offsetLeft - 40;
  };
  const drawPage = () => {
    const n = drawGal(), V = VIEWS[view];
    setText("#vTitle", V.label);
    setText("#vCrumb", V.label);
    setText("#vCount", `(${n})`);
    const note = V.note ? V.note() : "";
    $("#vNote").textContent = note; $("#vNote").hidden = !note;
    document.title = `${V.label} · Activewear33`;
    drawSide();
  };
  // Sale page: the XXL jerseys in stock, every jersey for the combo, and the three XXL slots.
  const xxlInBag = () => bag.filter((x) => x.size === "XXL" && isTop(byId(x.id))).flatMap((x) => Array(x.qty).fill(x));
  drawPicks = () => {
    if (!$("#picks")) return;
    const got = xxlInBag(), n = got.length, k = XXL_DEAL.qty, sets = Math.floor(n / k), r = n % k;
    const shown = r ? got.slice(n - r) : n ? got.slice(n - k) : [];
    $("#pickSlots").innerHTML = Array.from({ length: k }, (_, i) => shown[i]
      ? `<div class="slot on">${drawProduct(byId(shown[i].id))}</div>` : `<div class="slot"><span>${i + 1}</span></div>`).join("");
    $("#pickText").innerHTML = !n ? `<b>Pick any ${k}.</b> Each XXL jersey you add to your bag fills a slot.`
      : r ? `<b>${r} of ${k} picked${sets ? ` for set ${sets + 1}` : ""}.</b> ${k - r} more and ${sets ? "that set is" : `all ${k} are`} ${rupee(XXL_DEAL.price)}${sets ? " too" : ""}.`
      : `<b>${sets > 1 ? `${sets} sets of ${k} picked` : `All ${k} picked`}.</b> The shop prices ${sets > 1 ? "each set" : "them"} at ${rupee(XXL_DEAL.price)} when they confirm on WhatsApp.`;
    $("#pickBag").hidden = !n;
  };
  const drawSale = () => {
    const tops = C.products.filter(isTop);
    $("#galXxl").innerHTML = tops.filter(VIEWS.xxl.test).map(card).join("");
    $("#galCombo").innerHTML = tops.map(card).join("");
  };
  const refresh = () => (page === "shop" ? drawPage() : page === "sale" ? drawSale() : drawGal());
  refresh();
  if (page === "home") {
    const sp = byId(SPOT);
    $("#spotArt").innerHTML = drawProduct(sp);
    setText("#spotName", sp.name);
    setText("#spotPrice", rupee(fromPrice(sp)));
    $("#spot").addEventListener("click", () => openSheet(SPOT));
  }
  if ($("#sort")) $("#sort").addEventListener("change", (e) => { sort = e.target.value; refresh(); });
  if ($("#q")) $("#q").addEventListener("input", (e) => { query = e.target.value.trim().toLowerCase(); page === "shop" ? drawPage() : drawGal(); });
  document.querySelectorAll(".gal").forEach((g) => g.addEventListener("click", (e) => {
    const it = e.target.closest(".item");
    if (!it) return;
    // From the XXL offer, open the jersey ready in XXL, fan version.
    if (g.id === "galXxl") openSheet(it.dataset.id, { size: "XXL", ver: versions(byId(it.dataset.id)).some((x) => x.k === "fan") ? "fan" : undefined });
    else openSheet(it.dataset.id);
  }));
  const show = (k) => {
    view = k; query = ""; $("#q").value = ""; refresh();
    if (scrollY > 120) scrollTo({ top: 0, behavior: smooth() });
  };
  route = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    if (page === "sale" || page === "home") {
      if (h.startsWith("p-") && byId(h.slice(2))) openSheet(h.slice(2));
      else if (page === "home" && (h.startsWith("c-") || h === "search")) location.replace(`${SH}#${h}`);
      return;
    }
    if (h.startsWith("c-") && VIEWS[h.slice(2)]) show(h.slice(2));
    else if (h === "search") $("#q").focus();
    else if (h.startsWith("p-") && byId(h.slice(2))) openSheet(h.slice(2));
    else if (!h && page === "shop" && view !== "all") show("all");
  };

  /* ── product sheet ── */
  const sheet = $("#sheet");
  sheet.addEventListener("close", () => { if (/^#p-/.test(location.hash)) history.replaceState(null, "", location.pathname); });
  let st = null;
  const unit = () => versions(st.p).find((x) => x.k === st.ver).price + (st.print ? PRINT : 0);
  function openSheet(id, preset = {}) {
    const p = byId(id), vs = versions(p);
    const sz = sizesOf(p);
    st = { p, ver: preset.ver || (vs.find((x) => x.k === "player") || vs[0]).k, size: sz.length === 1 ? sz[0][0] : preset.size && p.sizes[preset.size] > 0 ? preset.size : null, print: !!preset.print,
      name: preset.name || "", num: preset.num || "", qty: 1, side: preset.side || "front", err: "" };
    drawSheet();
    if (!sheet.open) sheet.showModal();
  }
  window.openSheet = openSheet;
  const art = () => drawProduct(st.p, st.side === "back" && st.print ? { name: st.name || "Your name", num: st.num || "33" } : st.side === "back" ? { name: "", num: "" } : null);
  function stockLine() {
    if (st.err) return `<div class="stock low" role="alert">${st.err}</div>`;
    if (!st.size) return `<div class="stock dim">Pick a size to see stock.</div>`;
    const n = st.p.sizes[st.size];
    return n <= 2 ? `<div class="stock low">Only ${n} left in ${esc(st.size)}</div>` : `<div class="stock ok">In stock in ${esc(st.size)}, ready to ship</div>`;
  }
  const sizeGuide = `<details class="sg"><summary>Size guide</summary><table><thead><tr><th>Size</th><th>Chest (inches)</th></tr></thead><tbody>${Object.entries(C.sizeChart).map(([s, c]) => `<tr><td>${s}</td><td>${c}</td></tr>`).join("")}</tbody></table><p class="dim">Between sizes? Pick the bigger one. Player versions fit closer.</p></details>`;
  function drawSheet() {
    const p = st.p, vs = versions(p), canPrint = window.canPrintOn(p) && isTop(p);
    const guide = p.category !== "boots" && p.category !== "accessories";
    $("#sheetIn").innerHTML = `
      <button class="x" data-close aria-label="Close">×</button>
      <div class="sheet">
        <div class="view"><div id="sArt" style="width:100%;display:grid;place-items:center">${art()}</div>
          ${canPrint ? `<div class="seg sides">${["front", "back"].map((s) => `<button type="button" data-side="${s}" aria-pressed="${st.side === s}">${s === "front" ? "Front" : "Back"}</button>`).join("")}</div>` : ""}
        </div>
        <div class="opts">
          <div><small class="dim">${esc(C.categories[p.category].label)}</small><h2>${esc(p.name)}</h2>${p.note ? `<p class="dim" style="margin-top:6px">${esc(p.note.replace(/[^\x00-⯿]/gu, "").trim())}</p>` : ""}</div>
          <div class="price" id="sPrice"></div>
          ${vs.length > 1 ? `<div><div class="lbl">Version</div><div class="seg">${vs.map((x) => `<button type="button" data-ver="${x.k}" aria-pressed="${st.ver === x.k}">${esc(x.label)}<small>${rupee(x.price)}</small></button>`).join("")}</div></div>` : ""}
          <div><div class="lbl">Size</div>
            <div class="seg">${sizesOf(p).map(([s, n]) => `<button type="button" data-size="${esc(s)}" aria-pressed="${st.size === s}" ${n ? "" : "disabled"}>${esc(s)}</button>`).join("")}</div>
            <div id="sStock" style="margin-top:8px">${stockLine()}</div>${guide ? sizeGuide : ""}</div>
          ${canPrint ? `<div class="printbox"><label class="switch">Add your name and number <span class="row" style="gap:10px"><span class="dim">+${rupee(PRINT)}</span><input type="checkbox" id="sPrint" ${st.print ? "checked" : ""}></span></label>
            ${st.print ? `<div class="grid2"><div class="field"><label for="sName">Name</label><input id="sName" maxlength="12" value="${esc(st.name)}" placeholder="MESSI" autocomplete="off"></div>
            <div class="field"><label for="sNum">Number</label><input id="sNum" maxlength="2" inputmode="numeric" value="${esc(st.num)}" placeholder="10" autocomplete="off"></div></div>` : ""}</div>` : ""}
          <div class="row"><div class="qty"><button type="button" data-q="-1" aria-label="One less">−</button><span id="sQty">${st.qty}</span><button type="button" data-q="1" aria-label="One more">+</button></div>
            <button type="button" class="btn go" id="sAdd" style="flex:1">Add to bag</button>
            <button type="button" class="ico save" id="sSave" aria-pressed="${saved.includes(p.id)}" aria-label="Save for later"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z"/></svg></button></div>
          <div class="assure"><span>Delivery ${esc(S.shipping.local)} in Coimbatore</span><span>UPI or cash on delivery</span><span>Size exchange in 7 days</span></div>
        </div>
      </div>`;
    drawPrice();
  }
  const drawPrice = () => { $("#sPrice").innerHTML = `${rupee(unit() * st.qty)} ${st.print ? `<small>includes ${rupee(PRINT)} printing</small>` : st.qty > 1 ? `<small>${rupee(unit())} each</small>` : ""}`; };
  sheet.addEventListener("click", (e) => {
    if (e.target === sheet || e.target.closest("[data-close]")) return sheet.close();
    const d = e.target.closest("button")?.dataset || {};
    if (d.ver) { st.ver = d.ver; drawSheet(); }
    if (d.size) { st.size = d.size; st.err = ""; drawSheet(); }
    if (d.side) { st.side = d.side; drawSheet(); }
    if (d.q) { st.qty = Math.max(1, Math.min(20, st.qty + +d.q)); $("#sQty").textContent = st.qty; drawPrice(); }
    if (e.target.id === "sAdd") addFromSheet();
    const sv = e.target.closest("#sSave");
    if (sv) {
      const i = saved.indexOf(st.p.id);
      i < 0 ? saved.push(st.p.id) : saved.splice(i, 1);
      store.set("aw33-saved", saved); drawSaved(); bump($("#savedBtn"));
      sv.setAttribute("aria-pressed", i < 0);
      toast(i < 0 ? "Saved. Find it under the heart at the top." : "Removed from saved");
      refresh();
    }
  });
  sheet.addEventListener("change", (e) => {
    if (e.target.id === "sPrint") { st.print = e.target.checked; st.side = st.print ? "back" : "front"; drawSheet(); if (st.print) $("#sName").focus(); }
  });
  sheet.addEventListener("input", (e) => {
    if (e.target.id === "sName") st.name = e.target.value.toUpperCase().replace(/[^A-Z .'-]/g, "");
    if (e.target.id === "sNum") { st.num = e.target.value.replace(/\D/g, ""); e.target.value = st.num; }
    if (e.target.id === "sName" || e.target.id === "sNum") { st.side = "back"; $("#sArt").innerHTML = art(); sheet.querySelectorAll("[data-side]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.side === "back")); }
  });
  function addFromSheet() {
    if (!st.size) { st.err = "Pick a size first."; $("#sStock").innerHTML = stockLine(); return; }
    if (st.print && !st.name && !st.num) { st.err = "Type a name or number, or turn printing off."; $("#sStock").innerHTML = stockLine(); return; }
    const x = versions(st.p).find((y) => y.k === st.ver);
    const item = { id: st.p.id, ver: x.k, verLabel: x.label, size: st.size, name: st.print ? st.name.trim() : "", num: st.print ? st.num : "", unit: unit(), qty: st.qty };
    const key = (y) => [y.id, y.ver, y.size, y.name, y.num].join("|");
    const found = bag.find((y) => key(y) === key(item));
    found ? (found.qty += item.qty) : bag.push(item);
    saveBag(); sheet.close(); drawBag(); bump($("#bagBtn")); openBag();
  }
  }

  /* ── bag ── */
  const bag = store.get("aw33-bag", []).filter((x) => byId(x.id));
  const who = store.get("aw33-who", { name: "", phone: "", address: "", pin: "", pay: "upi" });
  const saveBag = () => store.set("aw33-bag", bag);
  const totals = () => {
    const sub = bag.reduce((s, x) => s + x.unit * x.qty, 0);
    const del = !sub || sub >= FREE ? 0 : S.shipping.charge;
    const cod = who.pay === "cod" && sub ? S.codFee : 0;
    return { sub, del, cod, total: sub + del + cod };
  };
  // Offers the shop prices by hand when it confirms: say so plainly instead of guessing a discount.
  const offersIn = () => {
    const tops = bag.filter((x) => isTop(byId(x.id)));
    const n = tops.reduce((s, x) => s + x.qty, 0), nX = tops.filter((x) => x.size === "XXL").reduce((s, x) => s + x.qty, 0);
    const sets = Math.floor(nX / XXL_DEAL.qty); // jerseys in an XXL set don't count again for the combo
    return [
      ...(sets ? [`${sets > 1 ? sets + " × " : ""}${XXL_DEAL.qty} XXL jerseys for ${rupee(XXL_DEAL.price)}`] : []),
      ...(n - sets * XXL_DEAL.qty >= 3 ? ["the combo price on 3 or more jerseys"] : []),
    ];
  };
  const desc = (x) => [x.verLabel, `size ${x.size}`, x.name || x.num ? `print “${[x.name, x.num].filter(Boolean).join(" ")}”` : ""].filter(Boolean).join(" · ");
  function drawBag() {
    drawPicks();
    const n = bag.reduce((s, x) => s + x.qty, 0);
    $("#bagCount").textContent = n;
    $("#bagCount").hidden = !n;
    if (!bag.length) {
      $("#bagBody").innerHTML = `<div class="bagempty"><b style="color:var(--ink);display:block;font-size:18px">Your bag is empty</b>Pick a jersey and add your name to it.</div>`;
      $("#bagFoot").innerHTML = `<a class="btn go wide" href="${page === "shop" ? "#c-all" : "shop.html"}" data-shut>Browse the shop</a>`;
      return;
    }
    const t = totals(), need = FREE - t.sub, offers = offersIn();
    $("#bagBody").innerHTML = `
      ${bag.map((x, i) => { const p = byId(x.id); return `<div class="line"><div class="th">${drawProduct(p, x.name || x.num ? { name: x.name, num: x.num } : null)}</div>
        <div><b>${esc(p.name)}</b><small>${esc(desc(x))}</small><button class="rm" data-rm="${i}">Remove</button></div>
        <div style="display:grid;gap:6px;justify-items:end"><b class="nw">${rupee(x.unit * x.qty)}</b><div class="qty"><button data-dq="${i}|-1" aria-label="One less">−</button><span>${x.qty}</span><button data-dq="${i}|1" aria-label="One more">+</button></div></div></div>`; }).join("")}
      <div class="meter">${need > 0 ? `Add <b>${rupee(need)}</b> more for free delivery` : `<b>Free delivery</b> on this order`}<div><i style="width:${Math.min(100, (t.sub / FREE) * 100)}%"></i></div></div>
      ${offers.length ? `<div class="offerline"><b>This order gets ${offers.map(esc).join(" and ")}.</b> The shop takes it off the total when they confirm on WhatsApp.</div>` : ""}
      <div><div class="lbl">How will you pay?</div><div class="pay">
        <label><input type="radio" name="pay" value="upi" ${who.pay === "upi" ? "checked" : ""}>UPI<small>Link sent on WhatsApp</small></label>
        <label><input type="radio" name="pay" value="cod" ${who.pay === "cod" ? "checked" : ""}>Cash on delivery<small>+${rupee(S.codFee)}</small></label></div></div>
      <div><div class="lbl">Deliver to</div><div style="display:grid;gap:10px">
        <div class="grid2"><div class="field"><label for="wName">Name</label><input id="wName" value="${esc(who.name)}" autocomplete="name"><div class="err"></div></div>
        <div class="field"><label for="wPhone">Phone</label><input id="wPhone" type="tel" inputmode="numeric" value="${esc(who.phone)}" autocomplete="tel"><div class="err"></div></div></div>
        <div class="field"><label for="wAddress">Address</label><textarea id="wAddress" autocomplete="street-address">${esc(who.address)}</textarea><div class="err"></div></div>
        <div class="field" style="max-width:200px"><label for="wPin">Pincode</label><input id="wPin" inputmode="numeric" maxlength="6" value="${esc(who.pin)}" autocomplete="postal-code"><div class="err"></div></div>
      </div></div>
      <div class="sum"><div><span>Items</span><span>${rupee(t.sub)}</span></div><div><span>Delivery</span><span>${t.del ? rupee(t.del) : "Free"}</span></div>${t.cod ? `<div><span>Cash on delivery</span><span>${rupee(t.cod)}</span></div>` : ""}<div class="tot"><span>${offers.length ? "Total before offer" : "Total"}</span><span>${rupee(t.total)}</span></div></div>`;
    $("#bagFoot").innerHTML = `<button class="btn go wide" id="send">Order on WhatsApp · ${rupee(t.total)}</button><p class="dim" style="font-size:13px;text-align:center;margin-top:8px">The shop confirms your order and sizes on WhatsApp.</p>`;
  }
  const openBag = () => { $("#bag").classList.add("on"); $("#scrim").classList.add("on"); };
  const shutBag = () => { $("#bag").classList.remove("on"); $("#scrim").classList.remove("on"); };
  $("#bagBtn").addEventListener("click", openBag);
  $("#bagClose").addEventListener("click", shutBag);
  $("#scrim").addEventListener("click", shutBag);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") shutBag(); });
  $("#bag").addEventListener("click", (e) => {
    const d = e.target.dataset;
    if (d.shut !== undefined) shutBag();
    if (d.rm) { bag.splice(+d.rm, 1); saveBag(); drawBag(); }
    if (d.dq) { const [i, k] = d.dq.split("|").map(Number); bag[i].qty += k; if (bag[i].qty < 1) bag.splice(i, 1); saveBag(); drawBag(); }
    if (e.target.id === "send") send();
  });
  $("#bag").addEventListener("input", (e) => {
    const map = { wName: "name", wPhone: "phone", wAddress: "address", wPin: "pin" };
    if (map[e.target.id]) { who[map[e.target.id]] = e.target.value; store.set("aw33-who", who); const er = e.target.parentElement.querySelector(".err"); if (er) er.textContent = ""; }
  });
  $("#bag").addEventListener("change", (e) => { if (e.target.name === "pay") { who.pay = e.target.value; store.set("aw33-who", who); drawBag(); } });

  const tenDigits = (s) => { const d = s.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, ""); return /^[6-9]\d{9}$/.test(d) ? d : ""; };
  function checkFields(rules) {
    let ok = true;
    for (const [id, test, msg] of rules) {
      const el = $("#" + id), er = el.parentElement.querySelector(".err");
      const bad = !test(el.value.trim());
      if (er) er.textContent = bad ? msg : "";
      if (bad && ok) { el.focus(); ok = false; }
    }
    return ok;
  }
  function deliver(text) {
    if (WHATSAPP) { location.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`; return; }
    $("#msgText").textContent = text;
    $("#msg").showModal();
  }
  function send() {
    const ok = checkFields([
      ["wName", (x) => x.length > 1, "Enter your name."],
      ["wPhone", (x) => tenDigits(x), "Enter a 10-digit mobile number."],
      ["wAddress", (x) => x.length > 8, "Enter your full address with door number."],
      ["wPin", (x) => /^\d{6}$/.test(x), "Enter a 6-digit pincode."],
    ]);
    if (!ok) return;
    const t = totals(), offers = offersIn();
    const lines = bag.map((x, i) => `${i + 1}. ${byId(x.id).name} · ${desc(x)} · ${rupee(x.unit)} × ${x.qty}`);
    deliver(`Hi Activewear33! I'd like to order from your website:\n\n${lines.join("\n")}\n\nItems: ${rupee(t.sub)}\nDelivery: ${t.del ? rupee(t.del) : "Free"}${t.cod ? `\nCash on delivery: ${rupee(t.cod)}` : ""}\n${offers.length ? "Total before offer" : "Total"}: ${rupee(t.total)}${offers.length ? `\nOffer: ${offers.join(" and ")}` : ""}\n\nPayment: ${who.pay === "cod" ? "Cash on delivery" : "UPI"}\nName: ${who.name.trim()}\nPhone: ${tenDigits(who.phone)}\nAddress: ${who.address.trim()}, ${who.pin.trim()}`);
  }
  $("#msgClose").addEventListener("click", () => $("#msg").close());
  drawBag();

  /* ── team page: quote form ── */
  if ($("#teamForm")) {
    const WHAT = {
      team: ["Football kit", "Cricket kit", "Basketball kit", "Volleyball kit", "Kabaddi kit", "Other sport"],
      bulk: ["Dry-fit t-shirts", "Jackets", "Track pants", "Mixed items"],
    };
    const otype = () => document.querySelector("input[name=otype]:checked").value;
    const drawType = () => {
      const team = otype() === "team";
      $("#tNameLbl").textContent = team ? "Team or college" : "Company, event or school";
      $("#tName").placeholder = team ? "Kovai Strikers FC" : "Annual sports day 2026";
      $("#tQtyLbl").textContent = team ? "How many players" : "How many pieces";
      $("#tWhat").innerHTML = WHAT[otype()].map((w) => `<option>${w}</option>`).join("");
      drawEst();
    };
    const drawEst = () => {
      const q = Math.max(0, parseInt($("#tQty").value, 10) || 0), team = otype() === "team";
      if (!team) {
        $("#estLbl").textContent = "Price";
        $("#estimate").textContent = "Quoted on WhatsApp";
        $("#estNote").textContent = q >= tw.minQty ? `${q} pieces · depends on the item and print` : `Bulk orders start at ${tw.minQty} pieces`;
        return;
      }
      $("#estLbl").textContent = "Estimate for jersey + shorts sets";
      $("#estimate").textContent = q >= tw.minQty ? `${rupee(q * tw.perSetLow)} – ${rupee(q * tw.perSetHigh)}` : `From ${tw.minQty} sets`;
      $("#estNote").textContent = q >= tw.minQty ? `${q} sets · ${rupee(tw.perSetLow)}–${rupee(tw.perSetHigh)} a set · names and numbers included` : `Team orders start at ${tw.minQty} players`;
    };
    $("#teamForm").addEventListener("change", (e) => { if (e.target.name === "otype") drawType(); });
    $("#tQty").addEventListener("input", drawEst);
    drawType();
    route = () => {
      const h = decodeURIComponent(location.hash.slice(1)), m = h.match(/^(team|bulk)(?:-(.+))?$/);
      if (!m) return;
      document.querySelector(`input[name=otype][value=${m[1]}]`).checked = true;
      drawType();
      if (m[2]) { const o = [...$("#tWhat").options].find((o) => o.text.toLowerCase().replace(/\s+/g, "-").startsWith(m[2])); if (o) $("#tWhat").value = o.text; }
      $("#teamForm").scrollIntoView({ behavior: smooth(), block: "start" });
    };
    const d = new Date(); d.setDate(d.getDate() + 14);
    $("#tDate").min = new Date(Date.now() + 7 * 864e5).toLocaleDateString("en-CA");
    $("#tDate").value = d.toLocaleDateString("en-CA");
    $("#teamForm").addEventListener("input", (e) => { const er = e.target.parentElement.querySelector(".err"); if (er) er.textContent = ""; });
    $("#teamForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const team = otype() === "team";
      const ok = checkFields([
        ["tName", (x) => x.length > 1, team ? "Enter your team or college name." : "Enter your company, event or school."],
        ["tQty", (x) => +x >= tw.minQty, `${team ? "Team" : "Bulk"} orders start at ${tw.minQty}.`],
        ["tContact", (x) => x.length > 1, "Enter your name."],
        ["tPhone", (x) => tenDigits(x), "Enter a 10-digit mobile number."],
      ]);
      if (!ok) return;
      const date = $("#tDate").value ? new Date($("#tDate").value + "T00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long" }) : "flexible";
      deliver(`Hi Activewear33! ${team ? "Team kit" : "Bulk order"} enquiry from your website:

${team ? "Team" : "For"}: ${$("#tName").value.trim()}
Need: ${$("#tWhat").value}
${team ? "Players" : "Pieces"}: ${$("#tQty").value}
Needed by: ${date}
Design: ${$("#tNotes").value.trim() || "Need help with the design"}

Contact: ${$("#tContact").value.trim()}, ${tenDigits($("#tPhone").value)}`);
    });
  }
  route();
}
