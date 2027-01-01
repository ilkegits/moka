// Night. One number, NIGHT.nt (0 day, 1 night), dims everything in the shared shading (70). Three things then give light:
// - EM: for every painted window, sign and shop front a second picture of what shines at night (made here from the day picture)
// - LMAP: one picture of the town from above with the light of every lantern, street lamp and shop front on it, so light costs nothing per lamp
// - EMIT: the plain colours of lantern glass and lamps, when they are drawn with glow
var NIGHT = { nt: { value: 0 }, lm: { value: null }, lr: { value: new THREE.Vector4() } },
  EM = {},
  ROADS = [], // every piece of asphalt, for the street lamps
  EMIT = new Set(["#E8302A", "#F6C24A", "#F6A83A", "#FFE9C0", "#FFE6A0", "#F6D08A", "#F2D08A", "#FF4A3A", "#FFC83A", "#3AE88A", "#D8282A", "#8CD0E8", "#FFE0A0", "#FFF4D8", "#F08A3A", "#FFD070", "#FF5AC8", "#5AD0FF", "#B45AFF", "#F4F0FF"]),
  BEAMS = [],
  // how many windows one picture holds, across and up: each one is lit or dark by itself
  PANES = { tt_stone: [1, 1], tt_stone2: [1, 1], tt_flat: [1, 1], tt_bay: [1, 1], xt_win: [1, 1], xt_win2: [1, 1], xt_brown: [1, 1], xt_flats: [2, 1], xt_flats2: [2, 1], bk_stone: [1, 1], bk_pale: [1, 1], ps_stone: [1, 1], ps_glass: [5, 1], tw_blue: [4, 6], tw_green: [4, 6], sc_flat: [2, 1], sc_bay: [1, 1], ja_mall: [3, 1], ja_teal: [4, 3], ja_flat: [2, 1], bd_arch: [1, 1], bd_col: [1, 2], bd_deco: [2, 1], bd_red: [1, 1], bd_stone: [1, 1], nj_cream: [1, 1], nj_hotel: [2, 2], nj_white: [2, 1], up_brick: [1, 1], up_cream: [1, 1], up_grey: [1, 1], win2: [1, 1], wk_brick: [1, 1], wk_stone: [1, 1], wk_arch: [1, 1], yu_win: [4, 1], sh_door: [1, 1], tw_a: [4, 6], tw_b: [4, 6], tw_c: [4, 6], tw_fin: [8, 4], tw_dark: [5, 4], tw_gold: [5, 5], tw_band: [4, 5], hh_shiku: [1, 1], hh_cream: [2, 1], hh_rose: [2, 1], hh_fins: [1, 1], hh_glitter: [4, 4], ns_pink: [2, 1], ns_snack: [1, 1], nj_rbrick: [1, 1], nj_warm: [2, 1] },
  nightPictures = () => {
    let c = document.createElement("canvas"),
      g = c.getContext("2d", { willReadFrequently: !0 });
    for (let id in TEXS) {
      let sign = /^(sign.*|board.*|to_.*|min_.*|nj_v\d|bz_v\d|bz_silk|bz_tea|bz_gold|bz_post|nj_clockad|nj_ad\d|bd_clock|ring\d|nj_bund|nj_stop|ja_(sign|hall|buddha|tier|lotus))$/.test(id),
        shop = /^(sh_(?!door)|front_|bz_shop|nj_stone)/.test(id),
        warm = /^(win|bz_win|wk_arch|nj_white|fridge|shelf|ja_(win|door|arch|round)|su_(win|shop|door|buddha|dark|pagoda))$/.test(id),
        tower = /^tw_/.test(id),
        pane = PANES[id],
        flood = /^ns_(food|hotel|gold|goldroof)$/.test(id); // houses in floodlight: warm, brightest above each ledge
      if (!(sign || shop || warm || pane || flood || id === "pearl" || id === "view_city")) continue;
      let im = TEXS[id].image,
        w = (c.width = im.width),
        h = (c.height = im.height);
      (g.clearRect(0, 0, w, h), g.drawImage(im, 0, 0));
      let p = g.getImageData(0, 0, w, h).data,
        o = new Uint8Array(w * h * 4);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          let k = (y * w + x) * 4,
            q = ((h - 1 - y) * w + x) * 4,
            [r, e, b] = [p[k], p[k + 1], p[k + 2]],
            l = (r * 0.3 + e * 0.59 + b * 0.11) / 255,
            put = (R, G, B, A) => ((o[q] = Math.min(255, R)), (o[q + 1] = Math.min(255, G)), (o[q + 2] = Math.min(255, B)), (o[q + 3] = A));
          if (sign) put(r * 0.95, e * 0.95, b * 0.95, 255);
          else if (flood) { let m = 0.42 + (0.55 * y) / h; b > r ? put(255, 196, 112, 255) : put(r * m, e * m * 0.74, b * m * 0.42, 255); }
          else if (shop) { let m = l > 0.42 ? 1 : 0.42; put(r * m, e * m * 0.96, b * m * 0.86, 255); }
          else if (id === "pearl") r - e > 40 ? put(255, 96, 150, 255) : put(r * 0.62, e * 0.34, b * 0.62, 255);
          else if (id === "view_city") y > h * 0.35 && wo(x * 3.1 + y * 17.7) > 0.86 && b < 235 ? put(255, 206, 120, 255) : 0;
          else if (warm && r > 200 && r - b > 45) put(r, e * 0.94, b * 0.8, 255);
          else if (pane && (tower ? l > 0.3 : b - r > 12 && l < 0.86)) { let m = 0.72 + 0.4 * l; put(255 * m, 204 * m, 126 * m, 0); }
        }
      let t = new THREE.DataTexture(o, w, h);
      ((t.wrapS = t.wrapT = THREE.RepeatWrapping), (t.magFilter = pane ? THREE.LinearFilter : THREE.NearestFilter), (t.minFilter = pane ? THREE.LinearMipmapLinearFilter : THREE.NearestMipmapLinearFilter), (t.generateMipmaps = !0), (t.colorSpace = THREE.NoColorSpace), (t.needsUpdate = !0), (EM[id] = t));
    }
  },
  // the lines every material of the game gets (see shader in 70). own: the plain colour, col: with its daytime light
  NIGHTHEAD = `uniform float nt;uniform sampler2D lm;uniform vec4 lr;
#ifdef EMAP
uniform sampler2D em;uniform vec3 gd;
#endif
`,
  NIGHTBODY = `
#ifndef INVIEW
if(nt>0.&&vW.x<600.){
#else
if(nt>0.){
#endif
vec2 q=(floor(vW.xz*10.)/10.+.05-lr.xy)*lr.zw;
vec4 l=texture2D(lm,q);l.rgb*=1.-clamp((abs(vW.y-l.a*16.)-2.4)/4.6,0.,1.);
#ifdef INVIEW
l=vec4(0.);
#endif
float m=max(l.r,max(l.g,l.b));if(m>.01)l.rgb*=floor(m*8.+.6)/8./m;
#ifdef WHO
vec3 a=vec3(.50,.50,.66);l.rgb=mix(l.rgb,vec3(m)*vec3(1.,.95,.9),.55);
#else
vec3 a=vec3(.27,.31,.52);
#endif
m=max(l.r,max(l.g,l.b));vec3 c=min(col*(a*(1.-.75*m)+l.rgb*vec3(1.06,1.,.88)),vec3(1.));
#ifdef SEA
float u=floor(vW.x*2.2),z=floor(vW.z*7.),s=fract(sin(u*12.99)*43758.55),d=fract(sin(u*7.13+z*78.23)*43758.55);
if(s>.6&&d>.62)c=mix(c,s>.93?vec3(1.,.42,.62):vec3(1.,.78,.44),.42);
#endif
#ifdef LAMP
c=own;
#endif
#ifdef WHO
if(own.r>.99&&own.g>.94&&own.g<.97&&own.b>.8&&own.b<.83)c=own;
#endif
#ifdef EMAP
#ifdef WALL
vec4 e=textureGrad(em,tp,tx,ty);
#else
vec4 e=texture2D(em,vMapUv);
#endif
vec2 w=floor(vMapUv*gd.xy);
float h=fract(sin(dot(w,vec2(12.99,78.23)))*43758.55),j=fract(h*57.3);
c=max(c,e.rgb*max(e.a,step(h,gd.z))*mix(vec3(1.),j<.3?vec3(.86,.98,1.3):vec3(1.,.9,.76),(1.-e.a)*.8));
#endif
col=mix(col*mix(vec3(1.),vec3(1.1,.88,.80),4.*nt*(1.-nt)),c,nt);
}
`;

