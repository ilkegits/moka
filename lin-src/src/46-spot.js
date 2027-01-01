// Where you left off (ilkem, 31 December 2026): the game opens on the spot where you last stood. Q.at: [x, z, the way
// he faces, the way you look, the home you are in]. Nothing is noted while you ride, climb or run from somebody, so
// then you come back to where you stood before that.
var SPOT = { wait: 0 },
  keepSpot = () => {
    if (!Q.intro || !/third|first/.test(S.mode) || S.boat || S.rails || S.up || JA.on || S.climb || S.fall || noMap()) return;
    let at = [+S.x.toFixed(2), +S.z.toFixed(2), +S.r.toFixed(2), +S.yaw.toFixed(2), S.home || ""];
    String(at) !== String(Q.at) && ((Q.at = at), save());
  },
  stepSpot = (dt) => {
    (SPOT.wait -= dt) > 0 || ((SPOT.wait = 1), keepSpot());
  },
  backToSpot = () => {
    // games saved before this begin where they used to
    if (!Q.at) return Q.su2 && land(0, SU.z + 23, PI);
    let [x, z, r, yaw, home] = Q.at;
    HOME[home] ? (place(home, x, z, yaw), onward()) : land(x, z, r - PI);
    Object.assign(S, { r, yaw });
    cut();
  };
