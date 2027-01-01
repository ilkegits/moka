// Between Shanghai and Suzhou: the train there and back, and what changes with the city: what is drawn, the map and the music.
// Only one city is drawn at a time. Everything that belongs to Shanghai is on layer 1, Suzhou is on layer 2, and what is always
// needed (you, the sky, the rooms, the arrow) stays on layer 0.
var CITY = { now: null, maps: [], areas: [{ x0: -168, x1: 316, z0: -450, z1: 210 }, { x0: -137, x1: 79, z0: 223, z1: 420 }] },
  cityMask = (su) => 1 | (su ? 4 : 2),
  cityLayers = () => {
    let keep = new Set(),
      c = new THREE.Vector3();
    for (let g of [FOLK.lin, HANDS, arrow, youArrow, NAV.sign, zd, CLOUDS, ...vd, ...rings.flatMap((r) => r.m)]) g?.traverse?.((m) => keep.add(m));
    scene.updateMatrixWorld(!0);
    scene.traverse((m) => {
      if (!m.isMesh || keep.has(m)) return;
      m.geometry.boundingBox || m.geometry.computeBoundingBox();
      m.geometry.boundingBox.getCenter(c).applyMatrix4(m.matrixWorld);
      inRooms(c.x, c.z) || m.layers.set(c.z > SU.from ? 2 : 1);
    });
  },
  // the rooms stand far in the east: they do not belong on the map
  roomMeshes = () => {
    let out = [], c = new THREE.Vector3();
    scene.updateMatrixWorld(!0);
    scene.traverse((m) => {
      if (!m.isMesh) return;
      m.geometry.boundingBox || m.geometry.computeBoundingBox();
      m.geometry.boundingBox.getCenter(c).applyMatrix4(m.matrixWorld);
      inRooms(c.x, c.z) && out.push(m);
    });
    return out;
  },
  // both maps are drawn once, when the game starts
  drawMaps = () => {
    CITY.areas.forEach((a, k) => {
      (Object.assign(MAP, a), drawMap(k));
      let c = document.createElement("canvas"),
        s = el("#map canvas");
      ((c.width = s.width), (c.height = s.height), c.getContext("2d").drawImage(s, 0, 0), (CITY.maps[k] = c));
    });
    showCity(0);
  },
  showCity = (k) => {
    let s = el("#map canvas"),
      c = CITY.maps[k];
    (Object.assign(MAP, CITY.areas[k]), (el("#sheet").style.aspectRatio = c.width + "/" + c.height), (s.width = c.width), (s.height = c.height), s.getContext("2d").drawImage(c, 0, 0), (MINI.was = ""), (mapWide = k ? 710 : 1840));
  },
  stepCity = (dt, t) => {
    let su = inSu();
    if (su !== CITY.now) {
      ((CITY.now = su), (cam.layers.mask = cityMask(su)), showCity(+su), playSong(+su), (S.sh = ""));
      Q.intro && !!Q.su2 !== su && ((Q.su2 = +su), save());
    }
    if (!su) return;
    for (let b of SU.boats) {
      let l = b.x1 - b.x0,
        u = ((t * b.v) / l) % 2,
        k = u < 1 ? u : 2 - u;
      b.g.position.set(b.x0 + l * k * k * (3 - 2 * k), Math.sin(t * 1.1 + b.v * 9) * 0.03 - 0.62, b.g.position.z);
    }
    for (let q of SU.smoke) {
      let u = (Math.floor(t * 8) / 8 * 0.16 + q.k) % 1;
      (q.m.position.set(q.x + Math.sin(u * 5 + q.k * 6) * 0.25 + u * 0.4, q.y + u * 2.4, q.z), q.m.scale.setScalar((0.6 + u * 1.5) * (u > 0.8 ? (1 - u) * 5 : 1)), (q.m.visible = v3().setFromMatrixPosition(q.m.matrixWorld).distanceTo(cam.position) > (S.d || 0) + 1));
    }
  };
// way: 1 to Suzhou, -1 back to Shanghai. You see the train leave one station and stop at the other
async function cityRide(way) {
  if (noMap() || S.mate) return pop("Not now", "<small>Finish what you are doing first.</small>"), onward();
  let id = ++talkId,
    [out, into] = way > 0 ? [TRAIN2, SU.train] : [SU.train, TRAIN2],
    [ox, oz, ix, iz] = way > 0 ? [272, -272.4, 0, SU.z + 5] : [0, SU.z + 5, 272, -272.4],
    from = way > 0 ? 30 : 20, // how far away it comes into view; the camera has to stay out of the hills
    go = -way, // it leaves Shanghai to the west and Suzhou to the east
    sit = (x, z) => ((S.x = x), (S.z = z)),
    clack = (t) => Math.floor(t * 7) !== S.clack && ((S.clack = Math.floor(t * 7)), noise(0, 180, 0.07, 0.09)),
    leg = (sec, fn) => {
      let t = 0;
      return new Promise((done) => {
        S.sail = (dt) => {
          t += dt;
          if (S.skip || t > sec || id !== talkId) return (S.sail = null), done();
          fn(t);
        };
      });
    };
  (getOff(1), Object.assign(S, { x: ox, z: oz, r: go * (PI / 2), yaw: 1.17, el: 0.12, zoom: 3.5, d: 3.4 * 3.5, v: 0, lie: 0.3, trail: [], boat: 1, rails: 2, skip: 0 }));
  ((TRAIN.position.x = 210), (out.position.x = ox), way > 0 && ((Q.su = 0), save(), TRAIN2.plates.forEach((m) => (m.material = SU.plate))));
  (cut(), mode("ride"), eyesLabel(), note(way > 0 ? "On the train to Suzhou" : "On the train to Shanghai"));
  (loadSong(way > 0 ? 1 : 0), hornSound(), speakOne(way > 0 ? "train_su" : "train_sh", "Voice"));
  await leg(6.4, (t) => {
    let k = Math.max(0, t - 2.2) ** 2 * 1.2;
    ((out.position.x = ox + go * k), sit(ox + go * k, oz), t > 2.2 && clack(t));
  });
  if (id === talkId) {
    // it comes in from the other side and slows down
    ((into.position.x = ix - go * from), sit(ix - go * from, iz), (S.trail = []), cut());
    await leg(5, (t) => {
      let k = Math.max(0, 1 - t / 4.2) ** 2 * from;
      ((into.position.x = ix - go * k), sit(ix - go * k, iz), k > 0.4 && clack(t));
    });
  }
  Object.assign(S, { boat: 0, lie: 0, rails: 0, board: "", skip: 0 });
  SU.train.position.x = 0;
  if (id !== talkId) return;
  way > 0 ? land(3, SU.z + 10.4, PI) : land(272, -263.6, PI / 2); // along the platform: the train would stand between him and the camera
  (eyesLabel(), pop(way > 0 ? "Suzhou" : "Shanghai", way > 0 ? "<small>Two old temples are waiting for you</small>" : "<small>You are back at the railway station</small>"), speakOne(way > 0 ? "su_here" : "sh_here", "Voice"));
}
SPOTS.push({ id: "trainback", say: "Go back to Shanghai", extra: 1, r: 1.7, when: () => inSu(), at: () => [0, SU.z + 9.4], act: () => cityRide(-1) });
