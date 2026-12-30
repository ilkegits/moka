// The rowing boat on the canal of Pingjiang Road (39-suzhou-pingjiang.js): who rows it, and the ride.
// ---- the woman who rows: one of the people of the town with a straw hat and an orange vest (called when the people are made)
function boatWoman(like, add) {
  let g = new THREE.Group(),
    cone = new THREE.ConeGeometry(0.36, 0.24, 12);
  for (let k of ["legs", "body", "armR", "armL", "head"]) { let m = like.P[k]; m && add(m.geometry, m.material, 0, 0, 0, 0, { to: g, nc: 1, nr: 1 }); }
  like.P.head.geometry.computeBoundingBox();
  let top = like.P.head.geometry.boundingBox.max.y;
  (add(cone, flat("#E0BC78"), 0, top + 0.02, 0, 0, { to: g, nc: 1, nr: 1 }), add(new THREE.BoxGeometry(0.4, 0.42, 0.3), flat("#F0742A"), 0, top - 0.76, 0, 0, { to: g, nc: 1, nr: 1 }));
  (g.position.set(0.1, 0.52, -2.35), g.traverse((m) => (m.free = 1)), PJ.boat.add(g), (PJ.woman = g));
}
// ---- on the canal
// is Lin on the bank that only the boat reaches?
var onIsle = () => inSu() && S.x < -106 && S.x > -115 && S.z > SU.z + 75 && S.z < SU.z + 87;
async function boatRide(a, b) {
  let id = ++talkId,
    [p, q] = [PJ.stops[a], PJ.stops[b]],
    dir = q.z > p.z ? 1 : -1,
    B = PJ.boat,
    T = Math.abs(q.z - p.z) / 2.5 + 2,
    t = 0;
  (getOff(1), Object.assign(S, { r: dir > 0 ? 0 : PI, yaw: (dir > 0 ? 0 : PI) + 0.2, el: 0.07, zoom: 1.6, d: 3.4 * 1.6, v: 0, lie: -0.08, trail: [], boat: 1, row: 1, skip: 0 }));
  // the boat's own place is counted from the tracks, like everything in Suzhou
  let put = (k) => {
    let u = k * k * (3 - 2 * k),
      side = (x, w) => (x - PJ.x) * Math.max(0, 1 - w * 6) ** 2; // away from the bank first, along the middle, to the other bank last
    (B.position.set(PJ.x + side(p.x, u) + side(q.x, 1 - u), -0.62 + Math.sin(t * 1.7) * 0.02, p.z + (q.z - p.z) * u), (B.rotation.y = dir > 0 ? 0 : PI));
    Object.assign(S, { x: B.position.x, z: SU.z + B.position.z + dir * 1.55 });
    S.lie = -0.08 - deck(S.x, S.z); // under the bridge, not on it
  };
  (put(0), cut(), mode("ride"), eyesLabel(), note("On the canal", "Slide to look around"));
  await new Promise((done) => {
    S.sail = (dt) => {
      t += dt;
      if (S.skip || t >= T || id !== talkId) return (S.sail = null), done();
      (put(t / T), wavesSound(dt));
      (PJ.oar.rotation.y = Math.sin(t * 2.4) * 0.3);
      PJ.woman && (PJ.woman.rotation.y = Math.sin(t * 2.4) * 0.18);
    };
  });
  Object.assign(S, { boat: 0, lie: 0, row: 0, skip: 0 });
  (B.position.set(q.x, -0.62, q.z), (PJ.at = b));
  if (id !== talkId) return;
  (land(q.land[0], SU.z + q.land[1], q.land[2] + PI), eyesLabel(), b === 1 && pop("The teahouse", "<small>Only a boat comes here</small>"));
}
SPOTS.push(
  { id: "boat1", say: "Get on the boat", extra: 1, r: 1.5, when: () => inSu(), at: () => [-97.9, SU.z + 46], act: () => boatRide(0, 1) },
  { id: "boat3", say: "Get on the boat", extra: 1, r: 1.5, when: () => inSu(), at: () => [-97.9, SU.z + 95], act: () => boatRide(2, 1) },
  { id: "boat2", say: "Row on to the big canal", extra: 1, r: 1.05, when: () => inSu(), at: () => [-106.7, SU.z + 82.2], act: () => boatRide(1, 2) },
  { id: "boat4", say: "Row back to the street", extra: 1, r: 1.05, when: () => inSu(), at: () => [-106.7, SU.z + 79.8], act: () => boatRide(1, 0) },
);
