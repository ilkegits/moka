var _t = Math.PI,
  { sin: ca, cos: tr, hypot: Wp, abs: Us, floor: da } = Math,
  Ue = (i, e, t) => new THREE.BoxGeometry(i, e, t),
  mn = (i, e, t, n = 10) => new THREE.CylinderGeometry(i, e, t, n),
  BOATS = [],
  WATER = null;
function shanghai(i, { on: e, ground: t, house: n, face: s, roof: a, solid: r, block: o, post: l, open: h, TREES: c }) {
  let { add: u, plane: f, box: g, mat: _, flat: m, M: d, vox: p, tx: x, lamp: C, into: E, bike: I } = i,
    v = { glow: 1 },
    y = d(),
    w = { k: 2 },
    L = (H, Y, ne) => {
      let ie = ca(H * 12.99 + Y * 78.23 + ne * 37.7) * 43758.5;
      return ie - da(ie);
    };
  (h(-22.4, -16.5, 20, 56), h(16.5, 22.4, 20, 56), h(-62.2, 62.2, 32.45, 39.55), h(-66, 66, 52.4, 65.6), t("cobble", -23, -16, 21, 52, 0.012), t("cobble", 16, 23, 21, 52, 0.012));
  for (let H of [-1, 1])
    for (let [Y, ne, ie, xe] of [
      [25.3, 31.7, 3.1, "wvdw"],
      [40.8, 46.2, 3.2, "wdv"],
      [46.6, 52, 3, "vew"],
    ])
      (H < 0 ? n(-29.5, -23, Y, ne, ie) : n(23, 29.5, Y, ne, ie), s((-H * _t) / 2, H * 23, Y + 0.3, ne - 0.3, xe));
  (s(-_t / 2, -15.9, 22.3, 27.2, "wew"), s(_t / 2, 15.9, 22.3, 27.2, "vdv"));
  let b = (H, Y, ne, ie, xe, ge) => {
    let je = Y - H,
      dt = (H + Y) / 2,
      sn = ie ? -1 : 1,
      Et = ge.gh + ge.up.reduce((ot, ct) => ot + ct[1], 0),
      Rt = ne - (sn * xe) / 2,
      Ln = ge.hollow ? ge.gh : 0;
    (u(Ue(je, Et - Ln, xe), m(ge.wall), dt, (Et + Ln) / 2, Rt), r(H, Y, Rt - xe / 2, Rt + xe / 2, 0, Et + 0.3));
    let Pn = (ot, ct, _e, jt, We, Ke = 2) => e(dt, ne, ie, () => u(f(ot, ct, _e, { k: Ke }), _(ot), jt, We + _e / 2, 0.03)),
      X = -je / 2;
    for (let [ot, ct] of ge.g) (ot && Pn(ot, ct, ge.gh, X + ct / 2, 0), (X += ct));
    let Mn = ge.gh;
    for (let [ot, ct, _e = 2] of ge.up) {
      Pn(ot, da(je / _e) * _e, ct, 0, Mn, _e);
      for (let jt of ge.sides || []) e(jt < 0 ? H : Y, Rt, (jt * _t) / 2, () => u(f(ot, xe, ct, w), _(ot), 0, Mn + ct / 2, 0.03));
      Mn += ct;
    }
    for (let ot of ge.sides || []) e(ot < 0 ? H : Y, Rt, (ot * _t) / 2, () => u(f(ge.side || ge.up[0][0], xe, ge.gh, w), _(ge.side || ge.up[0][0]), 0, ge.gh / 2, 0.03));
    return (
      u(Ue(je + 0.3, 0.24, xe + 0.3), m(ge.edge), dt, Et + 0.02, Rt),
      u(Ue(je + 0.16, 0.12, 0.3), m(ge.edge), dt, ge.gh, ne + sn * 0.06),
      ge.roof && a(dt, Rt, je + 0.5, xe + 0.5, Et + 0.18, ge.roof, Math.min(1.6, xe / 2.6), ge.tile || "rtile"),
      Et
    );
  };
  (t("pave", -16, 16, 32, 33.9, 0.02), t("pave", -16, 16, 38.1, 40, 0.02), t("asphalt", -16, 16, 33.9, 38.1, 0.014));
  for (let H of [33.95, 38.05]) u(Ue(32, 0.07, 0.14), m("#C8C2B6"), 0, 0.035, H);
  for (let H = -15; H < 16; H += 2.4) u(Ue(1.1, 0.004, 0.09), m("#E8E4D8"), H, 0.018, 36, 0, { nc: 1 });
  let R = { wall: "#DCCDA6", edge: "#F4EBD2", side: "up_cream" },
    k = { wall: "#B45C36", edge: "#EFE4CC", side: "up_brick" },
    T = ["up_cream", 3],
    z = ["up_brick", 3];
  (b(-16, -11.25, 32, 0, 3.9, {
    ...k,
    gh: 3,
    g: [
      ["", 0.375],
      ["sh_books", 4],
    ],
    up: [z, z],
    sides: [-1],
    roof: 1.3,
  }),
    b(-6.75, 1.25, 32, 0, 3.9, {
      ...k,
      gh: 3,
      g: [
        ["sh_dress", 4],
        ["sh_flower", 4],
      ],
      up: [z, z],
      sides: [1],
      roof: 1.3,
    }),
    b(8.8, 16, 32, 0, 3.9, {
      ...R,
      gh: 3,
      g: [
        ["", 0.6],
        ["sh_perfume", 4],
        ["sh_door", 2],
      ],
      up: [T, T],
      sides: [-1, 1],
      roof: 1.2,
    }),
    b(2.4, 7.8, 29.6, 0, 1.6, {
      ...R,
      gh: 3,
      g: [
        ["sh_door", 2],
        ["up_cream", 3.4],
      ],
      up: [T],
      sides: [-1, 1],
      roof: 1.7,
    }));
  {
    (u(Ue(3, 1, 0.24), m("#D6C8A2"), 2.85, 0.5, 31.9), u(Ue(3, 1, 0.24), m("#D6C8A2"), 7.2, 0.5, 31.9));
    for (let ne of [1.4, 4.3, 5.75, 8.65]) (u(Ue(0.42, 2.1, 0.42), m("#CDBE96"), ne, 1.05, 31.9), u(Ue(0.54, 0.12, 0.54), m("#F4EBD2"), ne, 2.14, 31.9));
    let Y = _("fence", { cut: 1, two: 1 });
    (u(f("fence", 2.5, 1, w), Y, 2.85, 1.48, 31.9),
      u(f("fence", 2.5, 1, w), Y, 7.2, 1.48, 31.9),
      u(f("fence", 1.1, 2, { fit: 1 }), Y, 5.02, 1, 31.9),
      r(1.2, 8.8, 31.75, 32.05, 0, 2),
      u(Ue(7.4, 0.03, 2.2), m("#6E9A4A"), 5, 0.02, 30.75));
    for (let [ne, ie] of [
      [2, 0.5],
      [3.2, 0.4],
      [6.9, 0.55],
      [8, 0.45],
    ])
      u(new THREE.IcosahedronGeometry(ie, 1), m("#4E7A44"), ne, ie * 0.8, 31.2);
  }
  {
    (u(f("woodfloor", 4.3, 2.65), _("woodfloor", { ...v, keep: 1 }), -9, 0.025, (29.35 + 32) / 2, 0, { rx: -_t / 2, nc: 1 }),
      u(f("shopside", 4.3, 2.75), _("shopside", v), -9, 1.375, 29.35 + 0.01, 0, { nc: 1 }));
    for (let ie of [-1, 1])
      (u(f("shopside", 2.65, 2.75), _("shopside", v), -9 + ie * 2.14, 1.375, (29.35 + 32) / 2, (-ie * _t) / 2, { nc: 1 }),
        u(Ue(0.12, 3, 2.65), m("#24382F"), -9 + ie * 2.2, 1.5, (29.35 + 32) / 2),
        u(Ue(0.2, 2.8, 0.2), m("#2E4A3E"), -9 + ie * 2.12, 1.4, 32 - 0.05));
    u(f("ceil", 4.3, 2.65), _("ceil", v), -9, 2.75, (29.35 + 32) / 2, 0, { rx: _t / 2, nc: 1 });
    {
      let ie = x.board_cafe.image,
        xe = 1.32 / 80;
      (u(f("board_cafe", ie.width * xe, ie.height * xe, { fit: 1 }), _("board_cafe", v), -9 - 1.15, 1.95, 29.35 + 0.06, 0, { nc: 1 }),
        u(Ue(ie.width * xe, ie.height * xe, 0.04), m("#2A1414"), -9 - 1.15, 1.95, 29.35 + 0.03));
    }
    (u(f("sign_cafe", 4.35, 0.575, { fit: 1 }), _("sign_cafe", v), -9, 2.72, 32 + 0.1, 0, { nc: 1 }),
      u(Ue(4.4, 0.6, 0.12), m("#1A2A22"), -9, 2.72, 32 + 0.03),
      u(f("awning", 4.4, 1.3), _("awning", { ...v, two: 1 }), -9, 3.05, 32 + 0.55, 0, { rx: -1.25 }),
      u(Ue(3.4, 0.84, 0.5), m("#2E4A3E", v), -9 + 0.1, 0.42, 31.2),
      u(f("wood", 3.4, 0.7), _("wood", v), -9 + 0.1, 0.44, 31.46, 0, { nc: 1 }),
      u(Ue(3.5, 0.05, 0.62), m("#E8D0A8", v), -9 + 0.1, 0.87, 31.2),
      u(Ue(0.7, 0.52, 0.4), m("#B8BEC4", v), -9 + 1.35, 1.16, 31.15),
      u(Ue(0.5, 0.14, 0.02), m("#2A2A30", v), -9 + 1.35, 1.24, 31.36),
      u(Ue(0.74, 0.06, 0.44), m("#8E1E1E", v), -9 + 1.35, 1.44, 31.15),
      u(Ue(0.9, 0.36, 0.42), m("#F6EFE0", v), -9 - 1.05, 1.07, 31.2));
    for (let ie = 0; ie < 6; ie++) u(Ue(0.12, 0.09, 0.1), m(["#C8843A", "#E0A85A", "#F6B8C4"][ie % 3], v), -9 - 1.36 + ie * 0.125, 1 + (ie % 2) * 0.13, 31.43);
    for (let ie of [1.15, 1.6]) {
      u(Ue(1.8, 0.04, 0.22), m("#8A5A38", v), -9 + 0.9, ie + 0.35, 29.35 + 0.12);
      for (let xe = 0; xe < 8; xe++) u(mn(0.05, 0.04, 0.12, 7), m(["#F6F2EC", "#2E6E8A", "#C8483A"][xe % 3], v), -9 + 0.15 + xe * 0.21, ie + 0.43, 29.35 + 0.12);
    }
    for (let ie of [-1.6, 0, 1.6]) C(-9 + ie, 2.55, 32 + 0.5);
    (u(Ue(4.5, 0.22, 2.9), m("#24382F"), -9, 2.95, 30.6),
      b(-11.25, -6.75, 32, 0, 3.9, {
        ...R,
        wall: "#DCCDA6",
        gh: 3.06,
        g: [],
        up: [
          ["up_cream", 3],
          ["up_cream", 3],
        ],
        roof: 1.2,
        hollow: 1,
      }),
      o(-11.3, -6.7, 28, 32.45));
  }
  (b(-16, -8, 40, _t, 4.5, {
    ...R,
    gh: 3,
    g: [
      ["sh_vinyl", 4],
      ["sh_ice", 4],
    ],
    up: [T, T],
    sides: [-1],
    roof: 1.3,
  }),
    b(-7.6, 3.4, 40, _t, 4.5, {
      wall: "#8E9296",
      edge: "#5C6066",
      gh: 3,
      g: [
        ["", 0.5],
        ["sh_theatre", 10],
      ],
      up: [["up_grey", 3]],
      sides: [-1, 1],
    }),
    b(3.8, 9.8, 40, _t, 4.5, {
      ...k,
      gh: 3,
      g: [
        ["sh_door", 2],
        ["sh_books", 4],
      ],
      up: [z, z],
      sides: [-1, 1],
      roof: 1.3,
    }),
    b(10, 16, 40, _t, 4.5, {
      ...R,
      gh: 3,
      g: [
        ["", 1],
        ["sh_flower", 4],
      ],
      up: [T, T],
      sides: [1],
      roof: 1.3,
    }));
  let U = [
      [0, 0, 0, 15, 11, 14],
      [-15, 5, 4, 12, 9, 11],
      [15, 4, -4, 12, 9, 11],
      [3, 6, 15, 12, 8, 10],
      [-4, 3, -14, 11, 8, 10],
      [8, -6, 8, 9, 7, 9],
      [-9, -7, -5, 9, 7, 8],
    ],
    j = (H, Y, ne) => {
      let ie = L(da((H + 9) / 2), da(Y / 3), da((ne + 9) / 2));
      return ie > 0.72 ? "#8E8A66" : ie > 0.5 ? "#A8A27C" : ie > 0.2 ? "#C8C09C" : "#DAD4B4";
    },
    B = p(
      (H, Y, ne) => {
        for (let [ie, xe, ge, je, dt, sn] of U)
          if (((H - ie) / je) ** 2 + ((Y - 14 - xe) / dt) ** 2 + ((ne - ge) / sn) ** 2 < 1 + 0.28 * (L(H, Y, ne) - 0.5)) {
            let Et = L(H + 3, Y, ne + 5);
            return Et > 0.93 ? "#D8B84A" : Et > 0.7 ? "#A4BE62" : Et > 0.3 ? "#7E9E4A" : "#5E8040";
          }
        return 0;
      },
      [-28, 28],
      [0, 32],
      [-27, 27],
      6,
      { s: 9, base: 82, r: 3 },
    ),
    P = p(
      (H, Y, ne) => {
        if (Wp(H, ne) < 2.6 + (Y > 66 ? (Y - 66) * 0.16 : 0)) return j(H, Y, ne);
        for (let ie of [-1, 1]) if (Y < 26 && Wp(H - ie * (26 - Y) * 0.42, ne + ie * (26 - Y) * 0.16) < 1.8) return j(H, Y, ne);
        return 0;
      },
      [-13, 13],
      [0, 75],
      [-8, 8],
      6,
      { s: 5, base: 75 },
    ),
    D = d({ dith: 1, tree: 1 });
  for (let [H, Y] of [
    [33.55, [-13.4, -5.9, 0.6, 8.2, 14.4]],
    [38.45, [-14.2, -8.4, -2.2, 4.4, 11]],
  ])
    for (let ne of Y)
      (u(B, D, ne, 0, H, ne * 1.7),
        u(P, y, ne, 0.02, H, ne * 2.3),
        u(Ue(1.1, 0.02, 1.1), m("#6E6456"), ne, 0.03, H, 0, { nc: 1 }),
        l(ne, H, 0.4),
        c.add(r(ne - 2.4, ne + 2.4, H - 2.3, H + 2.3, 4.3, 7.4)),
        c.add(r(ne - 0.15, ne + 0.15, H - 0.15, H + 0.15, 0, 4.4)));
  let W = (H, Y, ne) => {
    (u(mn(0.34, 0.34, 0.04), m("#E8E0D0"), H, 0.72, Y), u(mn(0.03, 0.03, 0.7, 6), m("#2A2A30"), H, 0.36, Y));
    for (let ie of [-1, 1]) {
      (u(Ue(0.34, 0.04, 0.34), m("#8A5A38"), H + ie * 0.62, 0.44, Y), u(Ue(0.04, 0.42, 0.34), m("#8A5A38"), H + ie * 0.8, 0.64, Y));
      for (let xe of [-0.13, 0.13]) u(Ue(0.03, 0.42, 0.3), m("#2A2A30"), H + ie * 0.62 + xe, 0.22, Y);
    }
    (u(mn(0.025, 0.025, 2.2, 6), m("#F4EFE2"), H, 1.1, Y),
      u(new THREE.ConeGeometry(1, 0.42, 8), m(ne), H, 2.3, Y),
      o(H - 0.95, H + 0.95, Y - 0.42, Y + 0.42),
      r(H - 0.95, H + 0.95, Y - 0.95, Y + 0.95, 2.05, 2.55));
  };
  (W(-11.75, 32.95, "#3E6A58"), W(-9.4, 39.2, "#E8A0AC"), W(12.3, 39.2, "#F4EFE2"));
  for (let [H, Y, ne, ie] of [
    [-15.4, 33.6, _t / 2, "sign_anfu"],
    [15.4, 38.4, -_t / 2, "sign_anfu"],
    [-16.2, 52.9, 0, "sign_bund"],
    [16.2, 52.9, 0, "sign_bund"],
  ])
    (u(mn(0.045, 0.045, 2.7, 7), m("#8E9298"), H, 1.35, Y),
      e(H, Y, ne, () => {
        let xe = ie === "sign_anfu" ? 1.5 : 1.15;
        for (let ge of [0, _t]) u(f(ie, xe, 0.38, { fit: 1 }), _(ie, v), 0, 2.45, ge ? -0.05 : 0.05, ge, { nc: 1 });
        u(Ue(xe + 0.04, 0.42, 0.08), m("#F4F0EC"), 0, 2.45, 0);
      }),
      l(H, Y, 0.2));
  for (let [H, Y] of [
    [-2.4, 32.5],
    [-1.6, 32.45],
    [-0.7, 32.5],
    [11, 39.5],
    [14.9, 39.5],
  ]) {
    u(mn(0.17, 0.13, 0.3, 8), m("#8E9AA2"), H, 0.15, Y);
    for (let ne = 0; ne < 9; ne++)
      u(
        Ue(0.09, 0.09, 0.09),
        m(["#E86A8A", "#F6D266", "#F4F0EC", "#C8323A", "#9A7AC4"][(ne + da(H + 9)) % 5]),
        H + ca(ne * 2.4) * 0.13,
        0.4 + (ne % 3) * 0.07,
        Y + tr(ne * 2.4) * 0.13,
        ne,
      );
    for (let ne = 0; ne < 5; ne++) u(Ue(0.03, 0.16, 0.03), m("#4E7A44"), H + ca(ne * 1.3) * 0.08, 0.35, Y + tr(ne * 1.3) * 0.08);
  }
  o(-2.7, -0.4, 32, 32.72);
  for (let [H, Y, ne] of [
    [6.6, 32.75, 0.06],
    [-4.6, 39.2, -0.05],
  ])
    (u(I, y, H, 0.03, Y, ne), o(H - 0.95, H + 0.95, Y - 0.36, Y + 0.36));
  for (let H = 0; H < 90; H++)
    u(i.leaf, m(["#A4BE62", "#D8B84A", "#B8863A"][H % 3]), -15.8 + L(H, 1, 2) * 31.6, 0.026 + H * 1e-5, 32.3 + L(H, 4, 1) * 7.4, H, { rx: -_t / 2, nc: 1 });
  let ee = { wall: "#B8AC92", edge: "#DAD0B8", side: "bd_stone" },
    oe = (H) => ["bd_stone", H],
    me = 52,
    $ = 7,
    le = (H, Y, ne) => {
      (u(mn(0.05, 0.05, 2, 6), m("#8E9298"), H, Y + 1, ne), u(Ue(0.9, 0.55, 0.03), m("#C8323A"), H + 0.48, Y + 1.7, ne));
    };
  (t("pave", -131, 84, 52, 53.4, 0.02),
    t("asphalt", -131, 84, 53.4, 61, 0.014),
    t("prom", -131, 84, 61, 66.1, 0.022),
    u(Ue(215, 0.12, 0.2), m("#C8C2B6"), -23.5, 0.06, 61),
    u(Ue(215, 0.12, 0.2), m("#C8C2B6"), -23.5, 0.05, 53.4));
  for (let H = -129.8; H < 84; H += 2.6) for (let Y of [55.9, 58.5]) u(Ue(1.2, 0.004, 0.09), m("#E8E4D8"), H, 0.018, Y, 0, { nc: 1 });
  for (let H of [-9, 9]) for (let Y = 0; Y < 9; Y++) u(Ue(2.2, 0.004, 0.42), m("#E8E4D8"), H, 0.02, 53.9 + Y * 0.82, 0, { nc: 1 });
  {
    let H = b(-16, -10, me, 0, $, { wall: "#D8D0C0", edge: "#C4B8A2", side: "bd_red", gh: 4, g: [["bd_arch", 6]], up: [["bd_red", 3.4]], sides: [-1, 1] });
    for (let Y of [-15.2, -10.8]) (u(Ue(1.5, 1.3, 1.5), m("#A8442E"), Y, H + 0.7, me - 0.8), u(new THREE.ConeGeometry(1.15, 1.3, 4), m("#4E8A74"), Y, H + 2, me - 0.8, _t / 4));
  }
  {
    let H = b(-10, -4, me, 0, $, { ...ee, side: "bd_deco", gh: 4, g: [["bd_arch", 6]], up: [1].map(() => ["bd_deco", 3.4]), sides: [-1, 1] }),
      Y = me - 1.75,
      ne = H;
    for (let ge of [0, _t / 2, -_t / 2]) E(-7, 0, Y, ge, () => u(f("bd_deco", 4, 2.2, w), _("bd_deco"), 0, ne + 1.1, 1.78));
    (u(Ue(3.5, 2.2, 3.5), m("#BAAE94"), -7, ne + 1.1, Y), u(Ue(4.1, 0.25, 4.1), m("#DAD0B8"), -7, ne + 2.2, Y));
    let ie = new THREE.ConeGeometry(2.75, 4.6, 4, 1),
      xe = ie.attributes.uv;
    for (let ge = 0; ge < xe.count; ge++) xe.setXY(ge, xe.getX(ge) * 20, xe.getY(ge) * 7);
    (u(ie, _("copper"), -7, ne + 4.6, Y, _t / 4), u(Ue(0.3, 0.6, 0.3), m("#DAD0B8"), -7, ne + 7, Y), le(-7, ne + 7, Y), r(-8.9, -5.1, Y - 1.9, Y + 1.8, ne, ne + 6));
  }
  {
    let H = b(-4, 0, me, 0, $, { ...ee, side: "bd_deco", gh: 4, g: [["bd_arch", 4]], up: [1, 1].map(() => ["bd_deco", 3.4]), sides: [-1, 1] });
    a(-2, me - $ / 2, 4.7, $ + 0.7, H + 0.2, 1, 0.9, "copper");
  }
  {
    let H = b(0, 7, me, 0, $, {
        ...ee,
        gh: 4,
        g: [
          ["", 0.5],
          ["bd_arch", 6],
        ],
        up: [oe(3.4)],
        sides: [-1, 1],
      }),
      Y = me - 1.45,
      ne = 3.5;
    (u(Ue(3.1, 1.8, 3), m("#BAAE94"), ne, H + 0.9, Y), u(Ue(3.4, 0.22, 3.3), m("#DAD0B8"), ne, H + 1.8, Y), u(Ue(2.7, 2.6, 2.7), m("#C4B99E"), ne, H + 3.1, Y));
    for (let ie of [0, _t / 2, -_t / 2]) E(ne, 0, Y, ie, () => u(f("bd_clock", 2.1, 2.1, { fit: 1 }), _("bd_clock"), 0, H + 3.1, 1.37));
    (u(Ue(3.1, 0.24, 3.1), m("#DAD0B8"), ne, H + 4.5, Y), u(Ue(1.9, 1.1, 1.9), m("#BAAE94"), ne, H + 5.1, Y));
    for (let ie of [-0.5, 0, 0.5]) u(Ue(0.28, 0.8, 0.06), m("#4A5A66"), ne + ie, H + 5.1, Y + 0.95);
    (u(new THREE.ConeGeometry(1.25, 1.2, 4), m("#8E826C"), ne, H + 6.25, Y, _t / 4), le(ne, H + 6.6, Y), r(1.9, 5.1, Y - 1.5, Y + 1.5, H, H + 7));
  }
  {
    let H = b(7, 16, me, 0, $, {
        ...ee,
        gh: 4,
        g: [
          ["", 0.5],
          ["bd_arch", 8],
        ],
        up: [["bd_col", 5, 1.47]],
        sides: [1],
      }),
      Y = 11.5,
      ne = me - 2.75;
    u(mn(2.7, 2.7, 1.5, 20), m("#C4B99E"), Y, H + 0.9, ne);
    for (let ie = 0; ie < 14; ie++) u(Ue(0.3, 1.2, 0.1), m("#4A5A66"), Y + ca((ie * _t) / 7) * 2.7, H + 0.9, ne + tr((ie * _t) / 7) * 2.7, (ie * _t) / 7);
    u(mn(3, 3, 0.25, 20), m("#DAD0B8"), Y, H + 1.7, ne);
    {
      let ie = new THREE.SphereGeometry(2.6, 20, 8, 0, _t * 2, 0, _t / 2);
      u(ie, m("#8E9A8C"), Y, H + 1.8, ne);
    }
    for (let ie = 0; ie < 10; ie++) {
      let xe = new THREE.TorusGeometry(2.62, 0.05, 4, 8, _t / 2);
      u(xe, m("#A8B2A2"), Y, H + 1.8, ne, (ie * _t) / 5);
    }
    (u(mn(0.6, 0.6, 0.9, 8), m("#DAD0B8"), Y, H + 4.7, ne), u(new THREE.ConeGeometry(0.7, 0.7, 8), m("#8E9A8C"), Y, H + 5.5, ne), r(8.8, 14.2, ne - 2.7, ne + 2.7, H, H + 5));
    {
      let ie = new THREE.BufferGeometry();
      (ie.setAttribute("position", new THREE.Float32BufferAttribute([-2.6, 0, 0, 2.6, 0, 0, 0, 1.2, 0], 3)),
        ie.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2)),
        ie.computeVertexNormals(),
        u(ie, m("#DAD0B8"), Y, H + 0.15, me + 0.1));
    }
  }
  for (let H of [-1, 1])
    for (let [Y, ne, ie, xe] of [
      [30, 6.5, 3, "bd_stone"],
      [36.7, 8, 2, "bd_deco"],
      [45, 11.2, 4, "bd_red"],
      [62.8, 9, 3, "bd_stone"],
      [72, 10, 2, "bd_deco"],
    ]) {
      let ge = H > 0 ? Y : -Y - ne;
      b(ge, ge + ne, me, 0, H < 0 && Y > 60 ? 1.45 : $, { ...ee, side: xe, gh: 4, g: [["bd_arch", ne]], up: Array.from({ length: ie }, () => [xe, 3.4]), sides: Y > 55 && Y < 70 ? [-H, H] : Y === 45 ? [-H, H] : [-H] });
    }
  for (let H = -131; H < 84; H += 1.5) Us(H - 40) < 1.4 || Us(H - BRIDGE.x) < 2.8 || (u(Ue(0.12, 1.05, 0.12), m("#5A5E66"), H, 0.54, 65.85), u(Ue(0.18, 0.1, 0.18), m("#8E9298"), H, 1.1, 65.85));
  for (let H of [0.35, 0.65, 0.98]) u(Ue(82, 0.05, 0.05), m("#6E727A"), -90, H, 65.85), u(Ue(81.6, 0.05, 0.05), m("#6E727A"), -2.2, H, 65.85), u(Ue(42, 0.05, 0.05), m("#6E727A"), 62.4, H, 65.85);
  (u(Ue(217, 1.9, 0.5), m("#8E8A80"), -23.5, -0.92, 66.3), u(Ue(217, 0.1, 0.7), m("#B8B2A6"), -23.5, 0.02, 66.2));
  for (let H of [-62.3, -53.8, -36.6, -28, -19.5, -11, -2.4, 6.2, 14.8, 23.4, 32, 49, 57.8]) {
    (u(mn(0.06, 0.09, 2.7, 8), m("#2E4A40"), H, 1.35, 62), u(Ue(1, 0.06, 0.06), m("#2E4A40"), H, 2.6, 62));
    for (let Y of [-0.5, 0, 0.5]) u(new THREE.IcosahedronGeometry(0.17, 1), m("#FFF4D8", v), H + Y, Y ? 2.8 : 3.02, 62, 0, { nc: 1 });
    l(H, 62, 0.3);
  }
  for (let H of [-58, -38.8, -24, -15.2, -6.6, 1.9, 10.6, 19, 27.6, 45, 53.5]) {
    (u(Ue(2.6, 0.45, 0.8), m("#B8AC92"), H, 0.24, 62), u(Ue(2.4, 0.12, 0.6), m("#4E7A44"), H, 0.5, 62));
    for (let Y = 0; Y < 65; Y++)
      u(
        Ue(0.075, 0.075, 0.075),
        m(["#C8323A", "#E8646A", "#F6D266", "#C8323A"][(Y * 7) % 4]),
        H - 1.15 + (Y % 20) * 0.12,
        0.585 + ((Y * 7) % 3) * 0.03,
        61.8 + da(Y / 20) * 0.18 + (Y % 2) * 0.06,
        Y,
      );
    (o(H - 1.6, H + 1.6, 61.4, 62.6), r(H - 1.3, H + 1.3, 61.6, 62.4, 0, 0.7));
  }
  for (let H of [-60, -30, -13, 4.2, 16, 28, 50, 60]) {
    u(Ue(1.7, 0.07, 0.45), m("#8A5A38"), H, 0.46, 65.1);
    for (let Y of [-0.65, 0.65]) u(Ue(0.1, 0.44, 0.4), m("#5A5E66"), H + Y, 0.22, 65.1);
    o(H - 1.1, H + 1.1, 64.75, 65.5);
  }
  for (let H of [1]) {
    for (let Y = 53.8; Y < 65.8; Y += 0.9) u(new THREE.IcosahedronGeometry(0.26, 1), m("#B8B2A6"), H * 66.4, 0.26, Y);
    r(H > 0 ? 66.2 : -66.6, H > 0 ? 66.6 : -66.2, 53, 66, 0, 0.5);
  }
  r(-131, BRIDGE.x - 2.8, 65.75, 66, -1, 1.12), r(BRIDGE.x + 2.8, 38.6, 65.75, 66, -1, 1.12), r(41.4, 90, 65.75, 66, -1, 1.12);
  {
    let H = new THREE.PlaneGeometry(280, 44, 1, 1),
      Y = H.attributes.uv;
    for (let ne = 0; ne < 4; ne++) Y.setXY(ne, Y.getX(ne) * 70, Y.getY(ne) * 11);
    ((WATER = u(H, _("water", { keep: 1, ...v }), -30, -0.9, 88.2, 0, { rx: -_t / 2, nc: 1 })), (WATER.free = 1));
  }
  u(Ue(300, 1.6, 92), m("#8EA07E", v), -30, -0.805, 154.2, 0, { nc: 1 });
  let pe = 123,
    Ee = (H, Y, ne, ie, xe = ne, ge = pe) => {
      let je = Ue(ne, ie, xe),
        dt = je.attributes.normal,
        sn = je.attributes.position,
        Et = je.attributes.uv;
      for (let Rt = 0; Rt < sn.count; Rt++) Et.setXY(Rt, (Us(dt.getX(Rt)) > 0.5 ? sn.getZ(Rt) : sn.getX(Rt)) / 4, sn.getY(Rt) / 4);
      u(je, _(H, v), Y, ie / 2, ge, 0, { nc: 1 });
    },
    ue = (H) => m(H, v),
    Ae = { nc: 1 };
  for (let H = 0; H < 34; H++) {
    let Y = -92 + H * 5.6 + L(H, 2, 1) * 2;
    Ee(["tw_a", "tw_b", "tw_c"][H % 3], Y * 1.25, (3.4 + L(H, 1, 1) * 2.4) * 1.4, (7 + L(H, 3, 7) * 13) * 1.55, 5, 163 + L(H, 5, 5) * 14);
  }
  {
    let U0 = (geo, mt, X, Yy, Zz, ro = 0, op = {}) => {
      let me0 = u(geo, mt, -13 + (X + 13) * 1.55, Yy * 1.55, 124 + (Zz - 111) * 1.55, ro, op);
      return (me0.scale.setScalar(1.55), me0);
    };
    let ne = "#B8607C",
      ie = "#D08098",
      xe = "#B4BCC6";
    for (let ge = 0; ge < 3; ge++) {
      let je = ge * 2.094 + 0.5;
      (U0(mn(0.32, 0.32, 25, 8), ue(xe), -13 + ca(je) * 1.1, 12.5, 111 + tr(je) * 1.1, 0, Ae),
        U0(mn(0.26, 0.26, 9, 7), ue(xe), -13 + ca(je) * 3.1, 4, 111 + tr(je) * 3.1, 0, { nc: 1, rx: -tr(je) * 0.42, rz: ca(je) * 0.42 }));
    }
    for (let [ge, je] of [
      [7.6, 2.9],
      [24, 2.3],
      [30, 0.9],
    ])
      (U0(new THREE.SphereGeometry(je, 16, 10), ue(ne), -13, ge, 111, 0, Ae), U0(mn(je * 1.03, je * 1.03, je * 0.22, 16), ue(ie), -13, ge, 111, 0, Ae));
    for (let ge of [12, 15, 18]) U0(new THREE.SphereGeometry(0.62, 10, 7), ue(ie), -13, ge, 111, 0, Ae);
    (U0(mn(0.4, 0.5, 6, 8), ue(xe), -13, 27, 111, 0, Ae), U0(mn(0.06, 0.28, 9, 6), ue(xe), -13, 35, 111, 0, Ae));
  }
  {
    for (let ge = 0; ge < 16; ge++) {
      let je = 1 - ge * 0.031;
      u(mn(3.3 * je - 0.05, 3.3 * je, 2.75, 5), _(ge % 2 ? "tw_a" : "tw_c", v), 9, 1.4 + ge * 2.7, 124, ge * 0.14, Ae);
    }
    let ne = 17.5,
      ie = 123;
    for (let [ge, je, dt] of [
      [0, 14, 4.4],
      [14, 12, 3.9],
      [26, 5, 3.4],
    ])
      Ee("tw_a", ne, dt, ge * 2 + je, 3.4, ie);
    for (let ge of [-1, 1]) u(Ue(0.55, 5, 3), ue("#8CA8B8"), ne + ge * 1.4, 33.2, ie, 0, Ae);
    u(Ue(3.35, 0.7, 3), ue("#8CA8B8"), ne, 35.8, ie, 0, Ae);
    let xe = 24;
    for (let ge = 0; ge < 6; ge++) Ee("tw_b", xe, 4.4 - ge * 0.55, 9 + ge * 3.7, 4.4 - ge * 0.55, 121);
    u(mn(0.05, 0.5, 5, 6), ue("#A8B0BC"), xe, 29.5, 121, 0, Ae);
  }
  let gt = (H, Y, ne) =>
    p(
      (ie, xe, ge) => {
        let je = 7 - Math.max(0, Us(ie) - 22) * 0.5;
        return xe > 18 && xe < 26 && Us(ge) < je - (xe - 18) * 0.3 && Us(ie) < 38 - (xe - 18) * 0.6
          ? xe < 20
            ? "#F4EFE2"
            : H
          : xe > 9 && xe <= 18 && Us(ge) < 5 && ie > -26 && ie < 22
            ? xe === 10
              ? "#C8323A"
              : xe > 12 && xe < 16 && (ie + 40) % 6 > 1
                ? "#4A6478"
                : Y
            : xe > 1 && xe <= 9 && Us(ge) < 4 && ie > -16 && ie < 12
              ? xe === 2
                ? "#E8B84A"
                : xe > 4 && xe < 8 && (ie + 40) % 5 > 1
                  ? "#4A6478"
                  : Y
              : ie === 14 && ge === 0 && xe < 10 && xe > -8
                ? "#5A5E66"
                : 0;
      },
      [-40, 40],
      [-9, 27],
      [-9, 9],
      6,
      { s: ne, base: 24 },
    );
  for (let [H, Y, ne, ie, xe, ge] of [
    ["#2E5E7A", "#F4EFE2", 8, 78, 0.9, -8],
    ["#8E2A26", "#F0DDB0", 6.5, 85, -0.65, 14],
    ["#3A4048", "#D8D0C0", 9, 96, 0.5, -40],
  ]) {
    let je = u(gt(H, Y, ne), y, ge, -0.95, ie, xe > 0 ? 0 : _t, { nc: 1 });
    ((je.free = 1), (je.v = xe), BOATS.push(je));
  }
  return { b, W, B, P, D, y, L, R, k, T, z, gt, ee, mn };
}
var { abs: ti, hypot: Ht, floor: Ri, atan2: Il, sin: sw, cos: vS } = Math,
  jp = (i, e, t) => (n, s, a) => {
    let r = s + 4;
    return r > 2.6 || r < -5.5
      ? 0
      : r > 1.6
        ? Ht(n, a) < 5
          ? "#C89C5C"
          : 0
        : Ht(n, r * 1.25, a) < 6.2
          ? r < -4 && Ht(n, a) < 1.5
            ? i
            : r < -2.6 && Ri(Il(n, a) * 4) & 1
              ? t
              : e
          : 0;
  },
  Xp = (i, e, t, n) => (s, a, r) => {
    let o = a + i - 2;
    return o < -i && o > -i - 3 && Ht(s, r) < 0.9
      ? "#6E4A2E"
      : o < -i + 1 && o > -i - 2 && s > 0 && s < 4 && ti(r) < 1.3
        ? n
        : Ht(s, o, r) < i
          ? s < -i * 0.3 && o < -i * 0.3 && r > 0
            ? t
            : e
          : 0;
  },
  Dc = (i, e) => (t, n, s) => {
    if (n > 3 || n < -27) return 0;
    let a = Ri((-n - 3) / 5),
      r = -n - 3 - a * 5 - 2.5;
    return a >= 0 && a < 5 && Ht(t, r, s) < 2.9 ? (t < 0 && r > 0.8 ? e : i) : Ht(t, s) < 1 ? "#C89C5C" : 0;
  },
  SHAPES = {
    latte: (i, e, t) => {
      let n = Ht(i, t),
        s = e + 13;
      if (s < 0 || s > 17) return 0;
      if (s < 2.5) return n < 4.6 ? "#3A2A24" : 0;
      let a = 4.4 - (s - 2) * 0.09;
      return n > a ? 0 : s > 6 && s < 13 ? "#C89C68" : "#F6F0E4";
    },
    bread: (i, e, t) => {
      let n = e + 4;
      return Ht(i * 0.72, n * 1.25, t * 1.15) > 5.6 || n > 3 ? 0 : n < -1.5 && Ri(i + 40) % 4 < 1 ? "#F6DCA8" : n > 1.5 ? "#B8742E" : "#D8953F";
    },
    cake: (i, e, t) => {
      let n = e + 10,
        s = Ht(i, t);
      return n < -6 || n > 11
        ? 0
        : n > 9
          ? s < 8
            ? "#F4F0EC"
            : 0
          : s > 6.6
            ? 0
            : n < 0
              ? s < 0.9
                ? n < -4
                  ? "#F6A03A"
                  : "#5E9AC8"
                : n > -2.4 && Ht(s - 4.4, n + 0.6) < 1.6 && Ri(Il(i, t) * 1.6 + 9) & 1
                  ? "#D02838"
                  : 0
              : n < 2.5 || (n < 4 && Ri(i + t + 40) % 3 === 0)
                ? "#FFF8EC"
                : n < 5.5
                  ? "#F6B8C4"
                  : n < 7
                    ? "#FFF8EC"
                    : "#E8B070";
    },
    water: (i, e, t) => {
      let n = Ht(i, t),
        s = e + 18;
      if (s < 0 || s > 22) return 0;
      if (s < 3) return n < 2.1 ? "#2F78C8" : 0;
      if (s < 5) return n < 1.6 ? "#E8F6FC" : 0;
      let a = s < 8 ? 1.6 + (s - 5) * 0.7 : 3.7 - (s === 16 || s === 19 ? 0.4 : 0);
      return n > a
        ? 0
        : s > 9 && s < 15
          ? s === 10 || s === 14 || (t > 0 && ti(i + 0.5 - (s - 12)) < 1)
            ? "#FFFFFF"
            : "#3E8EDC"
          : s === 8
            ? "#F4FCFF"
            : i < -1 && i > -3
              ? "#E6F6FD"
              : "#A9DAF0";
    },
    dairy: (i, e, t) => {
      let n = e + 17;
      if (n < 0 || n > 21 || ti(i) > 4.4) return 0;
      let s = n < 2 ? 0.8 : n < 6 ? (n - 1) * 0.9 : 4.2;
      return ti(t) > s
        ? 0
        : n < 6
          ? "#3A72B4"
          : n > 10 && n < 18
            ? Ht(i + 1, (n - 13) * 1.1) < 2.2 || Ht(i - 2.4, n - 16) < 1.6
              ? "#34303C"
              : "#FBFBF6"
            : n > 17
              ? "#3A72B4"
              : "#FBFBF6";
    },
    egg: (i, e, t) => {
      let n = e + 8;
      if (ti(i) > 8.4 || ti(t) > 5.4 || n < 0 || n > 10) return 0;
      if (n > 4) return n === 5 ? "#B8B0A4" : (Ri(i / 3) + 60) & 1 ? "#8E867C" : "#9E968A";
      let s = ((i + 60) % 5.6) - 2.8,
        a = ((t + 5.6) % 5.6) - 2.8;
      return Ht(s, (n - 4) * 0.72, a) < 2.7 ? "#E8B88A" : 0;
    },
    noodle: (i, e, t) => {
      let n = e + 13,
        s = Ht(i, t);
      if (n < 0 || n > 16) return 0;
      let a = 6 - n * 0.11;
      if (s > a + (n < 1.5 ? 0.7 : 0)) return 0;
      if (n < 1.5) return "#F6D266";
      if (n > 5 && n < 12 && t > 0) {
        if (ti(i) < 3.4 && n > 7) return Ri(i + n * 0.7) & 1 ? "#F6D266" : "#E0A030";
        if (ti(i) < 4.4) return "#FFF4E2";
      }
      return n > 13 ? "#8E1E1E" : "#D03038";
    },
    chips: (i, e, t) => {
      let n = e + 17;
      if (n < 0 || n > 21) return 0;
      if (n < 2 || n > 19) return ti(i) < 6.4 && ti(t) < 0.9 ? (Ri(i) & 1 ? "#C89020" : "#F6D266") : 0;
      let s = 1 - ((n - 10.5) / 10.5) ** 2;
      return ti(i) > 6.4 || ti(t) > 0.9 + 3 * s * (1 - (i / 7) ** 2)
        ? 0
        : t > 0 && Ht(i, (n - 13) * 1.3) < 3.4
          ? Ht(i + 0.8, (n - 12.4) * 1.3) < 1.2
            ? "#FFF0B0"
            : "#F6D266"
          : n > 4 && n < 8 && t > 0 && ti(i) < 4.6
            ? "#FFF4E2"
            : "#3E8A54";
    },
    meat: jp("#C87A5A", "#FBF4E6", "#E8DCC4"),
    veg: jp("#4E9A4A", "#FBF4E6", "#E4E4C8"),
    tegg: (i, e, t) => (Ht(i, (e + 4) * 0.78, t) < 4.4 ? ((Ri(i * 0.9 + e * 0.5) + Ri(t * 0.8 - e * 0.7)) % 3 ? "#A86A3A" : "#6E3E1E") : 0),
    soy: (i, e, t) => {
      let n = e + 13,
        s = Ht(i, t);
      return n < -7 || n > 16 ? 0 : n < 0 ? (Ht(i - 1.2, t) < 0.9 ? "#3E8A54" : 0) : s > 4.6 - n * 0.06 ? 0 : n < 1.5 ? "#FFFFFF" : n > 5 && n < 11 ? "#E8C878" : "#FBF4DC";
    },
    apple: Xp(5.4, "#D03038", "#F28A7A", "#4E9A4A"),
    orange: Xp(5.2, "#F09030", "#FCC07A", "#4E9A4A"),
    banana: (i, e, t) => {
      let n = e + 7;
      for (let s of [-1, 0, 1]) {
        let a = Il(n + 9, i - s * 0.6 + 1),
          r = Ht(n + 9, i - s * 0.6 + 1);
        if (a > 0.15 && a < 2.5 && Ht(r - 12, t - s * 2.6) < 2.1) return a < 0.34 || a > 2.32 ? "#5A4020" : r > 12.6 ? "#D8A828" : "#F6D24A";
      }
      return 0;
    },
    melon: (i, e, t) => {
      let n = e + 7;
      return Ht(i, n, t) < 9.6 ? (n < -8.6 && Ht(i, t) < 1.2 ? "#6E8A3A" : Ri(Il(i, t) * 3.2 + sw(n) * 0.3) & 1 ? "#2A6430" : "#58A050") : 0;
    },
    haw: Dc("#D02838", "#F28A7A"),
    berry: Dc("#E83A4A", "#FFB0A8"),
    grape: Dc("#7A3A8A", "#B88AC8"),
  };