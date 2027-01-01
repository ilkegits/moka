(async () => {
  try {
    (await Xw(),
      (SUN = new THREE.DirectionalLight("#ffffff", PI)),
      (SUN.castShadow = !0),
      SUN.shadow.mapSize.set(2048, 2048),
      Object.assign(SUN.shadow.camera, { left: -SUNWIDE, right: SUNWIDE, top: SUNWIDE, bottom: -SUNWIDE, near: 0.5, far: 125 }),
      (SUN.shadow.normalBias = 0.025),
      (SUN.shadow.bias = -2.2e-4),
      (gl.shadowMap.autoUpdate = !1),
      scene.add(SUN, SUN.target),
      buildAll());
    let i = person("lin", 0, 0, PI),
      e = person("clerk", 3.5, -1.2, -PI / 2, -0.1, 1);
    (person("uncle", -20.7, 7, 1.2),
      person("baker", -10.72, 23.4, PI, -0.1, 1),
      person("auntie", 8.5, 21.78, PI, 0, 1),
      person("girl", -4, 17.6, PI / 2, 0, 1),
      person("traveller", -0.95, 8.6, 0.35, 0, 1),
      person("seller", 26, -9, -PI / 2, 0, 1),
      person("kai", 25.2, -7.1, -1.9, 0, 1),
      person("cashier", 25, 1.75, 0, 0, 1),
      person("nana", 17.6, 1.6, 1.1, 0, 1),
      person("tang", -12, -24.85, 0, 0, 1),
      person("tourist", 1.75, -21, -0.2, 0, 1),
      person("monk", -9.95, -3.2, -1.3, 0, 1),
      person("barista", -10.4, -311.72, PI / 2, -0.1, 1),
      person("qing", -8.15, -324.8, 0.3 + PI / 2, 0, 1),
      person("zhou", 165.6, -23.4, 0.35, 0, 1),
      person("novice", -11.3, -11.2, -0.6, 0, 1),
      person("li", HOME.li.x, -1.42, 0, -0.34, 1),
      person("bake", -10.45, -353.5, PI / 2, 0, 1),
      person("flo", -10.45, -363.3, PI / 2, 0, 1),
      person("shu", -10.45, -374.3, PI / 2, 0, 1),
      person("long", 97.9, -20.45, 0, 0, 1),
      person("tick", 216.4, -24.45, PI, 0, 1),
      person("chen", 203.4, 26.2, PI + 0.5, 0, 1),
      person("mei", 76.4, -14.4, PI / 2, 0, 1),
      person("abbot", HOME.temple.x + 1.75, -1.7, -0.5, 0, 1),
      person("gif", 215.4, 32.05, PI, 0, 1),
      person("boss", HOME.office.x - 2.6, -2.72, 0, 0, 1),
      person("lan", HOME.office.x + 1.5, 0.9, -0.5, 0, 1),
      person("rail", 280.4, -256.45, 0, 0, 1),
      person("cvs", 252.2, 46.55, 0, 0, 1),
      person("snack", ...T(MARKET.x + 0.2, MARKET.z - 1.45), 0, 0, 1),
      person("squid", SNACK.x + 0.2, SNACK.z - 1.45, 0, 0, 1),
      person("snap", 159.2, -73.4, PI + 0.5, 0, 1),
      person("driver", STANDAT[0] + 3.1, STANDAT[1] - 1.3, PI, 0, 1),
      person("cabby", -300, 0, 0, 0, 1),
      person("guard", 94.1, -17.25, 1.571, 0, 1),
      person("huo", HOME.hot.x + 1.5, 1.7, 0.4, 0, 1),
      person("dali", -300, 0, 0, 0, 1),
      person("gu1", HOME.hot.x - 4.12, 0.1, 1.2, -0.28, 1),
      person("gu2", HOME.hot.x - 2.1, 1.66, -2.4, -0.28, 1),
      person("guide", 201.2, 30.1, PI, 0, 1),
      person("bro", HOME.li.x + 1.15, -0.95, -0.75, -0.3, 1),
      (FRAMES = [...walkFrames(), ...walkFrames(8, 1)].map((P) => {
        let D = { y: P.y };
        for (let W of ["legs", "armL", "armR"]) ((D[W] = add(P[W], voxMat, 0, 0, 0, 0, { to: i })), (D[W].visible = !1));
        return D;
      })),
      (HANDS = new THREE.Group()),
      scene.add(HANDS),
      (HANDS.l = add(handGeo(-1), voxMat, 0, 0, 0, 0, { to: HANDS, nc: 1, nr: 1 })),
      (HANDS.r = add(handGeo(1), voxMat, 0, 0, 0, 0, { to: HANDS, nc: 1, nr: 1 })),
      (HANDS.c = add(handGeo(1, 1), voxMat, 0, 0, 0, 0, { to: HANDS, nc: 1, nr: 1 })),
      (cupArm = add(cupArmGeo(), voxMat, 0, 0, 0, 0, { to: i })),
      (clerkArm = add(armGeo("clerk"), voxMat, 0, 0, 0, 0, { to: e, nr: 1 })),
      (MOUTHS = {}));
    for (let P of Object.keys(FOLK).filter((D) => D !== "lin")) ((MOUTHS[P] = add(mouthGeo(P), voxMat, 0, 0, 0, 0, { to: FOLK[P], nr: 1 })), (MOUTHS[P].visible = !1));
    let t = new THREE.CircleGeometry(0.24, 10),
      n = (P = 1) => {
        let D = add(t, flat("#807E80"), 0, 0.008, 0, 0, { rx: -PI / 2, nc: 1, nr: 1 });
        return (D.scale.set(P, 0.72, 1), D);
      },
      s = (P, D, W) =>
        FRAMES.map((ee) => {
          let oe = {};
          for (let me of ["legs", "armL", "armR"])
            ((oe[me] = add(recolor(ee[me].geometry, me === "legs" ? D : W), voxMat, 0, 0, 0, 0, { to: P, nc: 1, nr: 1 })),
              (oe[me].visible = !1),
              me === "legs" && (oe[me].position.y = ee.y));
          return oe;
        }),
      a = (P, D) => {
        let W = walker({ g: P, r: P.rotation.y, x: P.position.x, z: P.position.z, blob: n(), ...D });
        return ((P.walk = W), walkers.push(W), W);
      },
      r = (P, D, W, ee) => {
        ((P.w ||= FRAMES.map((oe) => ({
          legs: recolor(oe.legs.geometry, legTint(W.leg)),
          armL: recolor(oe.armL.geometry, armTint(W.arm)),
          armR: recolor(oe.armR.geometry, armTint(W.arm)),
        }))),
          a(D, {
            ...ee,
            fr: P.w.map((oe, me) =>
              Object.fromEntries(
                Object.entries(oe).map(([$, le]) => {
                  let pe = add(le, voxMat, 0, 0, 0, 0, { to: D, nc: 1, nr: 1 });
                  return ((pe.visible = !1), $ === "legs" && (pe.position.y = FRAMES[me].y), [$, pe]);
                }),
              ),
            ),
          }));
      };
    for (let [P, D, W] of [
      [
        "girl",
        "girl",
        {
          route: [
            [-18.5, 17.8],
            [18.5, 17.8],
          ],
          v: 0.72,
          lane: 0.8,
          rest: 1.5,
        },
      ],
      ["traveller", "lost", { path: [], v: 1.1 }],
    ]) {
      let ee = LOOKS[P],
        oe = FOLK[P];
      (oe.traverse((me) => {
        me.castShadow = !1;
      }),
        a(oe, { id: D, fr: s(oe, legTint(ee), armTint(ee.sleeve)), ...W }));
    }
    let o = {},
      l = FOLK.lin.P,
      h = { lin: FOLK.lin.P, girl: FOLK.girl.P, uncle: FOLK.uncle.P, auntie: FOLK.auntie.P, clerk: FOLK.clerk.P, guard: FOLK.guard.P },
      c = [
        [-19.5, -22.6],
        [-19.5, 17.4],
        [19.5, 17.4],
        [19.5, -22.6],
      ],
      u = [...c].reverse(),
      f = [
        [-19.5, 17.4],
        [19.5, 17.4],
        [19.5, 63.4],
        [-19.5, 63.4],
      ],
      g = [
        [-19.4, 36],
        [19.4, 36],
      ],
      _ = [
        [-19, 63.55],
        [19, 63.55],
      ],
      m = [
        [
          [0, 16.6],
          [0, -21.5],
        ],
        c,
        u,
        [
          [0, -21.5],
          [-19.4, -21.5],
          [-19.4, -4],
          [-19.4, -21.5],
        ],
        u,
        [
          [19.4, 16],
          [19.4, -21],
        ],
        c,
        [
          [-15, 19.2],
          [15, 19.2],
        ],
        u,
        f,
        g,
        _,
        g,
        _,
        [...f].reverse(),
        [[-61, 32.9], [61, 32.9]],
        [[-61, 39.1], [61, 39.1]],
        [[-61, 63.4], [61, 63.4]],
        [[59.4, 39.1], [59.4, 63], [59.4, 39.1], [30, 39.1]],
        [[-90, 47], [-66, 47], [-66, 28], [-90, 28]],
        [[-28, 112.6], [36, 112.6]],
        [[-58, 58.5], [58, 58.5]],
        [[58, 36], [-59, 36], [-59, 58.5], [58, 58.5]],
        [[-60, 36], [58, 36]],
        [[-60, 135.2], [60, 135.2]],
        [[60, 140.8], [-60, 140.8]],
        [[-46, 64], [-46, 110], [-32, 112], [-32, 135], [-32, 112], [-46, 110]],
        [[-60, 138], [60, 138]],
        [[-126, 58.5], [-66, 58.5]],
        [[-126, 52.9], [-115, 46], [-115, 39.6], [-126, 39.6], [-115, 39.6], [-115, 46], [-102, 52.9]],
        [[-101, 39.2], [-128, 39.2]],
        [[-46, 62], [-46, 112], [58, 113.6], [-46, 112]],
        [[33.6, 113], [33.6, 138], [10, 138], [33.6, 138]],
        // the ring of streets
        [[24, -23], [79, -23], [48.5, -23]],
        [[48.6, -20], [48.6, 16], [28, 18], [48.6, 18]],
        [[71.2, -20], [71.2, 50], [60, 62], [71.2, 50]],
        [[77, -24], [77, 13], [76.7, 17], [76.7, 51], [76.7, 17], [77, 13]],
        [[-24, -23], [-54, -23], [-54, 10], [-54, -23]],
        [[-54, -24], [-54, 16], [-26, 18], [-54, 16]],
        [[-26, 18], [-95.5, 18]],
        [[-95.6, 18], [-95.6, 51], [-84, 52.9], [-95.6, 51]],
        [[-60, 160.9], [60, 160.9]],
        [[60, 166.9], [-60, 166.9]],
        [[-66.2, 137], [-66.2, 164], [-40, 164], [-66.2, 164]],
        [[69.2, 114], [69.2, 158], [40, 164], [69.2, 158]],
        // the river cafe and the plaza; one point only: somebody who stands there
        [[-17.4, 76.4]], [[-15.6, 76.5]], [[-12.4, 76.5]], [[-6.6, 76.3]],
        [[-13, 64.6], [-16, 66], [-16, 69.4], [-13, 70.8], [-13, 75.4], [-16, 74.4], [-13, 75.4], [-13, 70.8], [-16, 69.4], [-16, 66]],
        [[-48, 122.2]], [[-39.4, 127]],
        [[-61, 124.8], [-51.6, 124.6], [-50, 122.8], [-37, 125], [-32, 125], [-37, 125], [-50, 122.8], [-51.6, 124.6]],
        [[-52, 133.2], [-52, 116.8], [-60, 114], [-52, 116.8]],
        // the bazaar, Nanjing Road, the brick house
        [[-92, 16.4], [-60, 16.4]], [[-60, 19.6], [-92, 19.6]],
        // Yu Garden
        [[-80.3, 45.6], [-80.3, 39.6], [-80.3, 45.6], [-73.6, 47.2], [-69, 45], [-69, 38], [-69, 45], [-73.6, 47.2]],
        [[-79.75, 42.6]], [[-79.8, 41.4]], [[-69.9, 34.8]], [[-81.6, 28.6]],
        [[-81.6, 18.4]], [[-80.7, 18.8]], [[-65.4, 17.4]],
        [[71.9, -17], [71.9, 12.4]], [[78, 12.4], [78, -17]], [[70.4, 11], [70.4, -1.6], [77.6, -3], [77.6, -14], [77.6, -3], [70.4, -1.6]],
        [[77.6, 10]], [[72.2, -15.4]],
        [[63.6, 33.3]], [[64.5, 33.2]], [[60.2, 39.2]],
        [[7.2, 145], [7.2, 169], [2.4, 169], [2.4, 172.4], [2.4, 169], [7.2, 169]],
        // Jing'an Temple: up the great stair to the hall and back, through the side way round behind the hall, two people in front of the burner
        [[-270.6, 33], [-270.6, 22.5], [-273.9, 18], [-273.9, 10], [-273.0, 8.4], [-273.0, 0], [-276.6, -0.2], [-273.0, 0], [-273.0, 8.4], [-273.9, 10], [-273.9, 18], [-270.6, 22.5]],
        [[-265.4, 33], [-265.4, 21], [-265.0, 11], [-262.1, 2.6], [-260.8, 0.6], [-260.8, -17.2], [-271.0, -17.2], [-260.8, -17.2], [-260.8, 0.6], [-262.1, 2.6], [-265.0, 11], [-265.4, 21]],
        [[-271.75, 16.6]], [[-270.4, 16.8]],
        // the market in the west of Pudong: up and down the street, the river walk and round, the back lane; sellers at their carts; table tennis
        [[-72.6, 136], [-102.6, 136], [-102.6, 140], [-72.6, 140]],
        [[-103, 135.6], [-86, 136], [-68, 135.6], [-86, 136]],
        [[-72, 113], [-107, 113], [-107, 138], [-107, 113]],
        [[-107, 118], [-107, 155], [-72, 155], [-107, 155]],
        [[-77.4, 136.8]], [[-83, 139.2]], [[-94, 136.8]], [[-99.4, 139.2]],
        [[-90.9, 145.1]], [[-90.9, 148.9]],
        // Suzhou: the street, the long walk, both quays, both temples, the garden; and people who stand and look
        [[-63, 267.4], [63, 267.4]], [[0.8, 268], [0.8, 330.6], [-34, 331.6], [0.8, 330.6]], [[-2.4, 262], [-2.4, 330]],
        [[-62.6, 331.4], [62.6, 331.4]], [[-62, 345.8], [62, 345.8]],
        [[-37.4, 332], [-36, 326], [-37.6, 315], [-49, 314], [-49.4, 291], [-39.6, 276], [-49.4, 291], [-49, 314], [-37.6, 315], [-36, 326]],
        [[26.2, 332], [26.2, 297.6], [22.6, 296.4], [22.4, 291.4], [22.6, 296.4], [26.2, 297.6]],
        [[31.4, 326], [31.4, 308.6]], [[44.4, 300.9], [48.4, 300.9], [51.8, 303.6], [55, 303.3], [58.6, 303.3], [58.6, 296], [58.6, 303.3], [55, 303.3], [51.8, 303.6], [48.4, 300.9]], [[-3, 247], [3, 258], [2, 268], [3, 258]],
        [[-33.6, 312.4]], [[28.4, 297.2]], [[52.8, 300.4]], [[-29.6, 332.6]], [[-31, 292.4]],
        // Pingjiang Road: along the water, over the bridge and round, the lane behind the houses; people at the tea tables and the railing
        [[-95.4, 272], [-95.4, 294]], [[-96, 270], [-96, 267], [-114.6, 267], [-114.6, 296], [-96, 296], [-96, 270]], [[-90, 297], [-90, 331], [-70, 331], [-90, 331]], [[-70, 296], [-90, 296]],
        [[-97.3, 279.4]], [[-109.2, 309]], [[-107.4, 315.6]], [[-96.6, 328.6]],
        // behind the canal: the market street, the yard of the flats, the lanes; grandparents at the school gate and at the chess table
        [[-48, 364.3], [48, 364.3]], [[48, 365], [-48, 365]], [[-46, 379.3], [-1, 379.3]], [[0, 350], [0, 404.6], [47, 404.6], [47, 349], [47, 404.6], [0, 404.6]], [[-48, 405.2], [47, 405.2]],
        [[19.4, 363.4]], [[31.4, 364]], [[-17.9, 381.4]], [[-14.9, 381.4]],
        // Huaihai Road, Anfu Road's new half and the skyscraper streets (38)
        [[84, 31.6], [180, 31.6]],
        [[191, 31], [120, 31.4], [191, 31]],
        [[84, 42.6], [112, 42.6], [115.4, 47.6], [115.4, 53], [84, 52.8], [115.4, 53], [115.4, 47.6], [112, 42.6]],
        [[86, 63.2], [164, 63.2]],
        [[190, 62.6], [104, 63.6]],
        [[120, 53.2], [142, 53.2]],
        [[174, 62], [174, 34], [191, 34], [191, 60]],
        [[156.2, 64], [156.2, 78.6], [137, 78.6], [119.5, 75], [107, 64], [119.5, 75], [137, 78.6], [156.2, 78.6]],
        [[104.6, 82], [134, 82], [134, 66], [104.6, 66]],
        [[124.2, 71]],
        [[172.4, 49.6]],
        [[171.2, 33]],
        [[-60, 185], [60, 185]],
        [[60, 199.6], [-60, 199.6]],
        [[-42.2, 170], [-42.2, 200], [-26.6, 202], [-42.2, 200]],
        [[44.4, 170], [44.4, 201], [24.4, 204], [44.4, 201]],
        [[7.2, 168], [7.2, 204], [-8, 203.6], [7.2, 204]],
        [[-66, 169], [-63.2, 199], [-63.4, 214], [-63.2, 199]],
        [[69, 169], [69, 199]],
        [[3.4, 204]],
        // Nanjing Road and its snack alley, on its old ground (05: 320 to the right, 200 down); more in NJWALKS
        [[488, 162.5], [485.2, 131]],
        [[501.6, 121], [501.6, 96]],
        [[473, 107.4], [489, 107.2], [489.8, 88], [489.8, 107.2]],
        [[472.4, 124], [510, 126]],
        [[492.6, 160], [493, 88]],
        [[495.4, 88], [495, 160]],
        [[491, 96], [491, 152], [497, 153], [491, 152]],
        [[472.6, 86], [510, 90]],
        [[486.3, 112.6]],
        [[485.8, 115.8]],
        [[502.4, 102]],
        [[480.2, 106.1]],
        [[474.8, 107.9]],
        [[502.6, 138.7]],
        [[502.7, 136.4]],
        [[477.6, 125.4]],
        [[496, 122.4]],
        [[494, 123.4]],
        [[490.6, 155.6]],
        // People's Square, the park and its corner for matchmaking parents; people at the railing who look at the towers
        [[71, -22], [71, -35], [75, -43.6], [70, -53], [75, -43.6], [71, -35]],
        [[66.4, -28], [66, -36], [62.8, -43.6], [66.8, -53], [62.8, -43.6], [66, -36]],
        [[48.6, -26], [48.6, -50], [48.6, -64.7], [58, -64.7], [59.8, -58], [58, -64.7], [48.6, -64.7], [48.6, -50]],
        [[56, -50.2], [41.9, -50.2]],
        [[79.6, -27.6], [57.6, -27.6]],
        [[45.1, -50.7]], [[45.7, -49.7]], [[54.7, -49.3]], [[63.4, -45.6]], [[71, -37.9]], [[70.9, -54.2]], [[71.2, 65.1]], [[76.6, 65.2]], [[79.2, 65.1]], [[80.3, 65.2]],
        // Madang Road, the arcade, the cafe lane and the corner street (38-madang); the last one is the traffic policeman
        [[106, 101.4], [186, 101.4]],
        [[186, 110.6], [174, 107.6], [111, 107.6], [174, 107.6]],
        [[108, 105], [170, 105.6]],
        [[156.2, 104], [156.2, 83], [147, 78.6], [156.2, 83]],
        [[134, 104], [134, 82], [120, 80.6], [134, 82]],
        [[142, 106], [142, 137.6], [160, 140], [142, 137.6]],
        [[141, 132], [141, 114]],
        [[107, 104], [107, 140], [124, 140.4], [107, 140]],
        [[110, 140.2], [175, 140.2]],
        [[174, 139.6], [118, 139.6]],
        [[177.8, 140], [177.8, 114], [180, 106], [177.8, 114]],
        [[187.2, 113.4], [187.2, 144]],
        [[158.6, 105.4]],
        [[143.4, 122.4]],
        [[128, 138.6]],
        [[176.8, 116.6]],
      ],
      d = [
        [0.3, 1, 1],
        [-19, 2, 1],
        [19, 9, 1],
        [-8, -21.9, 1],
        [-3, 16.9, 2],
        [19.8, -6, 0],
        [4, 17.8, 2],
        [10, 19.6, 0],
        [12, -22, 0],
        [19.4, 30, 2],
        [-14, 38.9, 1],
        [-3, 63.4, 1],
        [9, 33.2, 0],
        [13, 63.2, 0],
        [-19.4, 44, 3],
        [34, 32.9, 0],
        [-40, 39.1, 1],
        [46, 63.4, 0],
        [58.8, 44, 1],
        [-78, 47, 1],
        [10, 112.6, 1],
        [-30, 59.7, 1],
        [30, 35, 1],
        [12, 37, 1],
        [-8, 135.2, 1],
        [22, 140.8, 1],
        [-46, 80, 1],
        [-20, 138, 1],
        [-90, 60, 1],
        [-118, 54.4, 1],
        [-110, 39.2, 1],
        [-46, 90, 1],
        [33.6, 124, 1],
        [40, -23, 1],
        [48.6, 4, 1],
        [71.2, 20, 1],
        [77, -6, 1],
        [-40, -23, 1],
        [-54, -8, 1],
        [-70, 18, 1],
        [-95.6, 30, 1],
        [-20, 160.9, 1],
        [25, 166.9, 1],
        [-67.2, 146, 1],
        [69.2, 148, 1],
        [-17.4, 76.4, 0, 0.2],
        [-15.6, 76.5, 0, -0.3],
        [-12.4, 76.5, 0, 0],
        [-6.6, 76.3, 0, 0.5],
        [-13, 65, 1],
        [-48, 122.2, 0, 1.4],
        [-39.4, 127, 0, 0.6],
        [-58, 124.7, 1],
        [-52, 128, 1],
        [-88, 16.4, 1],
        [-66, 19.6, 1],
        [-74, 47.2, 1],
        [-79.75, 42.6, 0, PI / 2],
        [-79.8, 41.4, 0, PI / 2 + 0.3],
        [-69.9, 34.8, 0, -1.2],
        [-81.6, 28.6, 0, PI],
        [-81.6, 18.4, 0, PI - 0.3],
        [-80.7, 18.8, 0, PI - 0.4],
        [-65.4, 17.4, 0, PI + 0.4],
        [71.9, -6, 1],
        [78, 5, 1],
        [70.4, 3.6, 1],
        [77.6, 10, 0, PI],
        [72.2, -15.4, 0, 0.3],
        [63.6, 33.3, 0, 0.3],
        [64.5, 33.2, 0, 0.15],
        [60.2, 39.2, 0, 1.1],
        [2.4, 169, 1],
        [-273.0, 4, 5],
        [-265.4, 27, 1],
        [-271.75, 16.6, 0, PI - 0.3],
        [-270.4, 16.8, 0, PI + 0.2],
        [-80, 136, 1],
        [-96, 135.8, 1],
        [-88, 113, 1],
        [-90, 155, 2],
        [-77.4, 136.8, 0, PI],
        [-83, 139.2, 0, 0],
        [-94, 136.8, 0, PI],
        [-99.4, 139.2, 0, 0],
        [-90.9, 145.1, 0, 0],
        [-90.9, 148.9, 0, PI],
        [30, 267.4, 1], [0.8, 300, 1], [-2.4, 290, 0], [20, 331.4, 0], [-20, 345.8, 1], [-49, 310, 3], [26.2, 320, 1], [31.4, 315, 1], [58.6, 299, 6], [1, 252, 1],
        [-33.6, 312.4, 0, PI], [28.4, 297.2, 0, PI], [52.8, 300.4, 0, 0.4], [-29.6, 332.6, 0, 0], [-31, 292.4, 0, PI],
        [-95.4, 280, 1], [-114.6, 280, 3], [-90, 310, 1], [-80, 296, 1], [-97.3, 279.4, 0, -PI / 2], [-109.2, 309, 0, -0.9], [-107.4, 315.6, 0, 1.4], [-96.6, 328.6, 0, -PI / 2],
        [-30, 364.3, 1], [36, 365, 1], [-20, 379.3, 1], [0, 390, 1], [-10, 405.2, 1], [19.4, 363.4, 0, 0.6], [31.4, 364, 0, -0.5], [-17.9, 381.4, 0, PI / 2], [-14.9, 381.4, 0, -PI / 2],
        [110, 31.6, 1],
        [160, 31.4, 1],
        [95, 42.6, 1],
        [100, 63.2, 1],
        [150, 63.2, 1],
        [130, 53.2, 1],
        [174, 46, 1],
        [156.2, 70, 1],
        [134, 74, 1],
        [124.2, 71, 0, -1.6],
        [172.4, 49.6, 0, 1.2],
        [171.2, 33, 0, 0.4],
        [-30, 185, 1],
        [10, 199.6, 1],
        [-42.2, 176, 1],
        [44.4, 180, 1],
        [7.2, 180, 1],
        [-63.2, 190, 1],
        [69, 186, 1],
        [3.4, 204, 0, 0.3],
        [485.2, 140, 1],
        [501.6, 105, 1],
        [485, 107.3, 1],
        [490, 125, 1],
        [492.8, 150, 1],
        [495.2, 142, 1],
        [491, 130, 1],
        [490, 87.9, 1],
        [486.3, 112.6, 0, -1.57],
        [485.8, 115.8, 0, -1.8],
        [502.4, 102, 0, 1.57],
        [480.2, 106.1, 0, 2.64],
        [474.8, 107.9, 0, 0],
        [502.6, 138.7, 0, 1.57],
        [502.7, 136.4, 0, 1.2],
        [477.6, 125.4, 0, 0.1],
        [496, 122.4, 0, 3.44],
        [494, 123.4, 0, 1.2],
        [490.6, 155.6, 0, 0],
        [71, -30, 1], [66, -36, 2], [48.6, -40, 1], [50, -50.2, 1], [70, -27.6, 1],
        [45.1, -50.7, 0, 0.4], [45.7, -49.7, 0, 3.5], [54.7, -49.3, 0, 3.0], [63.4, -45.6, 0, 1.5], [71, -37.9, 0, 3.4], [70.9, -54.2, 0, 3.14], [71.2, 65.1, 0, 0], [76.6, 65.2, 0, 0], [79.2, 65.1, 0, 0.2], [80.3, 65.2, 0, -0.2],
        [120, 101.4, 1],
        [150, 107.6, 1],
        [132, 105, 1],
        [156.2, 94, 1],
        [134, 94, 1],
        [142, 116, 1],
        [141, 124, 1],
        [107, 118, 1],
        [140, 140.2, 1],
        [160, 139.6, 1],
        [177.8, 128, 1],
        [187.2, 124, 1],
        [158.6, 105.4, 0, 2.9],
        [143.4, 122.4, 0, 1.3],
        [128, 138.6, 0, -0.6],
        [176.8, 116.6, 0, 2.6],
      ],
      LATER = 70, // the last ones came later: the woman of the boat is one of those before them
      lanes = { 10: 2.9, 12: 2.7, 21: 1.25, 22: 1.1, 23: 1.05, 25: 0.4, 27: 1.05, 28: 1.25, 35: 0.3, 36: 0.3, 43: 1.1 }, // how far to the right of their line they keep
      riders = { 37: "yellow", 43: "blue", 21: "blue", 22: "yellow", 23: "blue", 27: "yellow", 28: "blue", 31: "yellow" };
    // the ways above are written on the old ground: here they go to where the place stands now. Whoever has lost his way walks in',    // an ordinary street instead, and more people come to those streets (they go before the policeman, who stays the last one)
    {
      let free = streetWalks();
      m.forEach((w, k) => { let q = newRoute(w, d[k]) || free.shift(); ((m[k] = q.way), (d[k] = q.start)); });
      // visitors of the lake, the temple and the big square (38-yu), on the old ground too
      let more = [...[...YUWALKS, ...TTWALKS, ...NJWALKS].map(([w, ...s]) => newRoute(w, s)), ...free.slice(0, 30)];
      (m.splice(-1, 0, ...more.map((q) => q.way)), d.splice(-1, 0, ...more.map((q) => q.start)), (LATER += more.length));
    }
    for (let P in BIKE_COLORS) bikeGeo[P] = recolor(BUILT.bike, BIKE_COLORS[P]);
    ((bikeGeo.loan = scootGeo("#3A8AD8", "#F6C21E")), (bikeGeo.mine = scootGeo("#E8322E")));
    startTraffic();
    for (let P of BIKES) ((P.g = add(bikeGeo[P.color], voxMat, P.x, 0, P.z, P.r, { nr: 1 })));
    for (let [g, x, z, r] of wantDoors()) { let [X, Z] = T(x, z); add(g, voxMat, X, 0, Z, r); }
    (m.forEach((P, D) => {
      let kind = D === m.length - 1 ? CROWD.length : D % CROWD.length, // the last one: the traffic policeman
        W = CROWD[kind] || TRAFFICMAN,
        ee = new THREE.Group(),
        oe = {},
        me = h[W.hair],
        $ = (o[kind] ||= { m: {}, w: null }),
        le = (Ae, gt, H) => add(($.m[H] ||= recolor(Ae, gt)), voxMat, 0, 0, 0, 0, { to: ee, nc: 1, nr: 1 });
      ((oe.head = le(me.head.geometry, W.head, 0)),
        (oe.shut = le(me.shut.geometry, W.head, 1)),
        (oe.body = le(l.body.geometry, W.body, 2)),
        (oe.legs = le(l.legs.geometry, legTint(W.leg), 3)),
        (oe.armR = le(l.armR.geometry, armTint(W.arm), 4)),
        (oe.armL = le(l.armL.geometry, armTint(W.arm), 5)),
        (oe.shut.visible = !1),
        (ee.P = oe),
        (ee.ph = D * 1.3 + 3));
      let [pe, Ee, ue] = d[D];
      (ee.position.set(pe, 0, Ee),
        (ee.rotation.y = d[D][3] ?? (D % 2 ? 0 : PI)),
        scene.add(ee),
        (FOLK["p" + D] = ee),
        r($, ee, W, {
          route: P,
          at: ue,
          v: riders[D] ? 6 + (D % 3) * 0.5 : [0.95, 0.8, 0.62, 0.72, 0.88, 0.8, 1, 0.66, 0.75, 0.84, 0.7, 0.62, 0.9, 0.78, 0.92][D % 15],
          lane: lanes[D] ? lanes[D] : riders[D] ? 0.7 : [0.45, 0.7, 1.1, 0.6, 0.4, 0.8, 0.25, 0.5, 1.1, 0.6, 1, 0.4, 0.5, 0.4, 0.4][D % 15],
          rest: riders[D] ? 0 : P.length < 4 ? 1.2 : 0,
          wheels: riders[D] ? 1 : 0,
          kind: { lin: "boy", uncle: "man", girl: "girl", clerk: "girl", auntie: "woman", guard: "man" }[W.hair],
        }));
      if (riders[D]) add(bikeGeo[riders[D]], voxMat, 0, -0.3, 0, -Math.PI / 2, { to: ee, nr: 1 });
    }),
      boatWoman(FOLK["p" + m.findLastIndex((P, D) => D < m.length - LATER && CROWD[D % CROWD.length].hair === "auntie")], add),
      // the people of the red box; they wait far outside the town until they are needed
      Object.entries(BX_LOOKS).forEach(([P, W], D) => {
        let ee = new THREE.Group(),
          oe = {},
          me = h[W.hair],
          le = (Ae, gt) => add(recolor(Ae, gt), voxMat, 0, 0, 0, 0, { to: ee, nr: 1 });
        ((oe.head = le(me.head.geometry, W.head)), (oe.shut = le(me.shut.geometry, W.head)), (oe.body = le(l.body.geometry, W.body)), (oe.legs = le(l.legs.geometry, legTint(W.leg))), (oe.armR = le(l.armR.geometry, armTint(W.arm))), (oe.armL = le(l.armL.geometry, armTint(W.arm))));
        if (W.cap) {
        let q = (oe.head.geometry.computeBoundingBox(), oe.head.geometry.boundingBox),
          cap = (w, y, d, z, c, up = 0.01) => { for (let m of [oe.head, oe.shut]) add(new THREE.BoxGeometry(w, y, d), flat(c), (q.min.x + q.max.x) / 2, q.max.y + up, (q.min.z + q.max.z) / 2 + z, 0, { to: m, nr: 1 }); };
        let [cw, cd] = [q.max.x - q.min.x, q.max.z - q.min.z];
        // a child's cap is round and sits down over the hair; a guard's is flat
        if (W.brim) (cap(cw * 0.94, 0.12, cd * 0.94, 0, W.cap, -0.07), cap(cw * 0.8, 0.07, cd * 0.8, 0, W.cap, 0.02), cap(cw * 0.52, 0.05, cd * 0.52, 0, W.cap, 0.075), cap(cw * 0.62, 0.035, 0.17, cd / 2 + 0.03, W.brim, -0.11));
        else (cap(q.max.x - q.min.x + 0.03, 0.13, q.max.z - q.min.z + 0.03, 0, W.cap), cap((q.max.x - q.min.x) * 0.8, 0.04, 0.16, (q.max.z - q.min.z) / 2 + 0.05, W.brim || "#0E1424"));
      }
      ((oe.shut.visible = !1), (ee.P = oe), (ee.ph = D * 0.9 + 1), ee.scale.setScalar(W.small || 1), ee.position.set(-300 - D * 3, 0, 0), scene.add(ee), (FOLK[P] = ee));
        r({}, ee, W, { id: P, path: [], stay: 1, lane: 0 });
      }),
      (REDBOX = add(alone({ item: "redbox" }), voxMat, 0, 0.17, 0, 0.4, { nr: 1 })),
      (REDBOX.visible = !1),
      [0, 1, 2, 3, 4].forEach((P) => {
        let D = new THREE.Group(),
          W = {},
          ee = FOLK.monk.P;
        for (let $ in ee) W[$] = add(ee[$].geometry, voxMat, 0, 0, 0, 0, { to: D, nc: 1, nr: 1 });
        ((W.shut.visible = !1), (D.P = W), (D.ph = P * 2 + 1));
        let oe = LOOKS.monk,
          me = P > 3 ? [[14.6, 308], [40, 308]] : P > 2 ? [[-42, 324], [-26, 324]] : P > 1 ? [[-34.6, -6.5], [-46.2, -6.5]] : [
            [-14.4, -3.4],
            [-14.4, -9.6],
            [-10.9, -9.6],
            [-10.9, -4.4],
          ];
        (D.position.set(...(P > 3 ? [22, 0, 308] : P > 2 ? [-38, 0, 324] : P > 1 ? [-37, 0, -6.5] : P ? [-10.9, 0, -8] : [-14.4, 0, -4])),
          scene.add(D),
          (FOLK["m" + P] = D),
          r((o.monk ||= { m: {}, w: null }), D, { leg: oe.legs, arm: ["#DE9232", "#A85E1A"] }, { route: me, at: P === 1 ? 3 : 1, v: 0.5, lane: 0 }));
      }));
    {
      let P = makeDog({ vox: vox, M: (D) => shader({ ...D, keep: 1 }), add: add, sc: scene });
      ((P.blob = n(0.6)),
        P.blob.scale.set(0.55, 1.25, 1),
        (DOUDOU = { d: P, w: walkers[0], rope: add(new THREE.BoxGeometry(0.014, 0.014, 1), flat("#C8323A"), 0, 0, 0, 0, { nc: 1, nr: 1 }) }));
    }
    arrow = add(
      vox(
        (P, D, W) => {
          let ee = Math.max(Math.abs(P), Math.abs(W));
          return D < 9 ? (ee < 3 ? (D < 1 ? "#FCE9A0" : "#F6D266") : 0) : ee < 8 - (D - 9) ? (D < 10 ? "#FCE9A0" : "#E8B850") : 0;
        },
        [-8, 8],
        [0, 17],
        [-8, 8],
        6,
        { base: 17, s: 2.3 },
      ),
      shader({ glow: 1, keep: 1, lamp: 1 }),
      1.12,
      1.98,
      -1.2,
      0,
      { nc: 1, nr: 1 },
    );
    // a small arrow over Lin's head, so you see at once who you are (flat, and turned to the lens in draw)
    youArrow = add(
      vox(
        (x, y, z) => {
          if (z) return 0;
          let on = (x, y) => y >= 0 && y < 7 && Math.abs(x) <= (7 - y) >> 1; // y counts downwards
          if (on(x, y)) return y < 2 ? "#FCE9A0" : "#F6D266";
          for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (on(x + a, y + b)) return "#4A160E";
          return 0;
        },
        [-8, 8],
        [-1, 8],
        [-1, 1],
        6,
        { base: 0, s: 2 },
      ),
      shader({ glow: 1, keep: 1, lamp: 1, top: 1 }),
      0, 0, 0, 0,
      { nc: 1, nr: 1 },
    );
    navSign();
    makeBall();
    let p = () => {
      let P = devicePixelRatio || 1,
        D = P < 2 ? P * 2 : 2;
      size(Math.round(canvas.clientWidth * D), Math.round(canvas.clientHeight * D));
    };
    for (let P in FOLK) P !== "lin" && !FOLK[P].walk && STILL.push(FOLK[P].position);
    for (let P of SPOTS)
      rings.push({
        p: P,
        m: [0, 1, 2].map((D) =>
          add(plane("ring" + D, P.inn ? 0.75 : 1.1, P.inn ? 0.75 : 1.1, { fit: 1 }), mat("ring" + D, { glow: 1, keep: 1, cut: 1 }), 0, 0.024, 0, 0, { rx: -PI / 2, nc: 1, nr: 1 }),
        ),
      });
    for (let P = 0; P < 7; P++) vd.push(add(new THREE.BoxGeometry(0.085, 0.085, 0.085), flat(P % 2 ? "#E8E4DE" : "#F6F2EC", { glow: 1 }), 0, 1, 0, 0.6, { nc: 1, nr: 1 }));
    (drawMaps(), p(), addEventListener("resize", p), (S.at = [0, 2, 0]), (S.rang = -99), Q.eye && (([EYE.el, EYE.zoom] = Q.eye), Object.assign(S, EYE)), mode("third"), guide());
    for (let P of ["tee", "pants"]) Q.wear[P] && !Q.own.some((D) => D.cloth === P && D.color === Q.wear[P]) && Q.own.push({ cloth: P, color: Q.wear[P] });
    {
      let P = HOME.li.x;
      add(nm(), voxMat, P - 0.34, 0.73, -0.62, 0.4, { nc: 1, nr: 1 });
      for (let [D, W] of [
        ["green", "#A8B850"],
        ["black", "#8E3A1E"],
        ["water", "#D8ECF2"],
      ])
        ((lr[D] = add(jc(W), voxMat, P + 0.16, 0.73, -0.24, 0, { nc: 1, nr: 1 })), (lr[D].visible = !1));
      add(jc("#A8B850"), voxMat, P + 0.34, 0.73, -0.85, 0, { nc: 1, nr: 1 });
    }
    {
      let P = HOME.lin.x,
        D = (me) =>
          vox(
            ($, le, pe) => (Math.abs(pe) > 1 ? 0 : le < 5 || Math.hypot($, le - 5) > 5 ? (Math.hypot($, le - 9) < 2.6 ? "#F6CC6C" : "#D8322E") : le === 5 ? "#8E1E1A" : "#E8483C"),
            [-7, 7],
            [0, 20],
            [-1, 1],
            6,
            { base: 20, s: 1.5 },
          ),
        W = D();
      for (let me = 0; me < 5; me++) vg.push(add(W, shader({ glow: 1, keep: 1 }), 0, 0.6, 0, 0, { nc: 1, nr: 1 }));
      PETS.cat = add(LOOSE.cat, voxMat, P - 2.1, 0.56, -0.75, 0.9, { nc: 1, nr: 1 });
      let ee = "#8CD0E8",
        oe = vox(
          (me, $, le) => {
            let pe = Math.abs(me) > 12 || Math.abs(le) > 6;
            if ($ < 2) return "#E8D8A0";
            if ($ > 15) return pe ? "#5E3A24" : 0;
            if (pe) return Math.abs(me) > 12 && Math.abs(le) > 6 ? "#5E3A24" : 0;
            if (le < -5) return $ > 13 || (me * 7 + $ * 3) % 23 === 0 ? "#D8F2FA" : ee;
            let Ee = (ue, Ae, gt, H) =>
              Math.hypot((me - ue) / 2.6, ($ - Ae) / 1.7, (le - gt) / 1.4) < 1 || (Math.abs(me - ue + 3.4) < 1 && Math.abs($ - Ae) < 2 && Math.abs(le - gt) < 1) ? H : 0;
            return Ee(5, 10, 2, "#F0782E") || Ee(-4, 6, 3, "#F6C64A") || Ee(0, 12, -1, "#E8485A") || ((me === -9 || me === 9) && $ < 9 && Math.abs(le) < 2 ? "#3E9A5A" : 0);
          },
          [-13, 13],
          [0, 17],
          [-7, 7],
          6,
          { base: 17, s: 1.7 },
        );
      ((PETS.tank = add(oe, voxMat, P + 1.2, 1.77, -2.26, 0, { nc: 1, nr: 1 })),
        (PETS.pup = makeDog({ vox: vox, M: (me) => shader({ ...me, keep: 1 }), add: add, sc: scene })),
        PETS.pup.G.scale.setScalar(0.72),
        (PETS.pup.blob = n(0.45)),
        PETS.pup.blob.scale.set(0.4, 0.85, 1),
        hideEnvelopes(),
        pets());
    }
    (showShelf(), await carry(), dress());
    let LOOKABLE = () => /^(third|first|ride|view)$/.test(S.mode),
      WALKABLE = () => /^(third|first)$/.test(S.mode),
      x = (S.hands = new Map()),
      C = 0,
      E = 0,
      I = 46,
      v = 104,
      y = 0,
      w = 0,
      tap = null,
      L = () => {
        ((stick.id = null), (stick.fx = void 0), (stick.push = 0), (y = 0));
      },
      b = () => [...x.values()],
      R = () => {
        S.mode === "third" && !WIDE.on && ((EYE.el = S.el), (EYE.zoom = S.zoom), clearTimeout(R.t), (R.t = setTimeout(() => ((Q.eye = [EYE.el, EYE.zoom]), save()), 700)));
      };
    (canvas.addEventListener("contextmenu", (P) => P.preventDefault()),
      canvas.addEventListener("pointerdown", (P) => {
        tap = x.size ? null : { x: P.clientX, y: P.clientY, t: P.timeStamp, v: P.button };
        (wakeAudio(),
          LOOKABLE() &&
            (canvas.setPointerCapture(P.pointerId),
            x.set(P.pointerId, [P.clientX, P.clientY]),
            (C = 0),
            x.size === 1 && P.button === 0 && WALKABLE() ? ((stick.id = P.pointerId), (stick.fx = stick.ox = P.clientX), (stick.fy = stick.oy = P.clientY), (stick.push = y = 0), (w = P.timeStamp)) : L()));
      }),
      canvas.addEventListener("pointermove", (P) => {
        let D = x.get(P.pointerId);
        if (!D) return;
        let W = P.clientX,
          ee = P.clientY,
          oe = W - D[0],
          me = ee - D[1];
        if ((x.set(P.pointerId, [W, ee]), P.pointerId === stick.id)) {
          ((stick.fx = W), (stick.fy = ee), tap && Math.hypot(W - tap.x, ee - tap.y) > 12 && (tap = null));
          let pe = W - stick.ox,
            Ee = ee - stick.oy,
            ue = Math.hypot(pe, Ee);
          ue > v && ((stick.ox += pe * (1 - v / ue)), (stick.oy += Ee * (1 - v / ue)));
          let Ae = clamp(P.timeStamp - w, 4, 60);
          ((w = P.timeStamp), (y += (Math.hypot(oe, me) / Ae - y) * Math.min(1, Ae / 14)));
          // a finger about 2 cm from where it came down is a full run
          let gt = clamp((ue - 52) / 22, 0, 1),
            H = clamp((y - 0.28) / 0.5, 0, 1);
          stick.push = ue < I * 0.7 ? 0 : Math.max(stick.push * (ue < I ? 0.8 : 1), gt, H);
          return;
        }
        if ((x.size === 1 && P.pointerType !== "mouse" && WALKABLE()) || !LOOKABLE()) return;
        let $ = x.size > 1 ? 0.5 : 1,
          le = S.mode === "first" ? -1.3 : S.mode === "view" ? -0.4 : -1.1;
        S.look_ = 0.8;
        if (((S.yaw -= oe * 0.0085 * $), S.mode === "third" && RC.room ? roomFingers(me * $, 1) : S.mode === "third" && WIDE.on ? (S.el = clamp(S.el + me * 0.0072 * $, 0.02, 1.54)) : S.mode === "third" && !S.boat && !S.home ? lookFingers(me * 0.0072 * $) : (S.el = clamp(S.el + me * 0.0072 * $, le, S.mode === "first" ? 1.3 : 1.54)), x.size > 1)) {
          let [pe, Ee] = b(),
            ue = Math.hypot(pe[0] - Ee[0], pe[1] - Ee[1]),
            q = S.pinch;
          // Two fingers slide: look. Twist: turn round. Only a real pinch zooms
          let a = Math.atan2(Ee[1] - pe[1], Ee[0] - pe[0]);
          C || (q = S.pinch = { from: ue, on: 0, x: 0, y: 0, a, turned: 0, twist: 0 });
          let da = angle(a - q.a);
          q.a = a;
          ((q.x += oe / 2), (q.y += me / 2));
          q.turned += da;
          // a twist: the fingers go round each other more than they slide together. The view turns with them, and more
          // than they do, so a small turn of the hand is enough
          !q.twist && Math.abs(q.turned) > 0.07 && (Math.abs(q.turned) * q.from) / 2 > Math.hypot(q.x, q.y) * 0.8 && Math.abs(q.turned) * q.from > Math.abs(ue - q.from) && (q.twist = 1);
          q.twist && ue > 40 && (S.yaw += da * 1.7);
          !q.on && !q.twist && Math.abs(ue - q.from) > Math.max(26, Math.hypot(q.x, q.y) * 0.9) && ((q.on = 1), (C = ue));
          q.on && S.mode === "third" && zoomBy(C / ue);
          C = ue;
        }
        R();
      }));
    for (let P of ["pointerup", "pointercancel"])
      canvas.addEventListener(P, (D) => {
        // a touch that did not slide, however long (slow phones stretch it): with the ball in his hands it is a shot
        let q = tap;
        ((tap = null), q && P === "pointerup" && !q.v && Math.hypot(D.clientX - q.x, D.clientY - q.y) < 12 && shootBall());
        (D.pointerId === stick.id && L(), x.delete(D.pointerId), (C = 0));
      });
    canvas.addEventListener(
      "wheel",
      (P) => {
        (P.preventDefault(), S.mode === "third" ? zoomBy(Math.exp(P.deltaY * 0.001)) : (S.zoom = clamp(S.zoom * Math.exp(P.deltaY * 0.001), 0.5, 5)), R());
      },
      { passive: !1 },
    );
    let k = { ArrowUp: "u", KeyW: "u", ArrowDown: "d", KeyS: "d", ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r" };
    (addEventListener("keydown", (P) => {
      keys.run = P.shiftKey ? 1 : 0;
      let D = k[P.code];
      D
        ? (S.mode === "third" || S.mode === "first") && (P.preventDefault(), (keys[D] = 1), wakeAudio())
        : P.code === "KeyV" && (S.mode === "third" || S.mode === "first")
          ? z()
          : P.code === "Escape" && S.mode === "talk"
            ? leave()
            : P.code === "Escape" && /log|map|look/.test(S.mode)
              ? onward()
              : (P.code === "KeyB" && S.bike) ? getOff() : (P.code === "KeyE" || (P.code === "Enter" && document.activeElement?.tagName !== "BUTTON")) && S.near
                ? meet(S.near)
                : P.code === "KeyP" && /third|first/.test(S.mode) ? (S.ring ? answerIt() : openPhone()) : P.code === "KeyM" && /third|first/.test(S.mode) ? openMap() : P.code === "KeyF" ? eatNow() : P.code === "Space" && document.activeElement?.tagName !== "BUTTON" && !P.repeat && shootBall();
    }),
      addEventListener("keyup", (P) => {
        keys.run = P.shiftKey ? 1 : 0;
        let D = k[P.code];
        D && (keys[D] = 0);
      }),
      addEventListener("blur", () => {
        for (let P in keys) keys[P] = 0;
      }));
    let tuneRow = () => {
      (el("#tune").setAttribute("aria-checked", !Q.still), (el("#tune em").textContent = Q.still ? "Off" : "On"));
    };
    (tuneRow(),
      (el("#tune").onclick = () => {
        (wakeAudio(), (Q.still = Q.still ? 0 : 1), save(), tuneRow());
      }),
      document.addEventListener("visibilitychange", () => {
        AC && (document.hidden ? AC.suspend() : AC.resume());
        document.hidden && keepSpot();
      }),
      addEventListener("pagehide", keepSpot),
      (el("#leave").onclick = leave),
      (el("#shut2").onclick = onward),
      (el("#more").onclick = openLog),
      (el("#close").onclick = () => (el("#avatar").hidden ? onward() : el("#shut4").onclick())),
      (el("#bar nav").onclick = (P) => {
        let D = P.target.closest("button")?.dataset.p;
        D && D !== document.body.dataset.panel && openTab(D);
      }),
      (el("#act").onclick = () => {
        (wakeAudio(), S.near && meet(S.near));
      }),
      (el("#cell").onclick = () => (wakeAudio(), S.ring ? answerIt() : openPhone())),
      (el("#take").onclick = answerIt),
      (el("#drop").onclick = missIt),
      (el("#phone").onclick = phoneTap),
      (el("#shut5").onclick = onward),
      badge(),
      (el("#eat").onclick = () => (wakeAudio(), eatNow())),
      (el("#ok").onclick = () => {
        (wakeAudio(), ((Q.intro = 1), (Q.news = 0), save()), onward());
        let f = S.after;
        ((S.after = null), f && f());
      }),
      (el("#way").onclick = openMap),
      mapHands(),
      (el("#goal").onclick = () => /third|first/.test(S.mode) && openLog()));
    {
      let P = () => document.querySelectorAll("#hsk button").forEach((D) => D.setAttribute("aria-pressed", +D.dataset.h === Q.hsk));
      ((el("#hsk").onclick = (D) => {
        let W = D.target.closest("button");
        W && ((Q.hsk = +W.dataset.h), save(), P());
      }),
        P());
    }
    {
      let P = () => document.querySelectorAll("#when button").forEach((D) => D.setAttribute("aria-pressed", D.dataset.w === Q.when));
      ((el("#when").onclick = (D) => {
        let W = D.target.closest("button");
        // back to "by itself" goes on from what it looks like now
        W && ((Q.when = W.dataset.w), Q.when && (Q.tod = Q.when === "night" ? DAY.dark : 0), save(), P());
      }),
        P());
    }
    hud();
    el("#pov").onclick = (P) => {
      let v = P.target.closest("button")?.dataset.v;
      if (!v || S.bike) return;
      // the street comes back in this view when the menu is closed
      ((S.last = v), v === "third" && (S.d = 3.4 * EYE.zoom), eyesLabel(), povShow());
    };
    let z = () => {
      if (/ride|view/.test(S.mode)) return void (S.skip = 1);
      if (S.bike) return getOff();
      let P = S.mode === "first";
      ((S.mode = document.body.dataset.mode = S.last = P ? "third" : "first"),
        eyesLabel(),
        Object.assign(S, P ? EYE : { el: 0.1 }),
        P && (S.d = 3.4 * EYE.zoom));
    };
    // "Get off" waits until the finger is up: it goes away at once, and the same tap would press what lies under it
    let held = 0;
    ((el("#eyes").onpointerdown = () => {
      el("#eyes").dataset.on ? (held = 1) : z();
    }),
      (el("#eyes").onclick = (P) => {
        (held || !P.detail) && z();
        held = 0;
      }),
      scene.traverse((P) => {
        P.isMesh && ((P.was = P.visible), (P.visible = !0), (P.frustumCulled = !1));
      }),
      size(64, 64));
    {
      let P = S.mode;
      (cityLayers(),
        draw(0),
        HIDE.all(),
        cam.layers.enableAll(),
        scene.traverse((D) => {
          D.isMesh && (D.visible = !0);
        }),
        gl.setRenderTarget(SCREEN),
        gl.render(scene, cam),
        gl.setRenderTarget(null),
        (S.mode = P),
        (cam.layers.mask = cityMask(0)));
    }
    (scene.traverse((P) => {
      P.isMesh && ((P.visible = P.was), (P.frustumCulled = !0));
    }),
      p(),
      (window.G = Object.assign(API, {
        tint: recolor,
        pets: pets,
        toChinese: toChinese,
        understand: understand,
        answer: answer,
        helper: helper,
        NPC: NPC,
        NOUNS: NOUNS,
        LEVELS: LEVELS,
        nowStep: nowStep,
        did: did,
        BIKES: BIKES,
        cars: CARS,
        lights: LIGHTS,
        routes: ROUTES,
        carFree: carFree,
        STILL: STILL,
        hoops: { BALL, COURT, shoot: shootBall, step: stepHoops },
        ferry: ferry,
        getOff: getOff,
        openLog: openLog,
        avatar: avatar,
        checkLevel: checkLevel,
        LINES: LINES,
        STOCK: STOCK,
        near: () => S.near,
        spots: SPOTS,
        INSIDE: INSIDE,
        scene: scene,
        FOLK: FOLK,
        SOLIDS: SOLIDS,
        night: NIGHT,
        gl: gl,
        HOMEY: PETS,
        lvl: perk,
        onward: onward,
        enter: enter,
        goOut: goOut,
        carry: carry,
        cam: cam,
        clearAir: clearAir,
        sees: () =>
          [1.4, 0.9, 0.45].every((P) => {
            let D = cam.position;
            for (let W = 0.04; W < 0.97; W += 0.02) if (!clearAir(D.x + (S.x - D.x) * W, D.y + (P - D.y) * W, D.z + (S.z - D.z) * W, 0)) return !1;
            return !0;
          }),
        lookUp: lookUp,
        DICT: DICT,
        alone: alone,
        HOME: HOME,
        tune: TUNE,
        stick: stick,
        EYE: EYE,
        ac: () => AC,
        Q: Q,
        PEOPLE: SPOTS,
        walkers: walkers,
        folk: FOLK,
        target: target,
        nav: NAV,
        home: HOME, pier: PIER, ways: m,
        way: { navStart, navRun, navPath, navLength, kerbFor, placeOf, CABTO },
        taxi: TAXI,
        nearTaxi: nearTaxi,
        bans: NOBIKE,
        test: test,
        log: openLog,
        meet: meet,
        save: save,
        S: S,
        R: gl,
        sc: scene,
        size: size,
        draw: draw,
        step: step,
        air: air,
        walkable: walkable, temple: { step: jaStep, JA, F: JAF, NO: JANO },
        clear: clear,
        map: openMap,
        pin: { tap: tapMap, goal: pinGoal, spot: pinSpot, set: pinSet, MAP },
        go: goTo,
        land: land,
        PLACES: PLACES,
        CUT: CUT,
        view: { deck, spans: SPANS, arm: ARM, halls: HALLS, wide: WIDE, cutBy: CUTBY, zoomBy, rc: RC, rooms: ROOMS, gone: TREEGONE, hide: HIDE, air: AIRMAP, freeWay, lookFingers, hiddenFrom, talkSide, tex: Vs, SCREEN, trains: () => [TRAIN, TRAIN2, SU.train] },
        dress: dress,
        phone: { STORY, open: openPhone, dial, text, ring: ringUp, answer: answerIt, miss: missIt, due, shoot, at: AT, target: phTarget, go: phGo, clockText },
        heat: { start: startHeat, end: endHeat, sees, text: heatText, place: copPlace },
        cr: { start: crStart, give: crGive, end: crEnd, target: crTarget, shop: crShop, TO: CR_TO },
        want: { SELL, haggle, zhNum, passNow, dark, WHISPER, SECRET, enter, own: ownsIt },
        tw: { TW, step: phStep, peek, call: twCall, at: TWIN_AT },
        solid: SOLIDS,
        box: { RB, PHONES, TAIL, SUSPECTS, ringing, step: bxStep, target: bxTarget, eat: eatNow, spare, snack },
        pause: (P) => {
          U = P;
        },
      })));
    let U = !1;
    try {
      ((AC = new (window.AudioContext || window.webkitAudioContext)()), loadSong(Q.su2 ? 1 : 0));
    } catch {}
    sellersHere();
    (Q.intro ? (backToSpot(), Q.news && welcome()) : opening(), el("#engb").onclick = () => helper.open(el("#eng").hidden), el("#speak2").onclick = helper.hear, el("#go2").onclick = helper.go, (el("#ask2").onkeydown = (P) => { P.stopPropagation(); P.key === "Enter" && helper.go(); }), eyesLabel(), document.body.classList.add("ready"), (window.READY = 1));
    let j = performance.now();
    window.F = [];
    let B = 0;
    (function P(D) {
      requestAnimationFrame(P);
      let W = B ? D - B : 16;
      (B && F.push(W),
        F.length > 400 && F.shift(),
        (B = D),
        !U && !document.hidden && (step(Math.min(0.05, W / 1e3)), draw((performance.now() - j) / 1e3), envelopes((performance.now() - j) / 1e3), stepMusic()));
    })(0);
  } catch (i) {
    (console.error(i), (el("#load").textContent = "The alley could not load in this browser. Open this file in Chrome on your computer."), (window.READY = 2));
  }
})();
