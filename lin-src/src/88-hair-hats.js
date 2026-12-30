// Hair and hats only the player wears. A shape gets x (left and right), y (downwards, the eyes are at 24) and z (forwards), in dots, and gives back a colour.
var stubble = (i, e, t) => (ui(i, e, t) > 0.62 ? HAIR2 : HAIR),
  shine = (i, e, t) => ui(tn(i / 2), tn(e / 6), tn(t / 2)) > 0.9,
  // buzz cut: lies close to the skull, with a straight line over the forehead
  buzzHair = (i, e, t) => {
    let side = De(i) > 9.6;
    return e <= 26 && inEll(i, e, t, 0, 17, -0.4, 13.5, 13, 13.8) && !(t > 4 && e > (side ? 17 : 12)) && !(t > 0 && e > 21) ? stubble(i, e, t) : 0;
  },
  baldHead = (i, e, t) => (e <= 29 && !(t > 0 && e > 22) && inEll(i, e, t, 0, 18, -0.6, 12.9, 13.6, 13.2) && !(t > 5 && e > 15) ? SKIN : 0),
  // long hair, parted in the middle: the bangs open like curtains and end at the cheeks
  curtainHair = (i, e, t) => {
    let x = De(i),
      hem = 57 + 2.5 * ui(tn(i / 3), 1, tn(t / 4));
    // each bang is a lock that starts at the parting, swings over the temple and flicks out at the cheek
    if (t > 1 && e >= 7 && !(x < 1 && e > 9)) {
      let low = curve([[1, 10.5], [4, 13.5], [7, 17.5], [9.5, 23], [11.5, 30], [13, 34], [18, 36]], x),
        up = curve([[9, -9], [13, 4], [15, 20], [17.5, 30]], x),
        out = curve([[7, 0], [18, 0.6], [26, 1.4], [33, 3.6], [36, 4]], e);
      if (e <= low && e >= up && inEll(i, e, t, 0, 18.5, 0, 15.8 + out, 20, 16.4)) return e > low - 1.6 || (x > 10 && e > 27 && e < 29) || shine(i, e, t) ? HAIR2 : HAIR;
    }
    if (x < 1 && e < 8 && t > 2 && inEll(i, e, t, 0, 15.5, 0, 14.7, 14, 14.8)) return HAIR2;
    let top = e <= 14 && !(x < 1 && t > 2) && inEll(i, e, t, 0, 15.5, 0, 15.2, 14.4, 15.2),
      w = curve([[14, 15], [30, 15.6], [48, 15.2], [60, 12.5]], e),
      back = e > 12 && e < hem && t < (e < 24 ? 1 : -4) && t > -curve([[12, 15.4], [38, 14.6], [60, 12]], e) && (x / w) ** 4 + (t / 15.4) ** 4 < 1,
      z = curve([[12, 0], [34, 1], [44, 7], [60, 8.5]], e),
      lock = e > 12 && e < hem - 3 && x > curve([[12, 10.8], [34, 10.8], [46, 8], [60, 8]], e) && x < w && De(t - z) < curve([[12, 6], [36, 6.5], [46, 4], [60, 2.4]], e);
    return top || back || lock ? (((e === 7 || e === 8) && t > -5 && ui(tn(i / 4), e, tn(t / 3)) > 0.5) || (e > 16 && (tn(i / 2) * 7 + tn(t / 3) * 3 + 90) % 5 === 0 && ui(tn(i / 2), tn(e / 9), 2) > 0.45) ? HAIR2 : HAIR) : 0;
  },
  // with a hat on, the knot of the bun sits low at the back
  lowBun = (i, e, t) => (inEll(i, e, t, 0, 25, -17, 6.2) ? (e < 22 && ui(i, e, t) > 0.6 ? HAIR2 : HAIR) : inEll(i, e, t, 0, 24, -13.5, 4.4) ? "#D8404A" : HAIRS.clerk(i, e, t)),
  // ---- hats: a is the main colour, b the darker one; both are changed to the colour you pick
  HA = "#C8323B",
  HB = "#9A2029",
  HATS = {
    // line = from where down the hair shows again
    cap: { line: 12, f: (i, e, t) => (e < 13 && inEll(i, e, t, 0, 14, -0.3, 16.3, 14.4, 16.3) ? (e < 1 && bn(i, t) < 2.4 ? HB : e > 10 || (i === 0 && t < 13) || (De(De(i) - 8) < 0.6 && e > 1) ? HB : HA) : t > 8 && De(e - 11.5 - so(0, t - 13) * 0.32 + De(i) * 0.06) < 1.1 && (i / 13.4) ** 2 + ((t - 10) / 16.5) ** 2 < 1 ? (t > 23 || De(i) > 11.5 ? HB : HA) : 0) },
    beanie: {
      line: 13,
      f: (i, e, t) => {
        let r = bn(i, t + 0.3);
        if (e > 6 && e < 14) return r < 17 - (e === 13 || e === 7 ? 0.7 : 0) ? (tn((Math.atan2(i, t) * 17) / 2.4) & 1 ? HB : HA) : 0;
        return e < 7 && inEll(i, e, t, 0, 12, -0.8, 16, 16, 16) ? ((tn((Math.atan2(i, t) * 17) / 2.4) & 1) && e > -1 ? HB : HA) : 0;
      },
    },
    bucket: {
      line: 11,
      f: (i, e, t) => {
        let r = bn(i, t);
        if (e > -2 && e < 11) return r < curve([[-1, 13], [0, 14.4], [10, 16.4]], e) ? (e > 8 || e === 0 ? HB : HA) : 0;
        return e > 10 && e < 17 && De(r - curve([[11, 16.6], [16, 21.4]], e)) < 1.3 ? (e === 13 || e === 16 ? HB : HA) : 0;
      },
    },
    straw: {
      line: 12,
      f: (i, e, t) => {
        let r = bn(i, t),
          weave = (tn(r / 2) + tn((Math.atan2(i, t) * 14) / 3)) & 1;
        if (e < 11 && e > -3 && r < curve([[-2, 11.5], [0, 14], [10, 16.2]], e)) return e > 5 ? (e === 10 ? HB : HA) : (i + e + t + 90) % 3 ? "#E8C878" : "#D0A854";
        return De(e - 11 - (r - 16) * 0.12) < 1.1 && r < 26.5 ? (r > 25.3 ? "#B88C3E" : weave ? "#E8C878" : "#D9B562") : 0;
      },
    },
    beret: { line: 8, f: (i, e, t) => (inEll(i, e, t, 1.6, -4, -1, 1.5, 3, 1.5) ? HB : e < 10 && inEll(i - 2, e - i * 0.12, t, 0, 3.4, -1, 18.6, 6.8, 17.6) ? HA : e > 6 && e < 11 && bn(i, t) < 15.9 ? HB : 0) },
    headphones: {
      f: (i, e, t) => {
        let x = De(i);
        if (((e - 23) / 6.4) ** 2 + ((t + 0.5) / 5.8) ** 2 < 1 && x > 11.5 && x < 19.5) return x > 18.4 && bn(e - 23, t + 0.5) < 2.6 ? "#F4EFE6" : x < 15 ? "#2E2A36" : x < 16.5 ? HB : HA;
        return De(t + 0.5) < 2.3 && e < 22 && De(Math.sqrt((i / 18) ** 2 + ((e - 18) / 21) ** 2) - 1) < 0.07 ? HA : 0;
      },
    },
  },
  CUTS = {
    short: { f: HAIRS.lin, face: {} },
    buzz: { f: buzzHair, face: {} },
    bald: { f: baldHead, face: {} },
    curtain: { f: curtainHair, face: LADY, long: 1 },
    bob: { f: HAIRS.girl, face: LADY },
    bun: { f: HAIRS.clerk, hat: lowBun, face: LADY },
  },
  HEADS = {},
  // every head is made once, when it is first chosen
  topOf = (cut, hat) => {
    let c = CUTS[cut],
      h = HATS[hat],
      hair = (h && h.line && c.hat) || c.f,
      top = h ? (i, e, t) => h.f(i, e, t) || (h.line && (e < h.line || (e < h.line + 6 && bn(i, t) > 15.4)) ? 0 : hair(i, e, t)) : hair;
    return headShape(top, c.face);
  },
  headOf = (cut, hat) => {
    let key = cut + (hat || "");
    if (HEADS[key]) return HEADS[key];
    let c = CUTS[cut],
      h = HATS[hat],
      shape = topOf(cut, hat),
      r = h ? 28 : 24,
      g = vox(shape(0), [-r, r], [-8, c.long ? 61 : 41], [-r, h ? 29 : 24], 4, { alts: [shape(1)] });
    return (HEADS[key] = { head: g, shut: g.alts[0] });
  },
  // a small picture of a head, read straight from the shape: much quicker than making the whole head.
  // What is seen is kept, so another colour (tint: colour -> colour) costs nothing
  SEEN = {},
  headPic = (cut, hat, tint = {}, n = 60) => {
    let q = (SEEN[cut + hat] ||= headSeen(cut, hat, n)),
      c = document.createElement("canvas"),
      g = c.getContext("2d"),
      im = ((c.width = c.height = n), g.createImageData(n, n));
    q.forEach((v, o) => v && (rgbOf(tint[v[0]] || v[0]).forEach((k, e) => (im.data[o * 4 + e] = Math.min(255, k * 255 * v[1]))), (im.data[o * 4 + 3] = 255)));
    return (g.putImageData(im, 0, 0), c.toDataURL());
  },
  headSeen = (cut, hat, n) => {
    let f = topOf(cut, hat)(0),
      out = Array(n * n).fill(0),
      far = new Float32Array(n * n).fill(-99),
      [co, si] = [Math.cos(0.35), Math.sin(0.35)];
    for (let b = 0; b < n; b++)
      for (let a = 0; a < n; a++) {
        let u = a + 0.5 - n / 2,
          y = b - n / 2 + 19 + (CUTS[cut].long ? 4 : 0),
          deep = Math.floor(Math.sqrt(Math.max(0, 30 * 30 - u * u))),
          o = b * n + a;
        for (let d = deep; d > -deep; d--) {
          let q = f(Math.round(u * co - d * si), y, Math.round(u * si + d * co));
          if (!q) continue;
          far[o] = d;
          out[o] = [q, 0.99 + (b ? Math.max(-0.12, Math.min(0.1, (d - far[o - n]) * 0.03)) : 0)];
          break;
        }
      }
    return out;
  };
