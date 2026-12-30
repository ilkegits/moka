// Your own look: hair, hat, skin and eyes, seen on Lin while you choose. The shapes are in 88-hair-hats.js.
var LOOK_SETS = {
    cut: { short: "Short", buzz: "Buzz cut", bald: "Bald", curtain: "Curtain bangs", bob: "Bob", bun: "Bun" },
    hair: { black: ["#221D2C", "#463F5E"], brown: ["#4A2C20", "#7A4C34"], chestnut: ["#6E3A20", "#A05A34"], blond: ["#B8862E", "#E8C060"], red: ["#8E3018", "#C85A2C"], silver: ["#A8A4A8", "#DCD8DC"], pink: ["#C8527E", "#F08AA8"], blue: ["#2A4A8E", "#4E7AC8"] },
    hat: { none: "No hat", cap: "Cap", beanie: "Beanie", bucket: "Bucket hat", straw: "Straw hat", beret: "Beret", headphones: "Headphones" },
    hatc: { red: ["#C8323A", "#9A2028"], black: ["#3A3644", "#24202C"], white: ["#F4EFE6", "#CFC6B6"], blue: ["#3A72B4", "#285286"], green: ["#4E8A54", "#376A3E"], yellow: ["#E8B84A", "#B8862A"], pink: ["#E88AA0", "#B85E74"] },
    skin: { light: ["#FBE0C8", "#EAB89C"], fair: ["#F3C9A6", "#DDA27F"], tan: ["#DDA878", "#BE8456"], brown: ["#B87C50", "#965E38"], dark: ["#8A5636", "#6A3E26"], deep: ["#5E3A28", "#46281C"] },
    eyes: { brown: ["#241A26", "#6A4434"], blue: ["#1A2C4E", "#4A86C8"], green: ["#1E3A2A", "#4E9A5E"], hazel: ["#3A2A14", "#A8783A"], grey: ["#2A303A", "#8A98A8"], violet: ["#2E1E4A", "#8A6AC4"] },
  },
  LOOK_FIRST = { cut: "short", hair: "black", hat: "none", hatc: "red", skin: "fair", eyes: "brown" },
  LOOK_FROM = { hair: [HAIR, HAIR2], skin: [SKIN, SKIN2], eyes: ["#241A26", "#6A4434"], hatc: [HA, HB] },
  LOOK_TABS = { cut: ["Hair", ["cut", "hair"]], hat: ["Hat", ["hat", "hatc"]], skin: ["Skin", ["skin"]], eyes: ["Eyes", ["eyes"]] },
  // an old save, or a word nobody knows, falls back to the first look
  lookNow = (k) => (LOOK_SETS[k][Q.look[k]] ? Q.look[k] : LOOK_FIRST[k]),
  lookTint = () => {
    let t = {};
    for (let k in LOOK_FROM) {
      let to = LOOK_SETS[k][lookNow(k)];
      lookNow(k) !== LOOK_FIRST[k] && LOOK_FROM[k].forEach((c, n) => (t[c] = to[n]));
    }
    return Object.keys(t).length ? t : null;
  },
  dressHead = (tint) => {
    let hat = lookNow("hat"),
      from = headOf(lookNow("cut"), hat === "none" ? "" : hat),
      s = FOLK.lin.P;
    for (let k of ["head", "shut"]) {
      s[k].userData.own && s[k].geometry.dispose();
      s[k].geometry = tint ? recolor(from[k], tint) : from[k];
      s[k].userData.own = tint ? 1 : 0;
      // the man with your face has your hair too
      FOLK.tw && (FOLK.tw.P[k].geometry = s[k].geometry);
    }
  },
  // the little heads on the buttons: this haircut or hat, with everything else as it is now
  lookPic = (k, o) => {
    let cut = k === "cut" ? o : lookNow("cut"),
      hat = k === "hat" ? o : "none",
      tint = lookTint(),
      key = [cut, hat, JSON.stringify(tint)].join();
    PICS[key] ??= headPic(cut, hat === "none" ? "" : hat, tint || {});
    return PICS[key];
  },
  lookTab = "cut",
  avatar = () => {
    let back = { yaw: S.yaw, el: S.el, zoom: S.zoom, d: S.d, r: S.r };
    getOff(1);
    el("#avatar").hidden = !1;
    bar("avatar");
    let names = { cut: "Hairstyle", hair: "Hair colour", hat: "Hat", hatc: "Hat colour", skin: "Skin", eyes: "Eyes" },
      // a colour for what is not there is not offered
      idle = (k) => k === "hatc" && lookNow("hat") === "none",
      paint = () => {
        // the row of heads stays where you slid it
        let slid = el("#looks .tiles")?.scrollLeft || 0,
          tab = lookTab,
          n = (paint.n = (paint.n || 0) + 1);
        el("#looks").innerHTML =
          `<nav aria-label="What to change">${Object.entries(LOOK_TABS)
            .map(([k, [n]]) => `<button data-tab="${k}" aria-pressed="${k === lookTab}">${n}</button>`)
            .join("")}</nav>` +
          LOOK_TABS[lookTab][1]
            .filter((k) => !idle(k))
            .map((k) => {
              let words = typeof LOOK_SETS[k][LOOK_FIRST[k]] === "string";
              return `<div role="group" aria-label="${names[k]}"><span class="${words ? "tiles" : "dots"}">${Object.entries(LOOK_SETS[k])
                .map(([o, v]) => (words ? `<button class="word" data-k="${k}" data-o="${o}" aria-pressed="${o === lookNow(k)}"><i></i>${v}</button>` : `<button data-k="${k}" data-o="${o}" aria-label="${cap(o)}" aria-pressed="${o === lookNow(k)}" style="--c:${v[k === "hair" || k === "eyes" ? 1 : 0]}"></button>`))
                .join("")}</span></div>`;
            })
            .join("");
        let row = el("#looks .tiles");
        if (!row) return;
        (paint.tab === tab ? (row.scrollLeft = slid) : row.querySelector?.("[aria-pressed=true]")?.scrollIntoView?.({ inline: "center", block: "nearest" })), (paint.tab = tab);
        // one head at a time, so the picture behind keeps moving
        (async () => {
          for (let b of row.querySelectorAll?.(".word") || []) {
            if (n !== paint.n || el("#avatar").hidden) return;
            b.firstChild.innerHTML = picImg(lookPic(b.dataset.k, b.dataset.o));
            await wait(0);
          }
        })();
      };
    paint();
    el("#looks").onclick = (e) => {
      let b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.tab) return (lookTab = b.dataset.tab), ding(784, 0, 0.05), paint();
      ((Q.look[b.dataset.k] = b.dataset.o), save(), dress(), carry(), ding(988, 0, 0.06), paint(), did("look"));
    };
    el("#shut4").onclick = () => {
      (Object.assign(S, back), (S.stand = null), onward());
    };
    // look him in the face, near enough to see the eyes
    ((S.stand = { d: 1.9 }), Object.assign(S, { yaw: S.r + 0.25, el: 0.05, zoom: 1, d: 1.9, face: 0 }));
    mode("look");
  };
