THREE.ColorManagement.enabled = !1;
var PI = Math.PI,
  el = (i) => document.querySelector(i),
  canvas = el("#game"),
  gl = new THREE.WebGLRenderer({ canvas: canvas, antialias: !1, powerPreference: "high-performance" });
gl.outputColorSpace = THREE.LinearSRGBColorSpace;
gl.shadowMap.enabled = !0;
gl.shadowMap.type = THREE.BasicShadowMap;
gl.autoClear = !1;
var v3 = (i, e, t) => new THREE.Vector3(i, e, t),
  scene = new THREE.Scene(),
  cam = new THREE.PerspectiveCamera(50, 0.5625, 0.1, 420),
  jw = window.TEX,
  TEXS = {},
  wo = (i) => {
    let e = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
    return e - Math.floor(e);
  },
  Xw = async () => {
    await Promise.all(
      Object.entries(jw).map(async ([i, e]) => {
        let t = new Image();
        ((t.src = e), await t.decode());
        let n = new THREE.Texture(t);
        ((n.magFilter = PANES[i] ? THREE.LinearFilter : THREE.NearestFilter),
          (n.minFilter = /^ring/.test(i) ? THREE.NearestFilter : PANES[i] ? THREE.LinearMipmapLinearFilter : THREE.NearestMipmapLinearFilter),
          (n.anisotropy = 16),
          (n.colorSpace = THREE.NoColorSpace),
          (n.wrapS = n.wrapT = THREE.RepeatWrapping),
          (n.needsUpdate = !0),
          (TEXS[i] = n));
      }),
    );
  },
  CUT = { value: new THREE.Vector4(0, 0, 0, 1) },
  // thin things closer to the lens than this are not drawn; only while walking behind the player
  NEARBY = { value: 0 },
  // far view (`wideCut`): where Lin stands and which way the lens is; half the width, knee height, where the cut
  // begins on the way to the lens, and from what height the roof over him goes
  CUTAT = { value: new THREE.Vector4() },
  CUTBY = { value: new THREE.Vector4() },
  // trees in the way, gone as a whole: x, z, half the crown, top of the trunk (0: none).
  // A column of a hall: x, z, -(half its width + 10 for every quarter it has faded), top. Its foot stays
  TREEGONE = { value: Array.from({ length: 4 }, () => new THREE.Vector4()) },
  va = scene,
  shader = (i = {}) => {
    let e = new THREE.MeshLambertMaterial({ map: i.t ? TEXS[i.t] : null, vertexColors: !i.t, side: i.two ? THREE.DoubleSide : THREE.FrontSide, alphaTest: i.cut ? 0.5 : 0 });
    return (
      (e.defines = { [i.t ? "FLAT" : "VOX"]: "", ...(i.glow ? { GLOW: "" } : {}), ...(i.dith ? { DITH: "" } : {}), ...(i.keep || i.tree ? {} : { CUTS: "" }), ...(i.keep || i.tree || i.who ? {} : { TRUNK: "" }), ...(i.who ? { WHO: "" } : {}), ...(i.lamp ? { LAMP: "" } : {}), ...(i.top ? { TOP: "" } : {}), ...(i.tree ? { TREE: "" } : {}), ...(i.t === "water" ? { SEA: "" } : {}), ...(PANES[i.t] ? { WALL: "" } : {}), ...(EM[i.t] ? { EMAP: "" } : {}), ...(i.t === "view_city" ? { INVIEW: "" } : {}) }),
      (e.night = { id: i.t, lamp: i.lamp }),
      (e.onBeforeCompile = (t) => {
        ((t.uniforms.cut = CUT),
          Object.assign(t.uniforms, { nt: NIGHT.nt, lm: NIGHT.lm, lr: NIGHT.lr }, EM[i.t] && { em: { value: EM[i.t] }, gd: { value: new THREE.Vector3(...(PANES[i.t] || [1, 1]), /^tw_/.test(i.t) ? 0.34 : 0.6) } }),
          Object.assign(t.uniforms, { gt: TREEGONE, nb: NEARBY, ca: CUTAT, cb: CUTBY }),
          (t.vertexShader = t.vertexShader
            .replace(
              "#include <common>",
              `#include <common>
varying float vD;uniform vec4 cut;varying vec3 vW;attribute float thin;varying float vN;`,
            )
            .replace(
              "#include <project_vertex>",
              `#include <project_vertex>
#ifdef TOP
gl_Position.z=gl_Position.z*.02-gl_Position.w*.97;
#endif
vD=dot(cut.xyz,mvPosition.xyz)+cut.w;vN=thin;vW=(modelMatrix*vec4(transformed,1.)).xyz;`,
            )),
          (t.fragmentShader = t.fragmentShader
            .replace(
              "#include <common>",
              `#include <common>
varying float vD;varying float vN;varying vec3 vW;uniform vec4 gt[4];uniform float nb;uniform vec4 ca;uniform vec4 cb;
${NIGHTHEAD}`,
            )
            .replace(
              "#include <clipping_planes_fragment>",
              `#ifdef CUTS
if(vD<0.||vN>.5&&distance(vW,cameraPosition)<nb)discard;
#endif
#if !defined(WHO)&&!defined(TREE)
if(cb.x>0.&&vW.y>cb.y){vec2 q=vW.xz-ca.xy;float t=dot(q,ca.zw);if(t>-12.&&abs(q.x*ca.w-q.y*ca.z)<cb.x&&(t>cb.z||vW.y>cb.w))discard;}
#endif
#ifdef TREE
for(int i=0;i<4;i++)if(gt[i].w>0.&&max(abs(vW.x-gt[i].x),abs(vW.z-gt[i].y))<gt[i].z+.6)discard;
#endif
#ifdef TRUNK
if(vW.y>.07)for(int i=0;i<4;i++)if(vW.y<gt[i].w){float q=-gt[i].z,o=max(abs(vW.x-gt[i].x),abs(vW.z-gt[i].y));if(q<0.?o<.5:vW.y>.26&&o<mod(q,10.)&&fract(dot(floor(gl_FragCoord.xy),vec2(.5,.25)))*4.<floor(q/10.)-.5)discard;}
#endif`,
            )),
          i.t ||
            ((t.vertexShader = t.vertexShader
              .replace(
                "#include <common>",
                `#include <common>
attribute float kind;varying float vK;`,
              )
              .replace(
                "#include <begin_vertex>",
                `#include <begin_vertex>
vK=kind;`,
              )),
            (t.fragmentShader = t.fragmentShader.replace(
              "#include <common>",
              `#include <common>
varying float vK;`,
            ))),
          (t.fragmentShader = t.fragmentShader
            .replace(
              "#include <map_fragment>",
              // walls with windows have finer lines than the dots of the screen, and those jumped from dot to dot while walking.
              // A dot inside a colour keeps it pure, only the dot right on an edge takes its share of both (.7, .6: tested, higher is softer)
              `#ifdef WALL
vec2 ts=vec2(textureSize(map,0)),tp=vMapUv*ts-.5,tx=dFdx(vMapUv),ty=dFdy(vMapUv),tw=clamp((abs(tx)+abs(ty))*ts*.7,.001,1.);
tp=(floor(tp)+.5+clamp((fract(tp)-.5)/tw+.5,0.,1.))/ts;tx*=.6;ty*=.6;
diffuseColor*=textureGrad(map,tp,tx,ty);
#else
#include <map_fragment>
#endif`,
            )
            .replace(
              "#include <color_fragment>",
              `#include <color_fragment>
vec3 own=diffuseColor.rgb;diffuseColor.rgb=vec3(1.);`,
            )
            .replace(
              "#include <opaque_fragment>",
              `float L=reflectedLight.directDiffuse.r;vec3 k=vec3(1.);float id=1.;
#ifdef VOX
id=floor(vK)/8.;float ch=fract(vK)>.2?1.:0.;
#ifdef DITH
L+=(ch-.5)*.34;k=L<.12?vec3(.70,.64,.70):L<.62?vec3(.86,.83,.86):L>.95?vec3(1.13,1.13,1.08):vec3(1.);
#else
L=dot(normalize(vNormal),normalize(vec3(-.42,.50,.76)));k=L<.24?vec3(.76,.69,.74):L>.965?vec3(1.08,1.07,1.05):vec3(1.);
#endif
#else
k=L<.08?vec3(.74,.73,.81):vec3(1.);
#endif
#ifdef GLOW
k=max(k,vec3(.97));
#endif
vec3 col=min(own*k,vec3(1.));${NIGHTBODY}gl_FragColor=vec4(col,id);`,
            )));
      }),
      (e.customProgramCacheKey = () => JSON.stringify(e.defines) + !!i.cut + !!i.tree),
      e
    );
  },
  add = (i, e, t, n, s, a = 0, r = {}) => {
    let o = new THREE.Mesh(i, e);
    return (o.position.set(t, n, s), o.rotation.set(r.rx || 0, a, r.rz || 0, "YXZ"), (o.castShadow = !r.nc), (o.receiveShadow = !r.nr), (r.to || va).add(o), o);
  },
  into = (i, e, t, n, s) => {
    let a = new THREE.Group(),
      r = va;
    return (a.position.set(i, e, t), (a.rotation.y = n), r.add(a), (va = a), s(), (va = r), a);
  },
  plane = (i, e, t, n = {}) => {
    let s = new THREE.PlaneGeometry(e, t),
      a = TEXS[i].image,
      r = s.attributes.uv,
      o = 80 / (n.k || 1);
    if (!n.fit) for (let l = 0; l < r.count; l++) r.setXY(l, (r.getX(l) * e * o) / a.width + (n.u || 0), 1 - ((1 - r.getY(l)) * t * o) / a.height);
    return s;
  },
  box = (i, e, t, n, s) => {
    let a = new THREE.BoxGeometry(e, t, n),
      r = TEXS[i].image,
      o = a.attributes.position,
      l = a.attributes.normal,
      h = a.attributes.uv;
    for (let c = 0; c < o.count; c++) {
      let u = Math.abs(l.getX(c)) > 0.5,
        f = Math.abs(l.getY(c)) > 0.5;
      h.setXY(c, ((u ? o.getZ(c) : o.getX(c)) * 80) / r.width, ((f ? o.getZ(c) : o.getY(c) - t / 2) * 80) / r.height + (f ? 0 : 1));
    }
    return a;
  },
  $w = {},
  flat = (i, e = {}) =>
    ($w[i + !!e.glow] ||= (() => {
      let t = document.createElement("canvas");
      t.width = t.height = 2;
      let n = t.getContext("2d");
      ((n.fillStyle = i), n.fillRect(0, 0, 2, 2));
      let s = new THREE.CanvasTexture(t);
      ((s.colorSpace = THREE.NoColorSpace), (TEXS[i] = s));
      let m = shader({ t: i, glow: e.glow, lamp: e.glow && EMIT.has(i) });
      return ((m.night.c = e.glow ? i : ""), (m.plain = i), (m.bright = !!e.glow), m);
    })()),
  INSIDE = [],
  OUTSIDE = [],
  hr = 2,
  Zw = {},
  mat = (i, e = {}) => (Zw[i + JSON.stringify(e)] ||= shader({ t: i, ...e })),
  LAMPS = [];