// street lamps along every road that has a pavement: on the kerb, a lamp every 13 metres, left and right in turn
function streetLamps(i) {
  let { add, flat, plane } = i,
    G = { glow: 1 },
    lanes = ROUTE_POINTS.map(layRoute),
    inRoad = (x, z, r) => ROADS.some((q) => x > q[0] - r && x < q[1] + r && z > q[2] - r && z < q[3] + r),
    // the places where one talks: no lamp in front of a counter (people who are not made yet have no place)
    spots = SPOTS.flatMap((p) => { try { return [p.at()]; } catch { return []; } }).filter((p) => p && isFinite(p[0])),
    put = [],
    good = (x, z, ox, oz) =>
      walkable(x, z) && walkable(x + ox * 0.75, z + oz * 0.75) && !MOUTHS_FREE.some((q) => x > q[0] && x < q[1] && z > q[2] && z < q[3]) && !inRoad(x, z, 0.12) && inRoad(x - ox * 0.5, z - oz * 0.5, 0) &&
      !POSTS.some((p) => Math.hypot(p[0] - x, p[1] - z) < p[2] + 0.75) && !put.some((p) => Math.hypot(p[0] - x, p[1] - z) < 6) &&
      ![[-1.3, 0], [1.3, 0], [0, -1.3], [0, 1.3]].some(([a, b]) => !inRoad(x + a, z + b, 0) && !walkable(x + a * 0.6, z + b * 0.6)) &&
      !lanes.some((w) => w.some((p) => Math.abs(p.x - x) < 1.25 && Math.abs(p.z - z) < 1.25)) &&
      !spots.some((p) => Math.hypot(p[0] - x, p[1] - z) < 2.6) && !PLACES.some((p) => Math.hypot(p[3] - x, p[4] - z) < 1.5) && air(x, 1, z) && air(x, 3, z);
  for (let [x0, x1, z0, z1] of ROADS) {
    let along = x1 - x0 > z1 - z0,
      [a, c] = along ? [x0, x1] : [z0, z1];
    if (c - a < 8) continue;
    for (let s of [-1, 1])
      for (let u = a + 3 + (s > 0 ? 6.5 : 0); u < c - 1; u += 13)
        for (let e of [0, 1.4, -1.4, 2.8, -2.8, 4.2]) {
          let v = along ? (s < 0 ? z0 : z1) + s * 0.34 : (s < 0 ? x0 : x1) + s * 0.34,
            [x, z, ox, oz] = along ? [u + e, v, 0, s] : [v, u + e, s, 0];
          if (!good(x, z, ox, oz)) continue;
          put.push([x, z, ox, oz]);
          break;
        }
  }
  for (let [x, z, ox, oz] of put) {
    let c = "#2E3A40",
      b = (w, h, d, X, Y, Z, k = c, g = {}) => add(new THREE.BoxGeometry(w, h, d), flat(k, g), x - ox * X, Y, z - oz * X, 0, { nc: g.glow });
    (b(0.22, 0.34, 0.22, 0, 0.17), b(0.09, 3.3, 0.09, 0, 1.8), add(new THREE.BoxGeometry(ox ? 0.66 : 0.07, 0.07, ox ? 0.07 : 0.66), flat(c), x - ox * 0.3, 3.42, z - oz * 0.3));
    (b(0.32, 0.06, 0.32, 0.56, 3.36), b(0.22, 0.3, 0.22, 0.56, 3.18, 0, "#FFE0A0", G), b(0.27, 0.05, 0.27, 0.56, 3.01));
    (post(x, z, 0.2), LAMPLIGHT.push([x - ox * 0.7, 2.2, z - oz * 0.7, 8, 1, 0.8, 0.5, 0.95]));
  }
}
// lights that are no lantern: [x, y, z, how far, red, green, blue, how strong]
var LAMPLIGHT = [];
// the palace is lit from below, like the real one
for (let x = -20; x <= 20; x += 5) LAMPLIGHT.push([x, 3.2, -26.6, 6.5, 1, 0.66, 0.36, 0.8]);
// the town from above, 2 dots a metre; the fourth number of each dot is how high up its light hangs
function lightMap() {
  let x0 = -182, z0 = -454, w = 1030, h = 1758, k = 2,
    acc = new Float32Array(w * h * 5),
    list = [...LAMPLIGHT],
    v = new THREE.Vector3(),
    n = new THREE.Vector3();
  scene.updateMatrixWorld(!0);
  scene.traverse((o) => {
    if (!o.isMesh || !o.visible || !o.material.night) return;
    let { id, c, lamp } = o.material.night;
    v.setFromMatrixPosition(o.matrixWorld);
    if (inRooms(v.x, v.z)) return;
    if (lamp) list.push([v.x, Math.min(v.y, v.y * 0.6 + 1), v.z, 4.6, 1, 0.56, 0.27, 0.62]);
    else if (c === "#FFF4D8" && v.y > 4) list.push([v.x, 2.2, v.z, 8, 1, 0.82, 0.54, 0.7]);
    else if (c === "#E8302A") list.push([v.x, Math.max(1.4, v.y - 0.8), v.z, 3.8, 1, 0.42, 0.2, 0.42]);
    else if (id && o.geometry.type === "PlaneGeometry" && /^(sh_(?!door)|front_|bz_shop|nj_stone|win$|bz_win|fridge)/.test(id)) {
      let e = o.matrixWorld.elements, wide = o.geometry.parameters.width;
      n.set(e[8], 0, e[10]);
      if (n.length() < 0.5) return;
      n.normalize();
      for (let q = Math.max(1, Math.round(wide / 4)), j = 0; j < q; j++) {
        let s = ((j + 0.5) / q - 0.5) * wide;
        list.push([v.x + n.x * 1.1 + n.z * s, Math.max(1.2, v.y - 0.4), v.z + n.z * 1.1 - n.x * s, 4.4, 1, 0.74, 0.42, 0.62]);
      }
    }
  });
  for (let [x, y, z, r, R, G, B, s] of list) {
    let a = (x - x0) * k, b = (z - z0) * k, m = r * k;
    for (let j = Math.max(1, Math.ceil(b - m)); j < Math.min(h - 1, b + m); j++)
      for (let i = Math.max(1, Math.ceil(a - m)); i < Math.min(w - 1, a + m); i++) {
        let d = Math.hypot(i + 0.5 - a, j + 0.5 - b) / m;
        if (d >= 1) continue;
        let f = s * (1 - d) ** 1.5 * (1 + d * 0.5), t = (j * w + i) * 5;
        ((acc[t] = 1 - (1 - acc[t]) * (1 - f * R)), (acc[t + 1] = 1 - (1 - acc[t + 1]) * (1 - f * G)), (acc[t + 2] = 1 - (1 - acc[t + 2]) * (1 - f * B)), (acc[t + 3] += f * y), (acc[t + 4] += f));
      }
  }
  let px = new Uint8Array(w * h * 4);
  for (let t = 0; t < w * h; t++) {
    for (let j = 0; j < 3; j++) px[t * 4 + j] = acc[t * 5 + j] * 255;
    px[t * 4 + 3] = acc[t * 5 + 4] ? (acc[t * 5 + 3] / acc[t * 5 + 4]) * 15.9 : 32;
  }
  let t = new THREE.DataTexture(px, w, h);
  ((t.magFilter = t.minFilter = THREE.LinearFilter), (t.needsUpdate = !0), (NIGHT.lm.value = t), NIGHT.lr.value.set(x0, z0, k / w, k / h), (NIGHT.count = list.length));
}
// two soft beams on the road in front of a car
function headlights(g, moto) {
  let c = document.createElement("canvas"),
    e = c.getContext("2d");
  ((c.width = 20), (c.height = 40));
  for (let y = 0; y < 40; y++)
    for (let x = 0; x < 20; x++) {
      let far = 1 - y / 40, side = Math.abs(x - 9.5) / (3.5 + far * 6.5), f = Math.max(0, 1 - side) ** 0.7 * (1 - far) ** 0.9 * 0.5;
      f = Math.round(f * 8) / 8;
      ((e.fillStyle = `rgb(${255 * f},${226 * f},${160 * f})`), e.fillRect(x, y, 1, 1));
    }
  BEAMS.tex ||= Object.assign(new THREE.CanvasTexture(c), { magFilter: THREE.NearestFilter, colorSpace: THREE.NoColorSpace });
  // it only adds light: the fourth number of the picture (which thing is this, for the outlines) stays as it is
  BEAMS.mat ||= new THREE.MeshBasicMaterial({ map: BEAMS.tex, transparent: !0, depthWrite: !1, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
  let m = new THREE.Mesh(new THREE.PlaneGeometry(moto ? 1.6 : 2.7, 5.4), BEAMS.mat);
  (m.rotation.set(-PI / 2, 0, PI), m.position.set(0, 0.032, (moto ? 0.9 : 1.75) + 2.6), (m.visible = !1), g.add(m), BEAMS.push(m));
}

// the clock: a day of ten minutes. Q.tod: the second of it; Q.when: "" by itself, "day" or "night" as the player set it
var DAY = { long: 600, dusk: 270, dark: 315, dawn: 555 },
  nightAt = (t) => (t < DAY.dusk ? 0 : t < DAY.dark ? (t - DAY.dusk) / (DAY.dark - DAY.dusk) : t < DAY.dawn ? 1 : 1 - (t - DAY.dawn) / (DAY.long - DAY.dawn));
function stepNight(dt) {
  Q.tod = ((Q.tod ?? 235) + (Q.when ? 0 : dt)) % DAY.long;
  let want = Q.when ? +(Q.when === "night") : nightAt(Q.tod),
    v = NIGHT.nt.value;
  if (NIGHT.now !== undefined && want === v) return;
  v = NIGHT.now === undefined ? want : v + clamp(want - v, -dt * 0.7, dt * 0.7);
  ((NIGHT.now = 1), (NIGHT.nt.value = v));
  let c = v < 0.5 ? new THREE.Color(1, 1, 1).lerp(new THREE.Color(1, 0.74, 0.66), v * 2) : new THREE.Color(1, 0.74, 0.66).lerp(new THREE.Color(0.2, 0.21, 0.36), v * 2 - 1);
  CLOUDS.children.forEach((m) => m.material.color.copy(c));
  for (let b of BEAMS) b.visible = v > 0.35;
}
