/* data/*.js-এর সাধারণ লেখা পড়ে যুগ, লেখক, রচনা ও প্রশ্ন বানায়। */
(function (g) {
  const nfc = s => s.normalize("NFC");
  const bn = g.bn = s => String(s).replace(/[0-9]/g, d => "০১২৩৪৫৬৭৮৯"[d]);
  /* ছবি না থাকলে নামের আদ্যক্ষর: শামসুর রাহমান -> শা রা */
  g.initials = name => { const w = nfc(name).replace(/\(.*?\)/g, "").trim().split(/\s+/), f = x => (x.match(/^[\u0985-\u09b9\u09dc-\u09df]\u09bc?(?:\u09cd[\u0995-\u09b9]\u09bc?)*[\u09be-\u09cc\u0981]*/) || [x[0]])[0]; return w.length > 1 ? f(w[0]) + " " + f(w[w.length - 1]) : f(w[0]); };
  const slug = s => nfc(s).toLowerCase().replace(/[^a-z0-9ঀ-ৣ০-৿]+/g, "-").replace(/^-|-$/g, "");
  const bits = s => (s || "").split(";;").map(x => x.trim()).filter(Boolean);
  /* B35 = ৩৫তম বিসিএস, B49b = ৪৯তম বিসিএস (বাংলা) */
  const tag = t => bn(t.replace(/^B(\d+)(b?)$/, (_, n, b) => `${n}${n === "10" ? "ম" : "তম"} বিসিএস${b ? " (বাংলা)" : ""}`));
  g.parseAges = function (raw) {
    const ages = [], ent = {};
    const add = e => { if (ent[e.id]) throw Error("duplicate id " + e.id); ent[e.id] = e; return e; };
    for (const text of raw) {
      let age, br, wr, holder;
      for (const line of nfc(text).split("\n")) {
        if (!line.trim()) continue;
        const k = line[0], r = line.slice(1).split("|").map(x => x.trim()), f = r.map(bn);
        if (k === "#") { age = add({ kind: "age", id: r[0], name: f[1], years: f[2], color: r[3], tag: f[4], info: [], branches: [], quiz: [] }); ages.push(age); }
        else if (k === "+") age.info.push(f.join("|"));
        else if (k === "@") {
          if (r[0].startsWith("p ")) { br = { kind: "person", id: "p-" + r[0].slice(2), age, writers: [] }; age.branches.push(br); continue; }
          br = add({ kind: "branch", id: r[0], name: f[1], years: f[2], info: bits(f[3]), age, writers: [] }); age.branches.push(br);
        }
        else if (k === "*") {
          wr = add({ kind: "writer", id: r[0], name: f[1], years: f[2], icon: r[3], title: f[4], info: bits(f[5]), age, branch: br, works: [], groups: [] });
          if (br.kind === "person") br.person = wr; else br.writers.push(wr);
          holder = wr;
        }
        else if (k === "~") { holder = add({ kind: "group", id: r[0], name: f[1], icon: r[2], info: bits(f[3]), age, writer: wr, works: [] }); wr.groups.push(holder); }
        else if (k === "-") {
          const w = add({ kind: "work", id: wr.id + "." + slug(r[0]), name: f[0], genre: f[1], years: f[2], info: bits(f[3]), quotes: bits(f[4]), age, writer: wr, icon: wr.icon });
          wr.works.push(w); if (holder !== wr) { holder.works.push(w); w.group = holder; }
        }
        else if (k === "?") age.quiz.push({ id: age.id + "-" + (age.quiz.length + 1), n: age.quiz.length + 1, q: f[0], a: f[1], wrong: [f[2], f[3], f[4]], tags: r[5] ? r[5].split(",").map(x => tag(x.trim())) : [], why: f[6] || "", age, refs: [] });
        else throw Error("bad line: " + line);
      }
    }
    return { ages, ent };
  };

  /* ---- নামের তালিকা: লেখকের নাম যেকোনো জায়গায়, রচনার নাম ‘ ’ চিহ্নের ভেতরে থাকলে link হয় ---- */
  const ALIAS = { "রবীন্দ্রনাথ": "tagore", "নজরুল": "kazinazrul", "মধুসূদন দত্ত": "modhusudan", "বঙ্কিমচন্দ্র": "bankim", "শরৎচন্দ্র": "sarat", "বিদ্যাসাগর": "vidyasagar", "ভারতচন্দ্র": "bharatchandra", "মুকুন্দরাম": "mukundaram", "রামমোহন রায়": "rammohan", "বিহারীলাল": "biharilal", "জীবনানন্দ": "jibanananda", "বিভূতিভূষণ": "bibhuti", "শহীদুল্লাহ": "shahidullah", "সুনীতিকুমার": "suniti", "মাগন ঠাকুর": "magan", "গরীবুল্লাহ": "goribullah", "বেগম রোকেয়া": "rokeya", "নজিবর রহমান": "najibar", "লুৎফর রহমান": "lutfar", "দীনেশচন্দ্র সেন": "dinesh", "চন্দ্রকুমার দে": "dineshloko", "গোবিন্দদাস": "gobindadas", "লালন": "lalon", "ভানুসিংহ": "tagore", "দাশু রায়": "dashu", "নিধু বাবু": "nidhubabu", "কৃত্তিবাস": "krittibas", "মানোএল": "manoel", "হ্যালহেড": "halhed", "জগদীশ": null };
  const WALIAS = { "চর্যাপদ": "charya", "বীরাঙ্গনা": "বীরাঙ্গনা কাব্য", "আমীর হামজা": "আমীর হামজা প্রথম পর্ব", "কৃত্তিবাসী রামায়ণ": "শ্রীরাম পাঁচালি", "ইসলামের জয়": null };
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const norm = s => nfc(s).replace(/[^ঀ-ৣ০-৿ ]+/g, " ").replace(/\s+/g, " ").trim();
  g.buildIndex = function (D) {
    const who = new Map(), what = new Map();
    const put = (n, e) => { n = nfc(n); if (!what.has(n)) what.set(n, []); what.get(n).push(e); };
    for (const e of Object.values(D.ent)) {
      if (e.kind === "writer") who.set(e.name, e);
      else if (e.kind === "work") put(e.name.replace(/ \(.*\)$/, ""), e);
    }
    for (const a in ALIAS) if (ALIAS[a]) { if (!D.ent[ALIAS[a]]) throw Error("alias " + a); who.set(nfc(a), D.ent[ALIAS[a]]); }
    for (const a in WALIAS) { const t = WALIAS[a]; if (!t) continue; const e = D.ent[t] || (what.get(nfc(t)) || [])[0]; if (!e) throw Error("alias " + a); put(a, e); }
    const names = [...who.keys()].sort((a, b) => b.length - a.length);
    const B = "\\u0980-\\u0983\\u0985-\\u09e3\\u09f0-\\u09ff\\u200c\\u200d";
    const re = new RegExp("‘([^‘’]+)’|(?<![" + B + "])(" + names.map(esc).join("|") + ")(য়ের|ের|এর|র|কে|তে|ে|ও|ই)?(?![" + B + "])", "g");
    const pick = (n, ctx, text) => {
      const c = what.get(n); if (!c) return null; if (c.length === 1) return c[0];
      const w = ctx && (ctx.writer || ctx);
      return c.find(x => x.writer === w) || c.find(x => x.writer && text.includes(x.writer.name)) || c.find(x => ctx && x.age === ctx.age) || c[0];
    };
    D.link = function (text, ctx) { // -> [{t}|{t,e}]
      const whole = who.get(text) || pick(text, ctx, text);
      if (whole && whole !== ctx) return [{ t: text, e: whole }];
      const out = []; let i = 0;
      const push = (from, to, e) => { if (from > i) out.push({ t: text.slice(i, from) }); out.push({ t: text.slice(from, to), e }); i = to; };
      for (const m of text.matchAll(re)) {
        const e = m[1] ? pick(m[1], ctx, text) : who.get(m[2]);
        if (!e || e === ctx) continue;
        m[1] ? push(m.index + 1, m.index + 1 + m[1].length, e) : push(m.index, m.index + m[0].length, e);
      }
      if (i < text.length) out.push({ t: text.slice(i) });
      return out;
    };
    const grams = Object.values(D.ent).filter(e => e.kind === "work").flatMap(w => w.quotes.map(q => [w, norm(q)]));
    for (const age of D.ages) for (const q of age.quiz) {
      const txt = q.q + " ¦ " + q.a, set = new Set(), ctx = { age };
      const whole = who.get(q.a) || pick(q.a, ctx, txt);
      if (whole) set.add(whole);
      for (const m of txt.matchAll(re)) {
        if (m[2]) { set.add(who.get(m[2])); continue; }
        const e = pick(m[1], ctx, txt); if (e) set.add(e);
        else { const p = norm(m[1]); if (p.length > 11) for (const [w, t] of grams) if (t.includes(p) || p.includes(t)) set.add(w); }
      }
      for (const e of [...set]) if (e.writer) set.add(e.writer);
      q.refs = [...set];
      for (const e of q.refs) (e.qs = e.qs || []).push(q);
    }
    for (const e of Object.values(D.ent)) if (e.kind === "writer") { const s = new Set(e.qs || []); e.works.forEach(w => (w.qs || []).forEach(q => s.add(q))); e.qs = [...s]; }
    return D;
  };
})(typeof window !== "undefined" ? window : globalThis);
