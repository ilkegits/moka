// Your own look: hair, skin and eyes, seen on Lin while you choose.
var LOOK_SETS = {
    hair: { black: ["#221D2C", "#463F5E"], brown: ["#4A2C20", "#7A4C34"], chestnut: ["#6E3A20", "#A05A34"], blond: ["#B8862E", "#E8C060"], red: ["#8E3018", "#C85A2C"], silver: ["#A8A4A8", "#DCD8DC"], pink: ["#C8527E", "#F08AA8"], blue: ["#2A4A8E", "#4E7AC8"] },
    skin: { light: ["#FBE0C8", "#EAB89C"], fair: ["#F3C9A6", "#DDA27F"], tan: ["#DDA878", "#BE8456"], brown: ["#B87C50", "#965E38"], dark: ["#8A5636", "#6A3E26"], deep: ["#5E3A28", "#46281C"] },
    eyes: { brown: ["#241A26", "#6A4434"], blue: ["#1A2C4E", "#4A86C8"], green: ["#1E3A2A", "#4E9A5E"], hazel: ["#3A2A14", "#A8783A"], grey: ["#2A303A", "#8A98A8"], violet: ["#2E1E4A", "#8A6AC4"] },
    cut: { short: "lin", bob: "girl", bun: "clerk" },
  },
  LOOK_FROM = { hair: ["#221D2C", "#463F5E"], skin: ["#F3C9A6", "#DDA27F"], eyes: ["#241A26", "#6A4434"] },
  lookTint = () => {
    let t = {};
    for (let k in LOOK_FROM) {
      let to = LOOK_SETS[k][Q.look[k]];
      to && LOOK_FROM[k].forEach((c, n) => (t[c] = to[n]));
    }
    return Object.keys(t).length ? t : null;
  },
  dressHead = (tint) => {
    let s = FOLK.lin.P,
      from = FOLK[LOOK_SETS.cut[Q.look.cut] || "lin"].P;
    HEADS.lin ||= { head: s.head.geometry, shut: s.shut.geometry };
    for (let k of ["head", "shut"]) {
      let base = from === s ? HEADS.lin[k] : from[k].geometry;
      s[k].userData.own && s[k].geometry.dispose();
      s[k].geometry = tint ? recolor(base, tint) : base;
      s[k].userData.own = tint ? 1 : 0;
    }
  },
  HEADS = {},
  avatar = () => {
    let back = { yaw: S.yaw, el: S.el, zoom: S.zoom, d: S.d, r: S.r };
    getOff(1);
    el("#set").hidden = !0;
    el("#avatar").hidden = !1;
    let names = { cut: "Hairstyle", hair: "Hair", skin: "Skin", eyes: "Eyes" },
      paint = () => {
        el("#looks").innerHTML = Object.keys(names)
          .map((k) => {
            let now = Q.look[k] || { cut: "short", hair: "black", skin: "fair", eyes: "brown" }[k];
            return `<div role="group" aria-label="${names[k]}"><b>${names[k]}</b><span>${Object.keys(LOOK_SETS[k])
              .map((o) => (k === "cut" ? `<button class="word" data-k="${k}" data-o="${o}" aria-pressed="${o === now}">${cap(o)}</button>` : `<button data-k="${k}" data-o="${o}" aria-label="${cap(o)}" aria-pressed="${o === now}" style="--c:${LOOK_SETS[k][o][k === "skin" ? 0 : 1]}"></button>`))
              .join("")}</span></div>`;
          })
          .join("");
      };
    paint();
    el("#looks").onclick = (e) => {
      let b = e.target.closest("button");
      if (!b) return;
      ((Q.look[b.dataset.k] = b.dataset.o), save(), dress(), carry(), ding(988, 0, 0.06), paint(), did("look"));
    };
    el("#shut4").onclick = () => {
      (Object.assign(S, back), (S.stand = null), onward());
    };
    // look him in the face, near enough to see the eyes
    ((S.stand = { d: 1.9 }), Object.assign(S, { yaw: S.r + 0.25, el: 0.05, zoom: 1, d: 1.9, face: 0 }));
    mode("look");
  };
