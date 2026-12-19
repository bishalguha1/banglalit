(function () {
  "use strict";
  const D = buildIndex(parseAges(AGES)), $ = id => document.getElementById(id);
  const h = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem("blt:" + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem("blt:" + k, JSON.stringify(v)); } catch (e) { } } };
  const face = id => `<img src="images/${id}.jpg" alt="" width="320" height="320" draggable="false">`;
  const medal = e => `<span class="medal${e.id in PORTRAITS ? " face" : ""}" data-m="${e.id}">${e.id in PORTRAITS ? face(e.id) : `<i>${initials(e.name)}</i>`}</span>`;
  /* images folder-এ <id>.jpg রাখলে নিজে থেকেই দেখাবে; images.js বদলাতে হয় না */
  const asked = new Set();
  function photos(a) {
    if (!window.PHOTO_SCAN) return;
    for (const b of a.branches) for (const w of b.person ? [b.person] : b.writers) {
      if (w.id in PORTRAITS || asked.has(w.id)) continue; asked.add(w.id);
      const i = new Image(); i.onload = () => { PORTRAITS[w.id] = ""; document.querySelectorAll(`[data-m="${w.id}"]`).forEach(m => { m.classList.add("face"); m.innerHTML = face(w.id); }); }; i.src = `images/${w.id}.jpg`;
    }
  }
  const rich = (t, ctx) => D.link(t, ctx).map(p => p.e ? `<button class="lk" data-go="${p.e.id}">${h(p.t)}</button>` : h(p.t)).join("");
  let age = null, sel = null;

  /* ---------- tabs ---------- */
  function tabs() {
    $("tabs").innerHTML = D.ages.map(a => {
      const n = Object.keys(store.get("quiz-" + a.id, {}).ans || {}).length;
      return `<button style="--c:${a.color}" data-go="${a.id}" aria-current="${a === age}"><b>${h(a.name)}</b><small>${a.years}${n ? `, কুইজ ${bn(n)}/৫০` : ""}</small></button>`;
    }).join("");
  }

  /* ---------- tree ---------- */
  const card = (w, big) => `<button class="card node${big ? " big" : ""}${w.kind === "group" ? " grp" : ""}" data-go="${w.id}">${w.kind === "group" ? "" : medal(w)}<b>${h(w.name)}</b><span>${h(w.years || bn(w.works.length) + "টি রচনা")}</span></button>`;
  const col = w => `<div class="col">${card(w)}<ul class="works">${w.works.map(k => `<li><button data-go="${k.id}"><b>${h(k.name)}</b><small>${h(k.genre)}, ${h(k.years)}</small></button></li>`).join("")}</ul></div>`;
  let maxCol = 4;
  function rows(list) {
    const n = list.length, per = Math.ceil(n / Math.ceil(n / maxCol)), out = [];
    for (let i = 0; i < n; i += per) out.push(`<div class="row">${list.slice(i, i + per).map(col).join("")}</div>`);
    return `<div class="rows">${out.join("")}</div>`;
  }
  function tree(a) { // picks the column count whose shape fits the screen best
    let best = 4, diff = 99; const want = Math.max(.7, cv.clientWidth / cv.clientHeight);
    for (let c = 2; c <= 6; c++) { maxCol = c; draw(a); const t = $("world").firstChild, d = Math.abs(Math.log(t.offsetWidth / t.offsetHeight / want)); if (d < diff) { diff = d; best = c; } }
    maxCol = best; draw(a); wires();
  }
  function draw(a) {
    $("world").innerHTML = `<div class="tree"><svg aria-hidden="true"></svg>
      <button class="root node" data-go="${a.id}"><b>${h(a.name)}</b><span>${a.years}</span></button>
      <div class="branches">${a.branches.map(b => {
        if (b.kind === "person") return `<div class="branch" data-b="${b.id}">${card(b.person, true)}<div class="pill node">রচনা</div>${rows(b.person.groups)}</div>`;
        return `<div class="branch" data-b="${b.id}"><button class="bnode node" data-go="${b.id}"><b>${h(b.name)}</b><span>${b.years}</span></button><div class="pill node">${b.id === "loko" ? "পালা ও সংগ্রাহক" : "কবি ও লেখক"}</div>${rows(b.writers)}</div>`;
      }).join("")}</div></div>`;
    $("jump").innerHTML = a.branches.map(b => `<button data-jump="${b.id}">${h(b.person ? b.person.name : b.name)}</button>`).join("");
  }
  function box(el) { let x = 0, y = 0, n = el; const t = $("world").firstChild; while (n && n !== t) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x, y, w: el.offsetWidth, h: el.offsetHeight, cx: x + el.offsetWidth / 2, b: y + el.offsetHeight }; }
  function wires() {
    const t = $("world").firstChild, p = [], heads = [];
    const down = (x, y) => heads.push(`M${x - 7} ${y - 12}h14l-7 12z`), right = (x, y) => heads.push(`M${x - 10} ${y - 6}v12l10-6z`);
    const root = box(t.querySelector(".root")), brs = [...t.querySelectorAll(".branch")], mid = root.b + 30;
    const fan = (sx, sy, y, targets) => {
      p.push(`M${sx} ${sy}V${y}`);
      const xs = targets.map(o => o.cx).concat(sx), a = Math.min(...xs), b = Math.max(...xs);
      if (b - a > 1) p.push(`M${a} ${y}H${b}`);
      targets.forEach(o => { p.push(`M${o.cx} ${y}V${o.y - 8}`); down(o.cx, o.y - 3); });
    };
    fan(root.cx, root.b, mid, brs.map(b => box(b.firstElementChild)));
    for (const b of brs) {
      const pill = b.querySelector(".pill"); if (!pill) continue;
      const top = box(b.firstElementChild), pl = box(pill), rs = [...b.querySelectorAll(".row")];
      p.push(`M${top.cx} ${top.b}V${pl.y - 8}`); down(top.cx, pl.y - 2);
      const tx = box(b.querySelector(".rows")).x + 4, y0 = box(rs[0]).y - 28;
      rs.forEach((r, i) => {
        const cards = [...r.querySelectorAll(".card")].map(box);
        if (!i) fan(pl.cx, pl.b, y0, cards);
        else { const y = box(r).y - 28; p.push(`M${Math.min(cards[0].cx, pl.cx)} ${y0}H${tx}V${y}H${cards[0].cx}`); fan(cards[0].cx, y, y, cards); }
        if (i === 0 && rs.length > 1) p.push(`M${cards[0].cx} ${y0}H${tx}`);
      });
      b.querySelectorAll(".col").forEach(c => {
        const k = box(c.querySelector(".card")), li = [...c.querySelectorAll(".works button")].map(box), x = k.x + 12; if (!li.length) return;
        const cy = o => o.y + o.h / 2; p.push(`M${x} ${k.b}V${cy(li[li.length - 1])}`);
        li.forEach(o => { p.push(`M${x} ${cy(o)}H${o.x - 8}`); right(o.x - 2, cy(o)); });
      });
    }
    const s = t.querySelector("svg"); s.setAttribute("width", t.offsetWidth); s.setAttribute("height", t.offsetHeight);
    s.innerHTML = `<path d="${p.join("")}"/><path class="h" d="${heads.join("")}"/>`;
  }

  /* ---------- pan and zoom ---------- */
  const cv = $("canvas"), world = $("world"); let z = 1, x = 0, y = 0;
  const MIN = .08, MAX = 2.5;
  function paint(ease) {
    const t = world.firstChild; if (!t) return;
    const W = cv.clientWidth, H = cv.clientHeight, w = t.offsetWidth * z, hh = t.offsetHeight * z, m = 120;
    x = Math.min(W - m, Math.max(m - w, x)); y = Math.min(H - m, Math.max(m - hh, y));
    world.classList.toggle("ease", !!ease); world.style.transform = `translate(${x}px,${y}px) scale(${z})`; $("zv").textContent = bn(Math.round(z * 100)) + "%";
  }
  function zoomAt(f, px, py, ease) { const n = Math.min(MAX, Math.max(MIN, z * f)); px ??= cv.clientWidth / 2; py ??= cv.clientHeight / 2; x = px - (px - x) * n / z; y = py - (py - y) * n / z; z = n; paint(ease); }
  function fit() { const t = world.firstChild; z = Math.min(1, (cv.clientWidth - 24) / t.offsetWidth, (cv.clientHeight - 70) / t.offsetHeight); x = (cv.clientWidth - t.offsetWidth * z) / 2; y = 52; paint(true); }
  function home() {
    const t = world.firstChild, r = box(t.querySelector(".root")), W = cv.clientWidth;
    z = Math.max(W < 600 ? .55 : .57, Math.min(.9, (W - 20) / t.offsetWidth));
    x = W / 2 - r.cx * z; y = 54 - r.y * z; paint();
  }
  function centre(el, zz) { const b = box(el); if (zz) z = zz; x = cv.clientWidth / 2 - b.cx * z; y = Math.min(cv.clientHeight * .4, cv.clientHeight / 2) - (b.y + Math.min(b.h, 160) / 2) * z; paint(true); }
  $("zin").onclick = () => zoomAt(1.25, null, null, true); $("zout").onclick = () => zoomAt(.8, null, null, true); $("zfit").onclick = fit;
  const stage = document.querySelector(".stage"), isFull = () => stage.classList.contains("full");
  function setFull(on) { // iPhone has no element full screen, so the class alone must be enough
    stage.classList.toggle("full", on); document.documentElement.classList.toggle("lock", on); $("hint").classList.remove("on");
    if (on && stage.requestFullscreen) stage.requestFullscreen().catch(() => { }); else if (!on && document.fullscreenElement) document.exitFullscreen();
    $("zfull").setAttribute("aria-pressed", on); paint();
  }
  $("zfull").onclick = () => setFull(!isFull());
  document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && isFull()) setFull(false); });
  addEventListener("keydown", e => { if (e.key === "Escape" && isFull() && !document.fullscreenElement) setFull(false); });
  let ht; cv.addEventListener("wheel", e => {
    if (!e.ctrlKey && !e.metaKey && !isFull()) { $("hint").textContent = "Ctrl চেপে স্ক্রল করলে ছোট-বড় হবে"; $("hint").classList.add("on"); clearTimeout(ht); ht = setTimeout(() => $("hint").classList.remove("on"), 1100); return; }
    e.preventDefault(); $("hint").classList.remove("on"); const r = cv.getBoundingClientRect(); zoomAt(Math.exp(-Math.max(-100, Math.min(100, e.deltaY)) * .0025), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  /* Touch: up/down swipe scrolls the page, sideways swipe moves the tree, two fingers move and zoom it.
     In full screen one finger moves the tree in every direction. */
  const pts = new Map(); let moved = 0, pinch = null, axis = null, tips = 0;
  cv.addEventListener("pointerdown", e => {
    if (e.button || e.target.closest(".zoom,.jump")) return;
    if (!pts.size) { moved = 0; axis = e.pointerType === "touch" && !isFull() ? "?" : "free"; }
    pts.set(e.pointerId, [e.clientX, e.clientY]); pinch = null; if (pts.size > 1) axis = "free";
  });
  addEventListener("pointermove", e => {
    const o = pts.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1];
    if (pts.size === 1) {
      if (axis === "?") { if (Math.hypot(dx, dy) < 8) return; axis = Math.abs(dy) > Math.abs(dx) ? "page" : "free"; }
      moved += Math.abs(dx) + Math.abs(dy);
      if (axis === "free" && moved > 6) { cv.classList.add("drag"); x += dx; y += dy; paint(); }
    }
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) {
      const [a, b] = [...pts.values()], r = cv.getBoundingClientRect(), n = [Math.hypot(a[0] - b[0], a[1] - b[1]), (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top]; moved = 99;
      if (pinch) { x += n[1] - pinch[1]; y += n[2] - pinch[2]; zoomAt(n[0] / pinch[0], n[1], n[2]); } pinch = n;
    }
  });
  const two = e => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); };
  cv.addEventListener("touchstart", two, { passive: false }); cv.addEventListener("touchmove", two, { passive: false });
  cv.addEventListener("pointercancel", e => { // the browser took the swipe to scroll the page
    if (e.pointerType !== "touch" || isFull() || tips++ > 1) return;
    $("hint").textContent = "দুই আঙুলে সরান ও ছোট-বড় করুন"; $("hint").classList.add("on"); clearTimeout(ht); ht = setTimeout(() => $("hint").classList.remove("on"), 1500);
  });
  const up = e => { pts.delete(e.pointerId); pinch = null; if (!pts.size) cv.classList.remove("drag"); };
  addEventListener("pointerup", up); addEventListener("pointercancel", up);
  cv.addEventListener("click", e => { if (moved > 6 && !e.target.closest(".zoom,.jump")) { e.stopPropagation(); e.preventDefault(); } moved = 0; }, true);
  cv.addEventListener("dblclick", e => { if (e.target.closest("button")) return; const r = cv.getBoundingClientRect(); zoomAt(1.5, e.clientX - r.left, e.clientY - r.top, true); });
  cv.addEventListener("keydown", e => {
    const k = { "+": () => zoomAt(1.25, null, null, true), "=": () => zoomAt(1.25, null, null, true), "-": () => zoomAt(.8, null, null, true), "0": fit, ArrowLeft: () => { x += 80; paint(true); }, ArrowRight: () => { x -= 80; paint(true); }, ArrowUp: () => { y += 80; paint(true); }, ArrowDown: () => { y -= 80; paint(true); } }[e.key];
    if (k && !e.ctrlKey && !e.metaKey) { e.preventDefault(); k(); }
  });
  cv.addEventListener("focusin", () => { cv.scrollLeft = cv.scrollTop = 0; });
  cv.addEventListener("scroll", () => { cv.scrollLeft = cv.scrollTop = 0; });
  let rw = 0; new ResizeObserver(() => { if (rw && rw !== cv.clientWidth) paint(); rw = cv.clientWidth; }).observe(cv);

  /* ---------- right panel ---------- */
  const tagsOf = q => q.tags.map(t => `<span class="tag">${h(t)}</span>`).join("");
  const sec = (t, b) => b ? `<div class="sec"><h3>${t}</h3>${b}</div>` : "";
  const facts = e => e.info.length ? `<ul class="facts">${e.info.map(i => `<li>${rich(i, e)}</li>`).join("")}</ul>` : "";
  const wl = (list, sub, n) => `<div class="wl">${list.map(w => `<button data-go="${w.id}"><b class="${n ? "n" : ""}">${h(w.name)}</b><small>${h(sub(w))}</small></button>`).join("")}</div>`;
  const workSub = w => `${w.genre}, ${w.years}`;
  const pqs = qs => [...qs].sort((a, b) => !!b.tags.length - !!a.tags.length).map(q => `<div class="pq"><p>${h(q.q)}</p>${tagsOf(q)}<button data-ans aria-expanded="false">উত্তর দেখুন</button><div class="ans" hidden><b>${rich(q.a)}</b><div>${rich(q.why)}</div></div></div>`).join("");
  function panel(e) {
    const P = $("panel"), w = e.writer, b = e.branch || (w && w.branch);
    const crumbs = [e !== e.age && e.age, b && b.kind === "branch" && b !== e && b, w, e.group].filter(Boolean);
    const title = { age: "যুগ", branch: "যুগের অংশ" }[e.kind];
    const qt = (e.quotes || []).map(q => [q, null]).concat(e.kind === "writer" ? e.works.flatMap(k => k.quotes.map(q => [q, k])) : []);
    P.innerHTML = `<button class="x" data-close aria-label="বন্ধ করুন"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <div class="ph">${w || e.kind === "writer" ? medal(w || e) : ""}<div><h2 class="${e.kind === "work" ? "w" : ""}">${h(e.name)}</h2>
      <p>${h(e.kind === "work" ? `${e.genre}, ${e.years}` : e.kind === "group" ? w.name : e.years || "")}${title ? `, ${title}` : ""}</p>${e.title ? `<p class="ti">${h(e.title)}</p>` : ""}${e.kind === "writer" && PORTRAITS[e.id] ? `<p class="cr">ছবি: ${h(PORTRAITS[e.id])}</p>` : ""}</div></div>
      ${crumbs.length ? `<div class="crumb">${crumbs.map(c => `<button class="lk" data-go="${c.id}">${h(c.name)}</button>`).join("")}</div>` : ""}
      ${e.kind === "work" ? sec("লেখক", wl([w], o => o.title, 1)) : ""}
      ${sec(e.kind === "work" ? "মূল কথা" : "পরীক্ষার জন্য জরুরি তথ্য", facts(e))}
      ${e.kind === "age" ? sec("যুগের ভাগ", wl(e.branches.filter(o => o.kind !== "person"), o => o.years, 1)) + sec("লেখক", wl(e.branches.flatMap(o => o.person ? [o.person] : o.writers), o => `${o.years}, ${o.title}`, 1)) : ""}
      ${e.kind === "branch" ? sec("লেখক", wl(e.writers, o => `${o.years}, ${o.title}`, 1)) : ""}
      ${sec("বিখ্যাত পঙ্‌ক্তি", qt.map(([q, k]) => `<blockquote>${h(q)}${k ? `<button class="lk" data-go="${k.id}">${h(k.name)}</button>` : ""}</blockquote>`).join(""))}
      ${e.groups && e.groups.length ? e.groups.map(g => sec(h(g.name), wl(g.works, workSub))).join("") : e.works ? sec("রচনা", wl(e.works, workSub)) : ""}
      ${sec("বিগত ও গুরুত্বপূর্ণ প্রশ্ন", pqs(e.kind === "age" ? e.quiz.filter(q => !q.refs.some(r => r.kind !== "age")).concat() : e.kind === "group" ? [] : e.qs || []))}
      ${e.kind === "work" && w.works.length > 1 ? sec("একই লেখকের আরও রচনা", wl(w.works.filter(k => k !== e).slice(0, 8), workSub)) : ""}`;
    P.scrollTop = 0;
  }

  /* ---------- navigation ---------- */
  function go(id, from) {
    const e = D.ent[id]; if (!e) return go("prachin");
    const fresh = e.age !== age && e.kind !== "age" || (e.kind === "age" && e !== age), a = e.kind === "age" ? e : e.age;
    if (fresh) { age = a; document.documentElement.style.setProperty("--age", a.color); tree(a); home(); tabs(); quizStart(); photos(a); const t = $("tabs").querySelector("[aria-current=true]"); t && ($("tabs").scrollLeft = t.offsetLeft - 60); }
    document.querySelectorAll(".sel").forEach(n => n.classList.remove("sel"));
    const n = world.querySelector(`[data-go="${CSS.escape(id)}"]`);
    if (n) { n.classList.add("sel"); if (from !== "tree" && e.kind !== "age") centre(n, Math.max(z, .8)); }
    sel = e; panel(e);
    $("panel").classList.toggle("sheet", !!from && e.kind !== "age" && innerWidth <= 860);
    document.title = `${e.name} | বাংলা সাহিত্যের বৃক্ষ`;
  }
  const here = () => { try { return decodeURIComponent(location.hash.slice(1)).normalize("NFC"); } catch (e) { return ""; } };
  let via = null;
  function nav(id, from) { via = from || "link"; if (here() === id) { go(id, via); via = null; } else location.hash = id; }
  addEventListener("hashchange", () => { go(here(), via || "link"); via = null; });
  document.addEventListener("click", e => {
    const g = e.target.closest("[data-go]"), j = e.target.closest("[data-jump]"), a = e.target.closest("[data-ans]");
    if (g) { e.preventDefault(); const tab = g.closest("#tabs"); nav(g.dataset.go, g.closest("#world") ? "tree" : tab ? "tab" : "link"); $("results").hidden = true; if (!tab && !g.closest("#world,#panel")) document.querySelector(".stage").scrollIntoView({ block: "start" }); else if (tab && scrollY > 80) scrollTo(0, 0); }
    else if (j) { const b = world.querySelector(`[data-b="${j.dataset.jump}"]`), k = Math.max(.5, Math.min(1, (cv.clientWidth - 30) / b.offsetWidth)); z = k; const o = box(b); x = cv.clientWidth / 2 - o.cx * k; y = 60 - o.y * k; paint(true); }
    else if (a) { const o = a.nextElementSibling; o.hidden = !o.hidden; a.setAttribute("aria-expanded", !o.hidden); a.textContent = o.hidden ? "উত্তর দেখুন" : "উত্তর লুকান"; }
    else if (e.target.closest("[data-close]")) $("panel").classList.remove("sheet");
    if (!e.target.closest(".search")) $("results").hidden = true;
  });

  /* ---------- search ---------- */
  const fold = s => bn(s).toLowerCase().normalize("NFC").replace(/[’‘'\u200c\u200d।,:;-]/g, "").replace(/ী/g, "ি").replace(/ূ/g, "ু").replace(/ণ/g, "ন").replace(/[শষ]/g, "স").replace(/ঁ/g, "").replace(/\s+/g, " ");
  const bank = Object.values(D.ent).filter(e => e.name).map(e => ({ e, n: fold(e.name), t: fold([e.title || "", e.info.join(" ")].join(" ")), q: (e.quotes || []).map(q => [q, fold(q)]) }));
  let hits = [], at = 0;
  $("q").addEventListener("input", () => {
    const v = fold($("q").value.trim()), R = $("results"); if (v.length < 2) { R.hidden = true; return; }
    hits = bank.map(b => { const q = b.q.find(o => o[1].includes(v)); return { e: b.e, q, s: b.n === v ? 0 : b.n.startsWith(v) ? 1 : b.n.split(" ").some(w => w.startsWith(v)) ? 2 : q ? 3 : b.n.includes(v) ? 4 : b.t.includes(v) ? 5 : 9 }; }).filter(o => o.s < 9).sort((a, b) => a.s - b.s || (a.e.kind === "writer" ? -1 : 0) - (b.e.kind === "writer" ? -1 : 0)).slice(0, 14); at = 0;
    R.innerHTML = hits.length ? hits.map((o, i) => `<button data-go="${o.e.id}" class="${i ? "" : "on"}"><b>${h(o.e.name)}</b><small>${h(o.q ? o.q[0] : o.e.kind === "work" ? `${o.e.writer.name}, ${o.e.genre}` : o.e.title || o.e.years || o.e.writer.name)}</small></button>`).join("") : "<p>কিছু পাওয়া যায়নি। অন্য বানানে লিখে দেখুন।</p>"; R.hidden = false;
  });
  $("q").addEventListener("keydown", e => {
    if (e.key === "Escape") { $("results").hidden = true; return; } if (!hits.length || $("results").hidden) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); at = (at + (e.key === "ArrowDown" ? 1 : hits.length - 1)) % hits.length; [...$("results").children].forEach((b, i) => { b.classList.toggle("on", i === at); if (i === at) b.scrollIntoView({ block: "nearest" }); }); }
    if (e.key === "Enter") { e.preventDefault(); $("results").children[at].click(); $("q").blur(); }
  });

  /* ---------- quiz ---------- */
  let Q = null, tick = null;
  const rnd = s => { let a = 2166136261; for (const c of s) a = Math.imul(a ^ c.charCodeAt(0), 16777619); return () => ((a = Math.imul(a ^ a >>> 15, 2246822507) + 0x9e3779b9 | 0) >>> 0) / 4294967296; };
  const opts = q => { const r = rnd(q.id + ":" + Q.seed), o = [q.a, ...q.wrong]; for (let i = 3; i > 0; i--) { const j = r() * (i + 1) | 0;[o[i], o[j]] = [o[j], o[i]]; } return o; };
  const save = () => store.set("quiz-" + age.id, { ans: Q.ans, seed: Q.seed });
  function quizStart(reset, mode) {
    clearInterval(tick); const s = reset ? {} : store.get("quiz-" + age.id, {});
    Q = { mode: mode || "practice", ans: s.ans || {}, seed: s.seed || (reset ? Date.now() % 1e6 : 1), filter: "all", done: false, left: 1800 };
    if (Q.mode === "exam") { Q.ans = {}; tick = setInterval(() => { Q.left--; const t = $("clock"); if (t) t.textContent = clock(); if (Q.left <= 0) finish(); }, 1000); }
    else if (reset) save();
    quiz(); if (reset) tabs();
  }
  const clock = () => bn(`${Math.floor(Q.left / 60)}:${String(Q.left % 60).padStart(2, "0")}`);
  const shown = () => Q.mode === "practice" || Q.done;
  const tally = () => { let ok = 0, no = 0; for (const q of age.quiz) if (Q.ans[q.n] != null) Q.ans[q.n] === q.a ? ok++ : no++; return { ok, no }; };
  function qCard(q) {
    const a = Q.ans[q.n], open = Q.done || (Q.mode === "practice" && a != null);
    return `<article class="q" id="q${q.n}"><div class="t"><i>${bn(q.n)}</i><span>${h(q.q)}</span></div>${tagsOf(q)}
      <div class="ops">${opts(q).map(o => `<button data-q="${q.n}" data-o="${h(o)}" ${open ? "disabled" : ""} class="${open ? (o === q.a ? "ok" : o === a ? "no" : "") : o === a ? "pick" : ""}">${h(o)}</button>`).join("")}</div>
      ${open ? `<div class="why">${rich(q.why)}</div>` : ""}</article>`;
  }
  function bar() {
    const t = tally(), n = t.ok + t.no;
    $("qbar").innerHTML = (Q.mode === "exam" && !Q.done ? `<span class="score">সময় বাকি <span id="clock">${clock()}</span></span><span>${bn(n)}/৫০</span>` : `<span class="score">${bn(n)}/৫০, সঠিক <i>${bn(t.ok)}</i>, ভুল <u>${bn(t.no)}</u></span>`) +
      `<div class="dots">${age.quiz.map(q => { const a = Q.ans[q.n]; return `<button data-dot="${q.n}" aria-label="প্রশ্ন ${bn(q.n)}" class="${a == null ? "" : shown() ? (a === q.a ? "ok" : "no") : "pick"}">${bn(q.n)}</button>`; }).join("")}</div>` +
      (Q.mode === "exam" && !Q.done ? `<button class="btn" data-finish>জমা দিন</button>` : `<button class="btn alt" data-reset>আবার শুরু করুন</button>`);
  }
  function quiz() {
    const t = tally(), prev = age.quiz.filter(q => q.tags.length).length;
    const list = age.quiz.filter(q => Q.filter === "all" || (Q.filter === "prev" ? q.tags.length : Q.ans[q.n] != null && Q.ans[q.n] !== q.a));
    const f = (k, l) => `<button data-filter="${k}" aria-pressed="${Q.filter === k}">${l}</button>`, m = (k, l) => `<button data-mode="${k}" aria-pressed="${Q.mode === k}">${l}</button>`;
    const sc = t.ok - t.no * .5;
    $("quiz").innerHTML = `<div class="qh"><h2><span>${h(age.name)}</span> থেকে ৫০টি কুইজ<p>${Q.mode === "exam" ? "সময় ৩০ মিনিট। সঠিক উত্তরে ১, ভুল উত্তরে ০.৫০ কাটা যাবে।" : "উত্তর দিলেই সঠিক উত্তর ও ব্যাখ্যা দেখাবে।"}</p></h2>
      <div class="seg" role="group" aria-label="কুইজের ধরন">${m("practice", "অনুশীলন")}${m("exam", "পরীক্ষা")}</div>
      ${Q.mode === "practice" || Q.done ? `<div class="seg" role="group" aria-label="প্রশ্ন বাছাই">${f("all", "সব প্রশ্ন")}${prev ? f("prev", `বিগত প্রশ্ন (${bn(prev)})`) : ""}${f("wrong", "ভুল উত্তর")}</div>` : ""}</div>
      ${Q.mode === "exam" && Q.done ? `<div class="result" id="res"><b>${bn(sc)}</b><span>৫০ নম্বরের মধ্যে<br>সঠিক ${bn(t.ok)}, ভুল ${bn(t.no)}, উত্তর দেননি ${bn(50 - t.ok - t.no)}</span></div>` : ""}
      ${prev ? `<p class="qnote">পরীক্ষার নাম থাকলে বোঝায়, ওই বিষয়টি সেই পরীক্ষায় এসেছিল; প্রশ্নের ভাষা ও বিকল্প উত্তর সামান্য আলাদা হতে পারে।</p>` : ""}
      <div class="bar" id="qbar"></div><div class="qs">${list.map(qCard).join("") || `<p class="none">${Q.filter === "wrong" ? "এখনো কোনো ভুল উত্তর নেই।" : "কোনো প্রশ্ন নেই।"}</p>`}</div>`;
    bar();
  }
  function finish() { clearInterval(tick); Q.done = true; quiz(); $("res").scrollIntoView({ block: "center" }); }
  $("quiz").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
    if (d.q) { const q = age.quiz[d.q - 1]; Q.ans[q.n] = d.o; if (Q.mode === "practice") { save(); tabs(); } const c = $("q" + q.n), t = document.createElement("div"); t.innerHTML = qCard(q); c.innerHTML = t.firstElementChild.innerHTML; bar(); }
    else if (d.dot) { let c = $("q" + d.dot); if (!c) { Q.filter = "all"; quiz(); c = $("q" + d.dot); } c.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); }
    else if (d.mode) quizStart(false, d.mode);
    else if (d.filter) { Q.filter = d.filter; quiz(); }
    else if ("reset" in d) quizStart(true, Q.mode);
    else if ("finish" in d) finish();
  });

  const start = () => go(here() || "prachin", null);
  (document.fonts && document.fonts.ready ? Promise.race([Promise.all(["700 20px 'Noto Serif Bengali'", "800 20px 'Noto Serif Bengali'", "400 16px 'Hind Siliguri'", "400 16px 'Bengali Digits'"].map(f => document.fonts.load(f, "বাংলা ১"))), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).then(start, start);
})();
