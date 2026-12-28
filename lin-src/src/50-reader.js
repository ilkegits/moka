var PINYIN = DATA.pinyin;
var table = () => {
    let i = {},
      e = (n, s, a = 0) =>
        s
          .split(" ")
          .filter(Boolean)
          .forEach((r) => {
            i[r] = { act: n, soft: a };
          });
    return {
      T: i,
      put: e,
      mix: (n, s, a) =>
        e(
          n,
          s
            .split(" ")
            .flatMap((r) => a.split(" ").map((o) => r + o))
            .join(" "),
        ),
    };
  },
  id = "零一二三四五六七八九",
  zw = (i) =>
    i
      .normalize("NFKC")
      .replace(/2(?=\s*[个瓶杯盒包串根颗袋件条])/g, "两")
      .replace(/\d+/g, (e) => (e.length === 2 && e !== "12" && +e > 9 ? (e[0] > 1 ? id[e[0]] : "") + "十" + (+e[1] ? id[e[1]] : "") : [...e].map((t) => id[t]).join(""))),
  hanziOf = (i) => [...zw(i)].filter((e) => /[一-鿿]/.test(e)),
  soundsOf = (i) => (PINYIN[i] || i).split(" "),
  sameSound = (i, e) => i === e || soundsOf(i).some((t) => soundsOf(e).includes(t)),
  mo = (i) => i.match(/^([zcs]h|[bpmfdtnlgkhjqxrzcsyw])?/)[0],
  wm = (i, e) =>
    soundsOf(i).some((t) => /^[a-z]/.test(t) && soundsOf(e).some((n) => /^[a-z]/.test(n) && ((mo(t) && mo(t) === mo(n)) || t.slice(mo(t).length) === n.slice(mo(n).length)))),
  reader = (i, e) => {
    let t = Object.entries(i)
        .map(([l, h]) => ({ w: [...l], ...h }))
        .sort((l, h) => h.w.length - l.w.length),
      n = (l, h, c, u, f) => {
        for (let g = c; g < u;) {
          let _ = t.find((m) => g + m.w.length <= u && f(m, l, g));
          _ ? (h.push({ act: _.act, i: g, n: _.w.length, soft: _.soft, exact: _.w.every((m, d) => m === l[g + d]) }), (g += _.w.length)) : (h.push({ act: null, i: g, n: 1 }), g++);
        }
        return h;
      },
      s = (l, h, c) => l.w.every((u, f) => u === h[c + f]),
      a = (l, h, c) => l.w.length > 1 && !l.soft && l.w.every((u, f) => sameSound(u, h[c + f])),
      r = (l, h, c) =>
        l.w.length > 1 && !l.w.includes("的") && e.test(l.act) && l.w.every((u, f) => sameSound(u, h[c + f]) || wm(u, h[c + f])) && l.w.some((u, f) => sameSound(u, h[c + f])),
      o = (l) => {
        let h = hanziOf(l),
          c = n(h, [], 0, h.length, (g, _, m) => s(g, _, m) || a(g, _, m)),
          u = [];
        for (let g = 0; g < c.length; g++) {
          if (c[g].act) {
            u.push(c[g]);
            continue;
          }
          let _ = g;
          for (; _ + 1 < c.length && !c[_ + 1].act;) _++;
          (u.push(...n(h, [], c[g].i, c[_].i + 1, r).map((m) => ({ ...m, near: 1 }))), (g = _));
        }
        let f = u.reduce((g, _) => g + _.n * (_.act ? (_.act === "x" ? 0.4 : _.near ? 0.5 : _.exact ? 1 : 0.8) : -0.6), 0) / Math.max(1, h.length);
        return { text: l, cs: h, acts: u, score: f };
      };
    return (l) => {
      let h = l
          .map((u, f) => {
            let g = o(u);
            return { ...g, score: g.score - f * 0.06 };
          })
          .sort((u, f) => f.score - u.score),
        c = h[0] || { text: "", cs: [], acts: [] };
      return { text: c.text, cs: c.cs, raw: c.acts.filter((u) => u.act), acts: c.acts.map((u) => u.act).filter((u) => u && u !== "x") };
    };
  },
  alike = (i, e) => {
    let t = hanziOf(i),
      n = hanziOf(e);
    if (!t.length || !n.length) return 0;
    let s = Array.from({ length: t.length + 1 }, () => new Float32Array(n.length + 1));
    for (let a = 1; a <= t.length; a++)
      for (let r = 1; r <= n.length; r++) s[a][r] = Math.max(s[a - 1][r - 1] + (sameSound(t[a - 1], n[r - 1]) ? 1 : wm(t[a - 1], n[r - 1]) ? 0.5 : 0), s[a - 1][r], s[a][r - 1]);
    return s[t.length][n.length] / t.length;
  };
