// A pin dropped on the map, like in GTA (ilkem, 31 December 2026): a tap on the map never moves you any more, it
// puts a pin there and a blue way leads to it. Yellow stays the colour of the missions. Q.pin: [x, z].
var PIN = { view: 0 },
  TOWNS = ["Shanghai", "Suzhou"],
  pinCity = (z) => +(z > SU.from),
  // where you come out of the train in a town: the way to a pin in the other one starts here
  STATIONS = () => [[272, -263.6], [0, SU.z + 10.4]],
  standsAt = () => (S.home ? HOME[S.home].door : [S.x, S.z]),
  // what the blue way leads to now: the pin, or first the train (or the boat) that brings you nearer
  pinGoal = () => {
    if (!Q.pin || noMap()) return null;
    let here = +inSu(),
      over = (x, z) => !inSu() && inPudong(x, z) !== inPudong(...standsAt()) && !byBridge(x, z),
      spot = onIsle() ? "boat4" : pinCity(Q.pin[1]) === here ? "" : here ? "trainback" : Q.su ? "train" : "rail";
    // to the other side of the Huangpu: the ferry, unless the bridge is nearer
    if (over(...(spot ? spotOf(spot).at() : Q.pin))) spot = inPudong(...standsAt()) ? "ferry2" : Q.ticket ? "ferry" : "ticket";
    return { ...(spot ? spotOf(spot) : { id: "pin", at: () => Q.pin }), pin: 1, to: null };
  },
  // the nearest spot to the tap that you can really walk to (a tap on a roof lands on the street next to it)
  pinSpot = (x, z) => {
    let city = pinCity(z),
      here = city === +inSu() ? standsAt() : STATIONS()[city],
      from = city || inPudong(x, z) === inPudong(...here) ? here : spotOf(inPudong(x, z) ? "ferry2" : "ferry").at(),
      job = navStart(...from);
    navRun(job);
    for (let r = 6; r <= 96; r *= 2) {
      let best = null,
        near = 1e9;
      for (let k = -r; k <= r; k++)
        for (let i = -r; i <= r; i++) {
          let q = navCell(x + i * NAV.c, z + k * NAV.c),
            d = Math.hypot(navX(q) - x, navZ(q) - z);
          d < near && NAV.clr[q] > 1 && job.dist[q] < 1e9 && ((near = d), (best = q));
        }
      if (best !== null) return [navX(best), navZ(best)];
    }
    return null;
  },
  // forgets the way that was worked out, so that the next step makes the right one
  pinSet = (p) => {
    ((Q.pin = p), (NAV.goal = NAV.work = NAV.next = NAV.aim = NAV.path = null), (NAV.html = ""), (NAV.wait = 0), (MINI.was = ""), save());
  },
  stepPin = () => {
    if (!Q.pin || S.home || !/third|first/.test(S.mode) || Math.hypot(S.x - Q.pin[0], S.z - Q.pin[1]) > 2.5) return;
    (pinSet(null), ding(784), ding(1175, 0.09), pop("You are there", ""));
  };