function buildAll() {
  nightPictures();
  let i = new THREE.PlaneGeometry(420, 240),
    e = i.attributes.uv;
  for (let w = 0; w < 4; w++) e.setXY(w, e.getX(w) * 210, e.getY(w) * 120);
  add(i, mat("floor", { keep: 1 }), -30, 0, -54, 0, { rx: -PI / 2, nc: 1 });
  let t = vox(
      (w, L, b) => {
        let R = Math.hypot(w, b),
          k = Math.sqrt(Math.max(0, 1 - ((L - 14) / 7.4) ** 2)) * 8.6;
        if ((L >= 5 && L < 8) || (L > 20 && L < 23)) return R < 4.6 ? "#E8B850" : 0;
        if (L < 5) return R < 0.8 ? "#2A1A1E" : 0;
        if (L >= 23) return R < 0.8 && L < 30 ? "#E8B850" : R < 2 && L >= 28 ? "#C8323A" : 0;
        if (R > k) return 0;
        let T = Math.atan2(w, b);
        return Math.abs(Math.sin(T * 5)) < 0.22 ? "#A82028" : L < 13 ? "#FF6A42" : L < 17 ? "#E8483A" : "#C83030";
      },
      [-9, 9],
      [0, 33],
      [-9, 9],
      6,
      { base: 0 },
    ),
    n = shader({ glow: 1, lamp: 1 }),
    s = (w, L, b) => {
      let R = new THREE.Group();
      (R.position.set(w, L, b), add(t, n, 0, 0, 0, 0, { to: R, nc: 1 }), va.add(R), LAMPS.push(R));
    },
    a = (w, L, b, R, k, T = "tile", z = 0.55, U = 0.5) => {
      let j = new THREE.Group();
      (j.position.set(w, L, b), (j.rotation.y = k));
      for (let B of [1, -1]) {
        let P = add(box(T, R, 0.05, z), mat(T), 0, ((Math.sin(U) * z) / 2) * 1, (B * Math.cos(U) * z) / 2, 0, { to: j, rx: B * U });
        P.position.y = (Math.sin(U) * z) / 2;
        let D = add(new THREE.PlaneGeometry(1, 1), mat(T), 0, 0, 0, 0, { to: j });
        D.visible = !1;
      }
      (add(new THREE.BoxGeometry(R + 0.04, 0.09, 0.12), flat(T === "gold" ? "#E0AE3A" : "#4A4E54"), 0, Math.sin(U) * z + 0.02, 0, 0, { to: j }),
        add(new THREE.BoxGeometry(R, 0.06, z * 1.5), flat("#33363C"), 0, -0.02, 0, 0, { to: j }));
      for (let B of [-1, 1]) add(new THREE.BoxGeometry(0.1, 0.16, 0.16), flat(T === "gold" ? "#F6D266" : "#5A5E66"), (B * R) / 2, Math.sin(U) * z + 0.06, 0, 0, { to: j });
      va.add(j);
    },
    r = (w, L, b, R, k) => {
      let T = L - b;
      (add(plane("brick", T, R), mat("brick"), w, R / 2, (L + b) / 2, (k * PI) / 2),
        add(plane("brick", T, R), mat("brick"), w - k * 0.34, R / 2, (L + b) / 2, (-k * PI) / 2),
        a(w - k * 0.17, R, (L + b) / 2, T, PI / 2, "tile", 0.48));
    },
    o = (w, L, b, R) => {
      let k = new THREE.Group();
      (k.position.set(w + b * 0.1, 0, L),
        (k.rotation.y = (b * PI) / 2),
        add(plane(R, 1.7, 2.5), mat(R), 0, 1.25, 0.001, 0, { to: k }),
        add(new THREE.BoxGeometry(1.7, 2.5, 0.3), flat("#4A4E56"), 0, 1.25, -0.155, 0, { to: k }),
        add(new THREE.BoxGeometry(1.9, 0.1, 0.5), flat("#8E8C88"), 0, 0.05, 0.1, 0, { to: k }),
        scene.add(k),
        a(w - b * 0.05, 2.55, L, 2.2, PI / 2, "tile", 0.6, 0.55));
      for (let T of [-1, 1]) s(w + b * 0.32, 2.42, L + T * 1.12);
    };
  (r(-2, 14, -19, 2.7, 1), o(-2, 5.4, 1, "gate2"), o(2.1, 7.6, -1, "gate"), o(-2, -1.9, 1, "gate"), o(-2, -9.4, 1, "gate2"), r(2.1, 14, 0.5, 2.7, -1), r(2.1, -3.95, -19, 2.7, -1));
  let l = { add: add, plane: plane, box: box, mat: mat, flat: flat, M: shader, vox: vox, tx: TEXS, eave: a, lamp: s, into: into, root: () => va };
  (fm(l), o(2.1, -7.2, -1, "gate2"), o(2.1, -13.5, -1, "gate"));
  let h = -1.725,
    c = { glow: 1 };
  (add(plane("woodfloor", 2.6, 4.3), mat("woodfloor", { ...c, keep: 1 }), 3.4, 0.012, h, 0, { rx: -PI / 2, nc: 1 }),
    add(plane("shopwall", 4.25, 2.75, { fit: 1 }), mat("shopwall", c), 4.65, 1.375, h, -PI / 2, { nc: 1 }));
  for (let [w, L] of [
    [-3.85, 0],
    [0.4, PI],
  ])
    add(plane("shopside", 2.6, 2.75), mat("shopside", c), 3.35, 1.375, w, L, { nc: 1 });
  add(plane("ceil", 2.6, 4.3), mat("ceil", c), 3.35, 2.75, h, 0, { rx: PI / 2, nc: 1 });
  {
    let w = TEXS.board.image,
      L = 1.32 / 80,
      b = w.width * L,
      R = w.height * L;
    (add(plane("board", b, R, { fit: 1 }), mat("board", c), 4.6, 1.9, -1, -PI / 2, { nc: 1 }), add(new THREE.BoxGeometry(0.04, R, b), flat("#2A1414"), 4.625, 1.9, -1));
  }
  (add(new THREE.BoxGeometry(2.7, 0.1, 4.4), flat("#4A4E54"), 3.45, 2.85, h), add(new THREE.BoxGeometry(0.1, 2.8, 4.4), flat("#7A7C80"), 4.75, 1.4, h));
  for (let w of [0.52, -3.97]) add(new THREE.BoxGeometry(2.7, 2.8, 0.1), flat("#8A8C90"), 3.45, 1.4, w);
  for (let w of [0.4, -3.85]) add(box("wood", 0.2, 2.75, 0.2), mat("wood"), 2.1, 1.375, w);
  (add(new THREE.BoxGeometry(0.16, 0.3, 4.3), flat("#5E3028"), 2.12, 2.62, h),
    add(plane("sign", 4.35, 0.575, { fit: 1 }), mat("sign", c), 1.93, 2.98, h, -PI / 2, { rx: 0 }),
    add(new THREE.BoxGeometry(0.12, 0.575, 4.35), flat("#3A1412"), 1.995, 2.98, h),
    a(2.15, 3.28, h, 4.9, PI / 2, "tile", 0.75, 0.5));
  for (let w of [-3.6, -1.725, 0.15]) s(1.8, 2.72, w);
  (s(4.2, 2.66, -3.1), s(3.4, 2.66, 0.05));
  let u = 3.3,
    f = -1.95;
  (add(plane("counter", u, 0.85), mat("counter", c), 2.62, 0.425, f, -PI / 2), add(new THREE.BoxGeometry(0.5, 0.84, u - 0.01), flat("#5A2A26", c), 2.88, 0.42, f));
  {
    let w = new THREE.PlaneGeometry(u + 0.06, 0.6),
      L = w.attributes.uv;
    (add(w, mat("top", c), 2.85, 0.895, f, -PI / 2, { rx: -PI / 2 }), add(new THREE.BoxGeometry(0.6, 0.05, u + 0.06), flat("#E8B888", c), 2.85, 0.869, f));
  }
  let g = (w, L, b, R = 0.16) => {
    let k = TEXS[w].image,
      T = k.width / 80,
      z = k.height / 80;
    (b && add(new THREE.BoxGeometry(R, z - 0.004, T - 0.004), flat(b, c), 2.75 + R / 2, 0.895 + z / 2, L),
      add(plane(w, T, z, { fit: 1 }), mat(w, { glow: 1, cut: 1, two: 1 }), 2.748, 0.895 + z / 2, L, -PI / 2));
  };
  (g("barrel", -3.3, "#9AA2AA", 0.18),
    g("barrel2", -3.08, "#9AA2AA", 0.18),
    g("jar", -2.82, "#D8D0C4", 0.15),
    g("cups", -2.45),
    g("qr", -0.78, "#D8D0C4", 0.03),
    g("plant", -0.48));
  {
    let w = new THREE.Group();
    (w.position.set(1.72, 2.05, 0.62),
      add(plane("flag", 0.5, 1.12, { fit: 1 }), mat("flag", c), 0, 0, 0.021, 0, { to: w }),
      add(plane("flag", 0.5, 1.12, { fit: 1 }), mat("flag", c), 0, 0, -0.021, PI, { to: w }),
      add(new THREE.BoxGeometry(0.5, 1.12, 0.04), flat("#3A1412"), 0, 0, 0, 0, { to: w }),
      add(new THREE.BoxGeometry(0.6, 0.05, 0.05), flat("#3A1412"), 0.06, 0.6, 0, 0, { to: w }),
      scene.add(w));
  }
  let _ = [
      [0, 14, 0, 11],
      [-10, 18, 3, 9],
      [10, 17, -3, 9.5],
      [-5, 24, 6, 8],
      [6, 25, 5, 8.5],
      [0, 22, -8, 9],
      [-13, 25, -4, 7],
      [14, 25, 2, 7],
      [3, 7, 2, 7],
    ],
    m = vox(
      (w, L, b) => {
        for (let [R, k, T, z] of _)
          if ((w - R) ** 2 + ((L - k) * 1.15) ** 2 + (b - T) ** 2 < (z + 1.2 * (wo(w * 3 + L * 7 + b * 11) - 0.5)) ** 2)
            return wo(w + L * 5 + b * 9) > 0.92 ? "#FCE08A" : wo(w * 2 + L * 3 + b * 5) < 0.05 ? "#B8862A" : "#E8B84A";
        return Math.hypot(w, b) < 1.6 && L > 22 ? "#5A4030" : 0;
      },
      [-22, 22],
      [-2, 76],
      [-18, 18],
      6,
      { s: 4, base: 76, r: 3 },
    ),
    d = shader({ dith: 1, tree: 1 }),
    p = vox(
      (w, L, b) => {
        let R = (T) => Math.hypot(w - T, L - 30);
        for (let T of [-32, 32]) {
          let z = R(T);
          if (z < 25 && z > 22.4 && Math.abs(b) < 1.5) return "#2A2A30";
          if (z < 22.4 && Math.abs(b) < 0.5 && Math.abs(Math.sin(Math.atan2(L - 30, w - T) * 6)) < 0.1) return "#9A9EA6";
          if (z < 3 && Math.abs(b) < 2) return "#5A5E66";
        }
        let k = (T, z, U, j, B) => {
          let P = U - T,
            D = j - z,
            W = Math.max(0, Math.min(1, ((w - T) * P + (L - z) * D) / (P * P + D * D)));
          return Math.hypot(w - T - P * W, L - z - D * W) < B && Math.abs(b) < 1.5;
        };
        return k(-32, 30, -10, 2, 1.7) || k(-10, 2, 22, 2, 1.7) || k(-4, 30, 22, 2, 1.7) || k(-32, 30, -4, 30, 1.7) || k(-4, 30, -13, -4, 1.7) || k(32, 30, 20, -10, 1.7)
          ? "#C8323A"
          : L > -8 && L < -4 && w > -21 && w < -6 && Math.abs(b) < 4
            ? "#4A3024"
            : L > -14 && L < -10 && w > 15 && w < 23 && Math.abs(b) < 16
              ? Math.abs(b) > 10
                ? "#4A3024"
                : "#9A9EA6"
              : w > 24 && w < 42 && L > -12 && L < 2 && Math.abs(b) < 8 && (w < 26 || w > 40 || Math.abs(b) > 6 || L > 0)
                ? (w + L + b) & 3
                  ? "#C8A070"
                  : "#8A6238"
                : 0;
      },
      [-60, 60],
      [-16, 56],
      [-17, 17],
      6,
      { base: 55 },
    );
  add(p, shader({}), -1.72, 0, -4.7, PI / 2 + 0.04, { rz: 0 });
  for (let w = 0; w < 150; w++) {
    let L = -1.9 + wo(w) ** 1.6 * 3.6,
      b = 3 - wo(w * 3 + 1) * 17;
    add((leafGeo ||= new THREE.PlaneGeometry(0.035, 0.035)), flat(w % 3 ? "#E8B84A" : "#C8962E"), L, 0.006 + w * 1e-5, b, 0, { rx: -PI / 2, nc: 1 });
  }
  let x = -30,
    C = (w, L, b, R, k, T, z) => add(box(z, w, L, b), mat(z), R, k, T);
  (C(60, 4.4, 1, 0, 2.2, x, "redwall"),
    add(new THREE.BoxGeometry(60, 0.22, 1.3), flat("#D9A233"), 0, 4.5, x),
    C(13, 5.2, 4, 0, 2.6, x + 0.4, "redwall"),
    add(new THREE.BoxGeometry(2.4, 3.2, 0.1), flat("#3A1412"), 0, 1.6, x + 2.46));
  for (let w of [-1, 1]) add(new THREE.BoxGeometry(1.5, 2.6, 0.1), flat("#3A1412"), w * 3.4, 1.3, x + 2.46);
  add(new THREE.BoxGeometry(13.4, 0.3, 4.4), flat("#ECEAE4"), 0, 5.3, x + 0.4);
  let E = (w, L, b, R, k) => {
      let T = v3(-w / 2, 0, L / 2),
        z = v3(w / 2, 0, L / 2),
        U = v3(w / 2, 0, -L / 2),
        j = v3(-w / 2, 0, -L / 2),
        B = v3(-w / 2 + k, b, 0),
        P = v3(w / 2 - k, b, 0),
        D = new THREE.BufferGeometry(),
        W = [T, z, P, T, P, B, z, U, P, U, j, B, U, B, P, j, T, B];
      (D.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(
          W.flatMap((ee) => [ee.x, ee.y, ee.z]),
          3,
        ),
      ),
        D.setAttribute(
          "uv",
          new THREE.Float32BufferAttribute(
            W.flatMap((ee, oe) => [((oe > 5 && oe < 9) || oe > 14 ? ee.z : ee.x) / 1.5, ee.y / 1.5]),
            2,
          ),
        ),
        D.computeVertexNormals(),
        add(D, mat("gold"), 0, R, x + 0.4),
        add(new THREE.BoxGeometry(w, 0.14, L), flat("#B8862A"), 0, R - 0.06, x + 0.4),
        add(new THREE.BoxGeometry(w - 2 * k + 0.5, 0.3, 0.3), flat("#F6D266"), 0, R + b, x + 0.4));
    },
    I = new THREE.BoxGeometry(11, 1.9, 3.2),
    v = I.attributes.uv;
  for (let w = 0; w < v.count; w++) v.setX(w, v.getX(w) * 5);
  (add(I, mat("palace"), 0, 6.3, x + 0.4), E(14, 6, 1.5, 7.2, 1.7));
  let y = I.clone();
  (y.scale(0.82, 0.7, 0.8), add(y, mat("palace"), 0, 9, x + 0.4), E(11.6, 5, 2, 9.7, 2.4), solid(-30, 30, -30.6, -29.4, 0, 4.6), solid(-6.6, 6.6, -31.7, -27.5, 0, 12));
  for (let w of [-2, 2.1])
    for (let [L, b] of w < 0
      ? [[-19, 14]]
      : [
          [-19, -3.95],
          [0.5, 14],
        ])
      solid(w < 0 ? -2.4 : 2.1, w < 0 ? -2 : 2.5, L, b, 0, 3);
  (solid(2.3, 4.8, 0.45, 0.6, 0, 3.4),
    solid(2.3, 4.8, -4.1, -3.9, 0, 3.4),
    solid(4.6, 4.9, -4, 0.6, 0, 3.4),
    solid(1.9, 4.8, -4.2, 0.8, 2.7, 3.5),
    block(-2, -1.2, -5.65, -3.75),
    (l.tree = m),
    (l.treeMat = d),
    (BUILT.bike = l.bike = p),
    (l.leaf = leafGeo),
    buildTown(l),
    buildHomes({ ...l, B: 0 }),
    buildTemple(l),
    buildRooms(l),
    (BELL = l.bell),
    buildPhones(l),
    moveTown(),
    newStreets(l),
    nearIndex(),
    joinPlaces(),
    streetLamps(l),
    nearIndex(),
    lightMap(),
    mergeAll());
  for (let [w, L, b, R, k] of [
    ["cloud", -16, 27, -80, 0.2],
    ["cloud2", 12, 34, -80, 0.2],
    ["cloud", 24, 22, -70, 0.17],
    ["cloud2", -34, 20, -60, 0.18],
    ["cloud", -50, 26, 10, 0.2],
    ["cloud", 50, 28, 0, 0.2],
    ["cloud2", 0, 30, 70, 0.2],
    ["cloud", -30, 24, 60, 0.2],
  ]) {
    let T = TEXS[w].image,
      z = new THREE.Mesh(new THREE.PlaneGeometry(T.width * k, T.height * k), new THREE.MeshBasicMaterial({ map: TEXS[w], alphaTest: 0.5 }));
    (z.position.set(L, b, R), z.lookAt(0, 6, 0), CLOUDS.add(z));
  }
  scene.add(CLOUDS);
}
var CLOUDS = new THREE.Group(),
  leafGeo,
  BELL,
  // every plain colour of the town is one pixel of one small picture, so that things of different colours can be drawn together
  oneColour = () => {
    let c = document.createElement("canvas"),
      g = c.getContext("2d"),
      at = {},
      n = 0;
    c.width = c.height = 64;
    let t = new THREE.CanvasTexture(c);
    ((t.colorSpace = THREE.NoColorSpace), (t.magFilter = t.minFilter = THREE.NearestFilter), (t.generateMipmaps = !1), (TEXS.plain = t));
    // the same picture with only the colours that shine at night, for the things drawn with glow
    let c2 = document.createElement("canvas"),
      g2 = c2.getContext("2d");
    c2.width = c2.height = 64;
    ((g2.fillStyle = "#000"), g2.fillRect(0, 0, 64, 64));
    let night = () => (EM.plain = Object.assign(new THREE.CanvasTexture(c2), { colorSpace: THREE.NoColorSpace, magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter, generateMipmaps: !1 }));
    return {
      mats: [shader({ t: "plain" }), (night(), shader({ t: "plain", glow: 1 }))],
      uv: (col) => {
        let k = (at[col] ??= n++);
        ((g.fillStyle = col), g.fillRect(k % 64, k >> 6, 1, 1), EMIT.has(col) && ((g2.fillStyle = col), g2.fillRect(k % 64, k >> 6, 1, 1)));
        return [((k % 64) + 0.5) / 64, 1 - ((k >> 6) + 0.5) / 64];
      },
    };
  },
  // Two surfaces on exactly the same spot flicker (a house's grey foot under its door, for one). So every picture that
  // stands upright comes a few millimetres out of its wall, and every plain box grows by a hair, the darker the more: trim
  // is darker than the wall it lies on and wins.
  apart = () => {
    scene.updateMatrixWorld(!0);
    let n = v3(0, 0, 0);
    scene.traverse((m) => {
      let g = m.geometry,
        c = m.material?.plain;
      if (m.isMesh && g.type === "PlaneGeometry" && m.material.map) {
        n.set(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion()));
        Math.abs(n.y) < 0.5 && m.position.add(v3(0, 0, 0.006).applyQuaternion(m.quaternion));
      } else if (m.isMesh && g.type === "BoxGeometry" && c) {
        let k = new THREE.Color(c).getHSL({}, THREE.SRGBColorSpace).l,
          d = 0.014 * (1 - k),
          { width: w, height: h, depth: z } = g.parameters;
        m.scale.multiply(v3(1 + d / w, 1 + d / h, 1 + d / z));
      }
    });
  },
  mergeAll = () => {
    let one = oneColour();
    apart();
    scene.updateMatrixWorld(!0);
    let i = new Map(),
      all = [],
      e = [],
      t = new Set([BELL]);
    (scene.traverse((n) => {
      n.free && t.add(n);
    }),
      LAMPS.forEach((n) => n.traverse((s) => t.add(s))),
      scene.traverse((n) => {
        if (!n.isMesh || t.has(n)) return;
        if (!n.visible) return e.push(n);
        all.push(n);
        if (n.geometry.attributes.position.count > 9e3) return;
        let a = n.matrixWorld.elements,
          r = [n.material.plain ? "plain" + n.material.bright : n.material.uuid, n.castShadow, n.receiveShadow, Math.floor(a[12] / 18), Math.floor(a[14] / 18)].join();
        ((i.get(r) || i.set(r, []).get(r)).push(n), e.push(n));
      }));
    AIRMAP.fill(all);
    for (let n of i.values()) {
      let s = n[0].geometry.attributes.uv ? ["position", "normal", "uv"] : ["position", "normal", "color", "kind"],
        a = n.reduce((g, _) => g + _.geometry.attributes.position.count, 0),
        r = Object.fromEntries(s.map((g) => [g, new Float32Array(a * n[0].geometry.attributes[g].itemSize)])),
        thin = new Float32Array(a),
        o = [],
        l = 0,
        h = v3(0, 0, 0),
        c = new THREE.Matrix3();
      for (let g of n) {
        let _ = g.geometry,
          m = _.attributes.position.count,
          spot = g.material.plain && one.uv(g.material.plain),
          // whole pictures further along: looks the same by day, and gives every wall its own lit windows
          move = PANES[g.material.night?.id] ? Math.floor(wo(g.matrixWorld.elements[12] * 1.7 + g.matrixWorld.elements[13] * 3.1 + g.matrixWorld.elements[14] * 2.3) * 40) : 0;
        c.getNormalMatrix(g.matrixWorld);
        for (let d of s) {
          let p = _.attributes[d],
            x = p.itemSize;
          for (let C = 0; C < m; C++)
            if (d === "position" || d === "normal")
              (h.fromBufferAttribute(p, C), d === "normal" ? h.applyMatrix3(c).normalize() : h.applyMatrix4(g.matrixWorld), h.toArray(r[d], (l + C) * 3));
            else if (d === "uv" && g.material.plain) ((r.uv[(l + C) * 2] = spot[0]), (r.uv[(l + C) * 2 + 1] = spot[1]));
            else for (let E = 0; E < x; E++) r[d][(l + C) * x + E] = p.getComponent(C, E) + (d === "uv" && !E ? move : 0);
        }
        g.thin && thin.fill(1, l, l + m);
        if (_.index) for (let d = 0; d < _.index.count; d++) o.push(l + _.index.getX(d));
        else for (let d = 0; d < m; d++) o.push(l + d);
        l += m;
      }
      let u = new THREE.BufferGeometry();
      for (let g of s) u.setAttribute(g, new THREE.BufferAttribute(r[g], r[g].length / a));
      u.setAttribute("thin", new THREE.BufferAttribute(thin, 1));
      u.setIndex(o);
      let f = new THREE.Mesh(u, n[0].material.plain ? one.mats[+n[0].material.bright] : n[0].material);
      ((f.castShadow = n[0].castShadow), (f.receiveShadow = n[0].receiveShadow), scene.add(f), u.computeBoundingBox(), (inRooms(u.boundingBox.min.x, u.boundingBox.min.z) ? INSIDE : OUTSIDE).push(f));
    }
    TEXS.plain.needsUpdate = EM.plain.needsUpdate = !0;
    let gone = new Set(e);
    HIDE.build([...OUTSIDE, ...all.filter((n) => !gone.has(n))]);
    e.forEach((n) => n.removeFromParent());
  },
  ng = { value: 0 },
  zd = new THREE.Mesh(
    new THREE.SphereGeometry(150, 24, 16),
    new THREE.ShaderMaterial({
      uniforms: { inn: ng, nt: NIGHT.nt },
      side: THREE.BackSide,
      depthWrite: !1,
      vertexShader: "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `uniform float inn,nt;float hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.55);}varying vec3 d;float b4(vec2 p){vec2 q=mod(floor(p),4.);float x=q.x,y=q.y;vec2 a=mod(q,2.),b=floor(q/2.);float m1=a.x<.5?(a.y<.5?0.:3.):(a.y<.5?2.:1.);float m2=b.x<.5?(b.y<.5?0.:3.):(b.y<.5?2.:1.);return (m1*4.+m2+.5)/16.;}
void main(){float y=normalize(d).y,v=clamp(1.-(y+.02)/.75,0.,.999)*4.,i=floor(v);if(v-i>b4(gl_FragCoord.xy))i+=1.;vec3 c=i<.5?vec3(90,166,230):i<1.5?vec3(126,186,236):i<2.5?vec3(162,206,242):i<3.5?vec3(198,224,246):vec3(226,238,248);
if(nt>0.){vec3 e=i<.5?vec3(62,84,150):i<1.5?vec3(120,112,170):i<2.5?vec3(196,130,150):i<3.5?vec3(240,160,112):vec3(255,200,136);
vec3 n=i<.5?vec3(13,16,42):i<1.5?vec3(20,24,60):i<2.5?vec3(32,34,80):i<3.5?vec3(52,46,98):vec3(88,64,110);
vec3 q=normalize(d);vec2 g=vec2(atan(q.x,q.z)*46.,asin(q.y)*46.),f=fract(g)-.5;float h=hs(floor(g));
if(y>.06&&h>.955&&max(abs(f.x*cos(asin(q.y))),abs(f.y))<.07+.07*fract(h*91.))n=h>.985?vec3(255,236,190):vec3(178,190,232);
vec3 mo=normalize(vec3(-.42,.5,.62));float a=dot(q,mo);if(a>.9972){vec3 s=q-mo;n=(length(s-vec3(.02,.015,.0))<.016||length(s-vec3(-.03,-.01,-.02))<.013)?vec3(222,206,160):vec3(255,244,208);}else if(a>.9945)n+=vec3(20,20,30);
c=nt<.5?mix(c,e,nt*2.):mix(e,n,nt*2.-1.);}
if(inn>.5)c=vec3(42,26,30);gl_FragColor=vec4(c/255.,1.);}`,
    }),
  );
zd.free = 1; // stays apart from the merged town: it follows the camera
scene.add(zd);
var FOLK = {},
  voxMat = shader({ who: 1 }),
  STATUEMAT = shader(), // statues are no people: the far view takes them out of the way too
  CARMAT = shader({ who: 1, keep: 1 }), // never cut open in front of the lens
  dE = shader({ glow: 0 }),
  person = (i, e, t, n, s = 0, a) => {
    let r = makeParts(i),
      o = new THREE.Group(),
      l = {};
    for (let h in r) l[h] = add(r[h], voxMat, 0, 0, 0, 0, { to: o, nr: a });
    return ((l.shut.visible = !1), o.position.set(e, s, t), (o.rotation.y = n), (o.P = l), (o.ph = Object.keys(FOLK).length * 0.7), scene.add(o), (FOLK[i] = o), o);
  },
  SCREEN = new THREE.WebGLRenderTarget(16, 16, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }),
  SCREEN2 = new THREE.WebGLRenderTarget(16, 16, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
SCREEN.depthTexture = new THREE.DepthTexture(16, 16, THREE.FloatType);
var Vs = {
    t: { value: SCREEN.texture },
    z: { value: SCREEN.depthTexture },
    s: { value: new THREE.Vector2() },
    p: { value: SCREEN2.texture },
    k: { value: 1 },
    f: { value: new THREE.Vector2(1, 1) },
  },
  Qw = "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}",
  wd = new THREE.Scene(),
  jm = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
  Ql = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
Ql.frustumCulled = !1;
wd.add(Ql);
var eb = new THREE.ShaderMaterial({
    depthTest: !1,
    depthWrite: !1,
    uniforms: Vs,
    vertexShader: Qw,
    fragmentShader:
      "varying vec2 u;uniform sampler2D t,z;uniform vec2 s;float Z(vec2 q){float d=texture2D(z,q).r*2.-1.;return 40./(200.1-d*199.9);}void main(){vec4 c=texture2D(t,u);float d=Z(u),o=0.;if(c.a<.95&&d<14.)for(int i=0;i<4;i++){vec2 k=(i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1))/s;vec4 n=texture2D(t,u+k);if(abs(n.a-c.a)>.05&&Z(u+k)>d+.012)o=1.;}vec3 k=c.rgb;if(o>.5){float g=dot(k,vec3(.3,.59,.11));k=mix(vec3(g),k,1.25)*(g>.75?vec3(.60,.52,.48):vec3(.50,.40,.46));}gl_FragColor=vec4(max(k,0.),1.);}",
  }),
  tb = new THREE.ShaderMaterial({
    depthTest: !1,
    depthWrite: !1,
    uniforms: Vs,
    vertexShader: "varying vec2 u;uniform vec2 f;void main(){u=uv*f;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: "varying vec2 u;uniform sampler2D p;void main(){gl_FragColor=vec4(texture2D(p,u).rgb,1.);}",
  }),
  EYE = { el: 0.37, zoom: 1.5 },
  bo = 2.4,
  Xm = 4.7,
  S = {
    v: 0,
    ph: 0,
    run: 0,
    m: 0,
    x: 0.1,
    z: 13.2,
    r: PI,
    yaw: 0.02,
    ...EYE,
    dist: 0,
    go: 0,
    mode: "third",
    cup: 0,
    done: 0,
    near: 0,
    d: 3.4,
    speak: null,
    give: 0,
    n: 0,
    sh: "",
    ready: 1,
    last: "third",
    told: 0,
  },
  keys = {},
  stick = { id: null, push: 0 },
  ig = 1.16,
  clamp = (i, e, t) => Math.max(e, Math.min(t, i)),
  FRAMES,
  cupArm,
  MOUTHS,
  clerkArm,
  HANDS;
var others = () => STILL.concat(walkers),
  clear = (i, e) =>
    S.up ? ktClear(i, e) :
    (jaHere(i, e) ? jaStep(i, e, jaY()) !== null : walkable(i, e)) &&
    carFree(i, e, S.x, S.z) &&
    others().every((t) => {
      let n = Math.hypot(i - t.x, e - t.z);
      return (S.ky && Math.abs(hill(t.x, t.z) - S.ky) > 1) || n > (S.mode === "first" ? 0.8 : 0.42) || n > Math.hypot(S.x - t.x, S.z - t.z);
    }),
  STILL = [];
