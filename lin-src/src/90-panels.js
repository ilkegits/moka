function test(i) {
  let e = ++talkId,
    t = () => e === talkId,
    n = [...i],
    s = {},
    a = el("#test");
  el("#prog").hidden = !0;
  let r = 0,
    o = 0,
    l = 0;
  (hush(), (el("#end").hidden = el("#log").hidden = !0), bar(""), (a.hidden = !1), (S.face = S.face || 0), mode("test"));
  let h = (m) => LINES["w_" + m].zh[0][0].replace(/[。，！？]/g, ""),
    c = (m) =>
      m
        .map((d) => [Math.random(), d])
        .sort((d, p) => d[0] - p[0])
        .map((d) => d[1]),
    u = async (m, d) => {
      ((l = 0),
        stopMic(),
        d in s || (s[d] = m && !o),
        m ? (ding(784), ding(1175, 0.09)) : n.push(d),
        (el("#ask").className = m ? "yes" : "no"),
        (el("#ask").innerHTML = `${ruby(LINES["w_" + d].zh)}<small>${Km(d)}</small>`),
        (el("#hear2").hidden = el("#tools").hidden = el("#picks").hidden = !0),
        (el("#tip").textContent = m ? "" : "This one comes back at the end."),
        await speakOne("w_" + d, "Lin"),
        await wait(m ? 350 : 1100),
        t() && (r++, (o = 0), r < n.length && r < i.length * 3 ? g() : _()));
    },
    f = async () => {
      if (!t() || !l) return;
      (stopVoice(), wakeAudio(), sayLabel("Listening...", "Say it in Chinese", 1, "#hear2"));
      let m = n[r],
        d = await hear((p) => {
          t() && l && p && sayLabel("Listening...", p, 1, "#hear2");
        });
      if (!(!t() || !l || n[r] !== m)) {
        if (d.heard) {
          S.mic = 1;
          let p = Math.max(...d.heard.map((x) => alike(h(m), x)));
          if ((sayLabel("Speak", "", 0, "#hear2"), p >= 0.74)) return u(!0, m);
          if ((o++, o > 1)) return u(!1, m);
          el("#tip").textContent = `I heard: ${d.heard[0]}. Try once more.`;
          return;
        }
        if (d.why === "stopped") return sayLabel("Speak", "", 0, "#hear2");
        (d.why !== "silence" && (S.mic = 0), sayLabel(...(d.why === "silence" ? MIC_WHY.silence : ["Speak", "The microphone is not working. Use Pick it."]), 0, "#hear2"));
      }
    },
    g = () => {
      l = 1;
      let m = n[r];
      ((el("#count").textContent = `Word ${Math.min(r + 1, n.length)} of ${n.length}`),
        (el("#ask").className = ""),
        (el("#ask").innerHTML = `<strong>${Km(m)}</strong>`),
        (el("#tip").textContent = "How do you say this in Chinese?"),
        (el("#picks").hidden = !0),
        (el("#tools").hidden = !1),
        (el("#hear2").hidden = !CAN_HEAR),
        sayLabel("Speak", "", 0, "#hear2"),
        (el("#hear2").onclick = () => (el("#hear2").classList.contains("live") ? stopMic() : f())),
        (el("#skip").onclick = () => {
          l && ((o = 1), u(!1, m));
        }),
        (el("#pick").onclick = () => {
          (stopMic(),
            (el("#tools").hidden = el("#hear2").hidden = !0),
            (el("#picks").hidden = !1),
            (el("#picks").innerHTML = c([m, ...c(i.filter((d) => d !== m)).slice(0, 3)])
              .map((d) => `<button data-q="${d}">${ruby(LINES["w_" + d].zh)}</button>`)
              .join("")));
        }),
        (el("#picks").onclick = (d) => {
          let p = d.target.closest("button");
          p && l && (p.dataset.q !== m && (o = 1), u(p.dataset.q === m, m));
        }));
    },
    _ = () => {
      closeMic();
      let m = i.filter((x) => s[x]),
        d = m.filter((x) => !Q.known[x]);
      (i.forEach((x) => {
        s[x] ? (Q.known[x] = 1) : delete Q.known[x];
      }),
        (Q.money += d.length));
      (save(),
        (a.hidden = !0),
        mode("end"),
        (el("#quip").hidden = !1),
        (el("#quip").innerHTML = i.map((x) => `<span class="res ${s[x] ? "ok" : ""}">${ruby(LINES["w_" + x].zh)}</span>`).join("")),
        (el("#end b").textContent = m.length === i.length ? "You know all these words" : `You know ${m.length} of ${i.length} words`),
        (el("#why").textContent =
          (d.length ? `${d.length} yuan for ${d.length > 1 ? `${d.length} new words` : "a new word"}. ` : "") + (m.length < i.length ? "The pale ones need more practice." : "")),
        (el("#again").textContent = "Test again"),
        (el("#walk").textContent = "Go on"),
        (el("#again").onclick = () => test(i)),
        (el("#walk").onclick = onward),
        (el("#end").hidden = !1),
        m.length === i.length && [659, 784, 1047, 1319].forEach((x, C) => ding(x, C * 0.12)));
    };
  ((API.answer = (m) => {
    let d = n[r];
    u(alike(h(d), m) >= 0.74, d);
  }),
    (API.word = () => h(n[r])),
    (el("#stop").onclick = () => {
      (talkId++, stopMic(), closeMic(), onward());
    }),
    g());
}
var openLog = () => {
    stopVoice();
    el("#cash").textContent = `${Q.money} yuan`;
    el("#lv").textContent = `Level ${Q.lv}`;
    let i = (a) => {
        let r = roundOf(a),
          o = isActive(a)
            ? r.want && bagIndex(r.want, Q.bag) >= 0
              ? r.bring
              : r.todo
            : Q.done[a]
              ? "Done. Sleep at home for a new one"
              : isOpen(a)
                ? `Earns ${r.reward} yuan`
                : `Opens at level ${fo[a]}`,
          l = Q.done[a] || !isOpen(a);
        return `<li><button data-id="${a}" ${l ? "disabled" : ""}><span><b>${r.title}</b><span>${o}</span></span></button></li>`;
      },
      e = [...new Set(Q.seen.flatMap(testWords))],
      t = e.filter((a) => Q.known[a]).length;
    ((el("#rows").innerHTML = [...Q.active]
      .reverse()
      .concat(
        GIVERS.filter((a) => !isActive(a) && !Q.done[a] && isOpen(a)),
        GIVERS.filter((a) => !isOpen(a)).sort((a, r) => fo[a] - fo[r]),
        GIVERS.filter((a) => Q.done[a]),
      )
      .map(i)
      .join("")),
      (el("#rows").onclick = (a) => {
        let r = a.target.closest("button");
        if (!r) return;
        let o = r.dataset.id;
        pick(o, () => ((Q.fm = 0), (Q.bx.on = 0), phOff(), isActive(o) ? ((S.pick = null), (Q.active = [...Q.active.filter((l) => l !== o), o])) : ((S.pick = o), (S.no[o] = 0)), save(), onward()));
      }));
    let L = nowLevel(),
      p = progress(),
      row = (done, on, text, sub, id) => `<li class="${done ? "ok" : on ? "on" : "off"}">${id && !done ? `<button data-go="${id}">` : "<div>"}<span>${text}${sub ? `<small>${sub}</small>` : ""}</span>${id && !done ? "</button>" : "</div>"}</li>`;
    S.no ||= {};
    let s = L.steps[Q.st],
      left = L.tasks.find((t) => !taskDone(t)),
      first = s || left;
    ((el("#boxrow").innerHTML = (first ? row(0, 1, first.t, s ? s.sub : "Any time in this level", "main") : "") + ktRow() + scRow() + bxRow() + phRows()),
      (el("#jobrow").innerHTML = crRow()),
      (el("#wants").innerHTML = wantRows()),
      (el("#wants").previousElementSibling && (el("#wants").previousElementSibling.hidden = !el("#wants").innerHTML)),
      (el("#boxrow").onclick = el("#jobrow").onclick = el("#wants").onclick = (a) => {
        let g = a.target.closest("[data-go]")?.dataset.go;
        if (!g) return;
        if (/^(cr|want_)/.test(g)) return pick(g, () => wantGo(g));
        pick(g, () => {
          ((S.wantTo = ""), scOff());
          if (g === "main") ((Q.fm = 1), (Q.bx.on = 0), phOff(), (S.pick = null), save(), onward());
          else if (g === "kite") ktGo();
          else if (g === "school") scGo();
          else if (g === "box") ((Q.bx.rang = Q.bx.on = 1), phOff(), (S.pick = null), save(), onward());
          else phGo(g);
        });
      }),
      (el("#head").innerHTML = `<div><b>Level ${Q.lv}: ${L.title}</b><i><u style="width:${(p.done / p.all) * 100}%"></u></i><small>${p.done} of ${p.all} done</small></div>`),
      (el("#steps").innerHTML =
        L.steps.map((s, k) => (k > Q.st + 1 || k === Q.st ? "" : row(k < Q.st, 0, k > Q.st ? "Then: " + s.t[0].toLowerCase() + s.t.slice(1) : s.t))).join("") +
        (L.steps.length - Q.st > 2 ? row(0, 0, `${L.steps.length - Q.st - 2} more after that`) : "") +
        L.tasks.map((t) => row(taskDone(t), 1, t.t, t.n > 1 && !taskDone(t) ? `${Q.did[t.id] || 0} of ${t.n}` : "Any time in this level")).join("")),
      (el("#today").textContent = `${Object.keys(Q.said).length} word${Object.keys(Q.said).length === 1 ? "" : "s"} spoken. Red envelopes today: ${Q.env ? Q.env.l.filter((a) => a[2]).length : 0} of 5.`),
      (el("#sum").textContent = e.length ? `You know ${t} of ${e.length} words from your missions.` : "Finish a mission to test its words."),
      (el("#testall").hidden = !e.length),
      (el("#testall").onclick = () => {
        let a = e.filter((r) => !Q.known[r]);
        test((a.length ? a : e).slice(0, 8));
      }),
      (S.face = 0),
      (el("#log").hidden = !1),
      bar("log"),
      mode("log"));
    // what you are doing now is marked; the big button takes you there
    let now = S.cr ? "cr" : ktOn() ? "kite" : scOn() ? "school" : S.wantTo ? ({ cr: "cr", hsc: "want_scoot", hfl: "want_flat" }[S.wantTo] || "want_gold") : phOn() || (Q.bx.on && bxLive() ? "box" : S.pick || (!Q.fm && current()) || "main"),
      all = [...document.querySelectorAll("#log li button")],
      b = all.find((q) => (q.dataset.go || q.dataset.id) === now) || all[0];
    (b?.click(), el("#tall").scrollTo?.(0, 0), b && b.offsetTop > 300 && b.scrollIntoView?.({ block: "center" }));
  },
  // one mission is chosen, and "Show me the way" does it
  pick = (k, go) => {
    for (let b of document.querySelectorAll("#log li button")) b.setAttribute("aria-pressed", (b.dataset.go || b.dataset.id) === k);
    ((el("#going").textContent = k === "cr" && S.cr ? "Stop delivering" : STORY[k] && !Q.ph[k] ? "Start" : "Show me the way"), (el("#going").onclick = go));
  },
  // Nobody is put down where he cannot move: in a wall, in a post, in the river, or on a scrap of ground with no way off.
  // Then it is the nearest open ground, however far that is (ilkem, 1 January 2027: "i sometimes spawn in places i cant
  // move in, like the sea": the town is rearranged and the spot where he left off is not ground any more).
  roomy = (x, z) => {
    // can one get a few steps away from here? 60 squares of half a metre
    let seen = new Set(["0,0"]), list = [[0, 0]];
    for (let n = 0; n < list.length && list.length < 60; n++)
      for (let [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        let i = list[n][0] + c, k = list[n][1] + d;
        !seen.has(i + "," + k) && walkable(x + i * 0.5, z + k * 0.5) && (seen.add(i + "," + k), list.push([i, k]));
      }
    return list.length >= 60;
  },
  freeGround = (x, z) => {
    let ok = (a, b) => [[0, 0], [0.25, 0], [-0.25, 0], [0, 0.25], [0, -0.25]].every(([c, d]) => walkable(a + c, b + d)) && roomy(a, b);
    if (walkable(x, z) && roomy(x, z)) return [x, z];
    for (let r = 0.2; r < 300; r += r < 5 ? 0.2 : 1)
      for (let k = 0, n = r < 5 ? 16 : Math.ceil(r * 6); k < n; k++) {
        let a = x + Math.sin((k * 2 * PI) / n) * r,
          b = z + Math.cos((k * 2 * PI) / n) * r;
        if (ok(a, b)) return [a, b];
      }
    return [0, -12];
  },
  land = (i, e, t, n = 0) => {
    getOff(1);
    [i, e] = freeGround(i, e);
    ktDown();
    S.boat = 0;
    ((S.home = null), Object.assign(S, { x: i, z: e, yaw: t + n, r: t + PI, d: 3.4 * EYE.zoom, told: 1, side: void 0 }), cut(), onward());
  },
  goTo = (i) => {
    let [e, t] = i.at();
    if (i.face !== void 0) return land(e, t, i.face);
    let n = i.look ? Math.atan2(i.cam[0] - i.look[0], i.cam[2] - i.look[2]) : (folkOf(i.id)?.rotation.y || 0);
    for (let s of [1.15, 0.9, 1.4])
      for (let a of [0, 0.3, -0.3, 0.6, -0.6, 1, -1, 1.5, -1.5, 2.2, -2.2, PI]) {
        let r = n + a,
          o = e + Math.sin(r) * s,
          l = t + Math.cos(r) * s;
        if (clear(o, l) && walkable(o, l)) return land(o, l, r, i.shop ? 0.1 : 0.34);
      }
    land(e, t, n);
  },
  W2 = Math.PI / 2,
  PLACES = [
    ["Palace", 0, -29, 0, -21.5, 0],
    ["Tanghulu", -12, -23, "tang"],
    ["Temple", -12.5, -7.5, -18.6, -6, -PI / 2],
    ["Tea shop", 4, -1.4, "tea"],
    ["Clothes", 25, -9, "cloth"],
    ["Supermarket", 26, 5, "super"],
    ["Buns", -11.5, 22.4, "bun"],
    ["Fruit", 9.5, 22.4, "fruit"],
    ["Anfu Road", -5, -333.5, -8, -332.5, 0],
    ["The Bund", 169, -25.5, 172, -24.4, PI],
    ["Cafe", -10.5, -310.5, -7, -311.5, W2],
    ["River cafe", 160, -17, 160, -17.4, PI],
    ["Plaza", 162, 38, 151.4, 36.4, -W2],
    ["My home", -0.4, 14.8, "home"],
    ["Granny Li", -23, 3.4, "knock"],
    ["Bakery", -11, -352.5, "bake"],
    ["Flowers", -10, -363, "flower"],
    ["Books", -11, -374.1, "paper"],
    ["Park", 2.4, -368.4, -2.2, -368.4, -W2],
    ["Soup dumplings", 101.4, -21, "xlb"],
    ["Yu Garden", 77, -7, 94.4, -15, PI / 2],
    ["Ferry", 218, -20.4, 213, -24.4, PI],
    ["Pearl Tower", 199, 33.5, "tower"],
    ["Souvenirs", 217, 25.4, "gift"],
    ["Waibaidu Bridge", 248, -30, 223.6, -30, -W2],
    ["Office", 226, 37, "officed"],
    ["Shop", 252, 45, "cv"],
    ["Pudong streets", 174, 55, 188, 54.6, -PI / 2],
    ["Basketball", 209, 62, 206, 56.4, 0],
    ["Hot pot", 69, -2, "hotd"],
    ["Railway station", 271, -254, 271, -246, 0],
    ["North street", 48, -23, 48.5, -23, W2],
    ["Nanjing Road", 173.7, -76, 173.7, -70.6, 0],
    ["People's Square", 142.5, -133, 142.5, -118.6, 0],
    ["People's Park", 122.1, -142, 122.1, -118.4, 0],
    ["Old banks", 204, -39, 203, -24.4, 0],
    ["Wukang Mansion", -101, -378.4, -88, -381, -W2],
    ["Huaihai Road", -16, -209.25, -13, -204.65, PI],
    ["Shopping square", -0.5, -191.25, -0.5, -202.25, PI],
    ["Hunan Road", -36.75, -400.5, -41.35, -402.5, W2],
    ["Old lanes", 36.2, -195.25, 36.2, -201.4, PI],
    ["Century Avenue", 219, 105, 222.8, 113.6, 0],
    ["Skyscrapers", 178, 112, 172, 114.4, 0],
    ["Glass ball", 218, 123, 218, 117.6, PI],
    ["1000 Trees", 226, -336, 266, -334.8, Math.PI / 2],
    ["Mengqing Park", 238, -371, 238, -360.6, 0],
    ["Creek walk", 251, -302.4, 249, -302.6, Math.PI / 2],
    ["Suzhou Creek", 192, -200, 181, -190.5, W2],
    ["Bazaar", 80, -33, 94.4, -32.6, W2],
    ["Bazaar square", 113, -62, 117, -62, 0],
    ["City God Temple", 69.5, 28, 69.5, 57.5, 0],
    ["Lake teahouse", 94.3, 15, 83, 12.5, -PI / 2],
    ["Inner garden", 99, 47, 109.4, 48.1, PI / 2],
    ["Nanpu Bridge", 62, 87, 62, 60.5, PI],
    ["South bank", 74, 150, 74, 143.6, PI],
    ["Snack alley", 157, -93, "squid"],
    ["Jing'an Temple", 56, -322, 57.4, -286.4, 0],
    ["South street", 182, 78, 192, 80.9, W2],
    ["Night market", 175.5, 176, 189.9, 174, W2],
    ["River walk", 171.5, 150.6, 185.5, 150.8, W2],
    ["Garden", 175.5, 186, 175.5, 180.8, PI],
    ["Little park", 219, 89, 219.2, 83, 0],
    ["Madang Road", 22, -96, 24, -96, W2],
    ["Glass arcade", 36, -80, 36, -93, 0],
    ["Cafe lane", 44, -62, 40, -61.6, W2],
    ["Plane tree corner", 76, -73, 72, -87, 0],
    // Suzhou has a map of its own
    ["Suzhou station", 0, 248, 0, 254, 0],
    ["Hanshan Temple", -35, 322, -35, 332.4, 0],
    ["Pagoda", -35, 283, -35, 275.6, PI],
    ["Xiyuan Temple", 27, 322, 27, 332.4, 0],
    ["West garden", 52, 302, 52, 318.6, 0],
    ["Canal", 0, 338.5, 0, 345, 0],
    ["Pingjiang Road", -96, 281, -95.6, 268.6, PI],
    ["School", 25, 390, 25, 364.6, PI],
    ["Market street", -14, 361, -11, 364.6, 0],
    ["Teahouse", -113, 311, -97, 278.6, W2],
  ],
  MAP = {}, // the part of the world on the map, see CITY in 86-suzhou-train
  onMap = (z) => (z > SU.from) === (MAP.z0 > SU.from),
  pin = (i, e) => `left:${((i - MAP.x0) / (MAP.x1 - MAP.x0)) * 100}%;top:${((e - MAP.z0) / (MAP.z1 - MAP.z0)) * 100}%`,
  HOUSE = `<svg viewBox="0 0 12 12" aria-hidden="true" shape-rendering="crispEdges"><path d="M5 1h2v1h1v1h1v1h1v1h1v2h-1v5H7V8H5v3H2V6H1V4h1V3h1V2h2z"/></svg>`,
  // the map of town `view`: names, people, you, the way and your pin. Gives back what the way covers
  drawPins = () => {
    let k = PIN.view,
      here = k === +inSu(),
      i = target(),
      mine = Q.pin && pinCity(Q.pin[1]),
      at = (p) => pin(...p);
    el("#pins").innerHTML =
      PLACES.map(([e, t, n], s) => (!onMap(n) ? "" : e === "My home" ? `<button class="home" data-i="${s}" style="${pin(t, n)}" aria-label="My home">${HOUSE}</button>` : `<button data-i="${s}" style="${pin(t, n)}">${e}</button>`)).join("") +
      SPOTS.filter((e) => !e.shop && !e.door && !e.inn && !/^(bike|ferry2?|passer|doudou|hail|phone\d|bx\d|redbox|xm|hong|sc_k\d|sc_food|sc_veg|oldpic|cr_pick|cu_\w+|tw|opm|secret)$/.test(e.id) && shown(e) && onMap(e.at()[1]))
        .map((e) => `<u class="${e === i ? "next" : ""}" style="${at(e.at())}"></u>`)
        .join("") +
      BIKES.filter((b, k) => k % 3 === 0 && b !== S.bike && onMap(b.z)).map((b) => `<i style="${pin(b.x, b.z)}"></i>`).join("") +
      (i && (i.shop || i.door || !SPOTS.includes(i) || /^(bike|ferry2?|doudou)$/.test(i.id)) && onMap(i.at()[1]) ? `<u class="next" style="${at(i.at())}"></u>` : "") +
      (here ? `<s style="${at(standsAt())};--r:${Math.round(((PI - S.r) * 180) / PI)}deg"></s>` : "") +
      (mine === k ? `<em style="${at(Q.pin)}"></em>` : "");
    for (let t of document.querySelectorAll("#towns button")) t.setAttribute("aria-pressed", +t.dataset.k === k);
    // the way on this map: to your pin if there is one, else to the mission
    let way = null;
    if (!Q.pin) way = here ? navMap(i) : null;
    else if (here) way = navMap(pinGoal());
    else if (mine === k) way = navMap({ pin: 1, at: () => Q.pin }, STATIONS()[k]);
    el("#mapsay").textContent = !Q.pin
      ? "Tap the map to drop a pin"
      : mine !== +inSu()
        ? `Your pin is in ${TOWNS[mine]}. The blue way ${here ? "takes you to the train" : "starts at the station"}`
        : here && way
          ? `${way.long} m to your pin. Tap the pin to remove it`
          : `Your pin is in ${TOWNS[mine]}`;
    return way;
  },
  tapMap = (e) => {
    if (e.target.closest("em")) return (pinSet(null), drawPins(), zoomMap(1, null));
    let t = e.target.closest("button"),
      r = el("#pins").getBoundingClientRect(),
      [x, z] = t ? placeOf(PLACES[+t.dataset.i]) : [MAP.x0 + ((e.clientX - r.left) / r.width) * (MAP.x1 - MAP.x0), MAP.z0 + ((e.clientY - r.top) / r.height) * (MAP.z1 - MAP.z0)],
      p = pinSpot(x, z);
    p && (pinSet(p), ding(988), drawPins(), zoomMap(1, null));
  },
  openMap = (town) => {
    // the clock is running: no time to read a map
    if (noMap()) return pop("No time for the map", "<small>Run!</small>");
    (stopVoice(), (S.face = 0));
    PIN.view = typeof town === "number" ? town : +inSu();
    showCity(PIN.view);
    ((el("#pins").onclick = tapMap),
      (el("#towns").onclick = (e) => {
        let t = e.target.closest("button");
        t && openMap(+t.dataset.k);
      }),
      (el("#map").hidden = !1),
      bar("map"),
      mode("map"));
    drawPins();
    // it opens with the whole town on the screen
    mapWide = 0;
    zoomMap(1, null);
    // in the middle of where you are (or your pin), so that the first zoom goes there
    let [a, b] = PIN.view === +inSu() ? standsAt() : Q.pin && pinCity(Q.pin[1]) === PIN.view ? Q.pin : [(MAP.x0 + MAP.x1) / 2, (MAP.z0 + MAP.z1) / 2],
      s = el("#scroll"),
      w = el("#sheet");
    s.scrollLeft = ((a - MAP.x0) / (MAP.x1 - MAP.x0)) * w.offsetWidth - s.clientWidth / 2;
    s.scrollTop = ((b - MAP.z0) / (MAP.z1 - MAP.z0)) * w.offsetHeight - s.clientHeight / 2;
    FOCUS = [(a - MAP.x0) / (MAP.x1 - MAP.x0), (b - MAP.z0) / (MAP.z1 - MAP.z0)];
  },
  // how wide the town is drawn on the map panel, from all of it at once (no names) to every name readable
  mapWide = 860,
  mapGrow = () => (MAP.x1 - MAP.x0) / 226, // a bigger town gets a bigger sheet, so its names stay as readable
  // where the first zoom from the whole town goes: you, as parts of the map
  FOCUS = [0.5, 0.5],
  zoomMap = (f, at) => {
    let s = el("#scroll"),
      w = el("#sheet"),
      r = s.getBoundingClientRect(),
      old = w.offsetWidth,
      fit = Math.floor(Math.min(s.clientWidth, (s.clientHeight * (MAP.x1 - MAP.x0)) / (MAP.z1 - MAP.z0), 1000)),
      [x, y] = at ? [at[0] - r.left, at[1] - r.top] : [s.clientWidth / 2, s.clientHeight / 2],
      // with the whole town on the screen the buttons zoom in on you, not on the middle
      [u, v] = !at && old <= fit + 1 ? FOCUS : [(s.scrollLeft + x) / old, (s.scrollTop + y) / w.offsetHeight];
    mapWide = clamp(mapWide * f, fit, 1700 * mapGrow());
    el("#pins").style.setProperty("--thin", (MAP.x1 - MAP.x0) / mapWide);
    w.style.width = mapWide + "px";
    ((s.scrollLeft = u * mapWide - x), (s.scrollTop = v * w.offsetHeight - y));
    // names that would lie on top of each other: the first in the list stays
    // none at all until you zoom in; your home is a picture and always there
    let kept = [],
      far = mapWide < fit * 1.7;
    for (let b of [...document.querySelectorAll("#pins button")].sort((a, b) => (b.className === "home") - (a.className === "home"))) {
      let [cx, cy, hw] = [(parseFloat(b.style.left) / 100) * mapWide, (parseFloat(b.style.top) / 100) * w.offsetHeight, b.offsetWidth / 2],
        no = b.className !== "home" && (far || kept.some((k) => Math.abs(k[0] - cx) < k[2] + hw + 10 && Math.abs(k[1] - cy) < 40));
      b.style.visibility = no ? "hidden" : "";
      no || kept.push([cx, cy, hw]);
    }
  },
  mapHands = () => {
    let s = el("#scroll"),
      [out, near] = el("#mz").children,
      far = 0,
      two = (e) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    ((out.onclick = () => zoomMap(1 / 2)), (near.onclick = () => zoomMap(2)));
    s.addEventListener("touchstart", (e) => { far = e.touches.length === 2 ? two(e) : 0; }, { passive: !0 });
    s.addEventListener("touchmove", (e) => {
      if (e.touches.length !== 2 || !far) return;
      e.preventDefault();
      let d = two(e);
      (zoomMap(d / far, [(e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2]), (far = d));
    }, { passive: !1 });
    s.addEventListener("wheel", (e) => { e.ctrlKey && (e.preventDefault(), zoomMap(Math.exp(-e.deltaY * 0.004), [e.clientX, e.clientY])); }, { passive: !1 });
  },
  // in four parts next to each other: the whole town at once would be a bigger picture than some phones can draw
  drawMap = (su) => {
    let s = el("#map canvas"), { x0, x1, z0, z1 } = MAP, w = (x1 - x0) / 2, h = (z1 - z0) / 2;
    ((s.width = w * 10), (s.height = h * 10));
    for (let k = 0; k < 4; k++) drawPart(su, x0 + (k & 1) * w, z0 + (k >> 1) * h, w, h, s, (k & 1) * w * 5, (k >> 1) * h * 5);
  },
  drawPart = (su, x0, z0, e, t, s, left, top) => {
    let n = new THREE.OrthographicCamera(-e / 2, e / 2, t / 2, -t / 2, 1, 90),
      a = x0 + e / 2,
      r = z0 + t / 2,
      o = SUN.shadow.camera,
      l = [o.left, o.right, o.top, o.bottom, o.far],
      was = gl.getClearColor(new THREE.Color()),
      wasA = gl.getClearAlpha();
    (n.position.set(a, 60, r), n.up.set(0, 0, -1), n.lookAt(a, 0, r), (n.layers.mask = cityMask(su)));
    let h = [...roomMeshes(), ...Object.values(FOLK), ...walkers.map((c) => c.blob), CLOUDS, zd, arrow, HANDS, ...rings.flatMap((c) => c.m)].map((c) => [c, c.visible]);
    (h.forEach((c) => {
      c[0].visible = !1;
    }),
      Object.assign(o, { left: -200, right: 200, top: 200, bottom: -200, near: 0.5, far: 420 }),
      o.updateProjectionMatrix(),
      SUN.position.set(a + 84, 183, r + 98),
      SUN.target.position.set(a, 0, r),
      SUN.target.updateMatrixWorld(),
      CUT.value.set(0, 0, 0, 1),
      TREEGONE.value.forEach((v) => v.set(0, 0, 0, 0)),
      (gl.shadowMap.needsUpdate = !0),
      gl.setPixelRatio(1),
      gl.setSize(e * 10, t * 10, !1),
      gl.setRenderTarget(null),
      // land without anything on it is green, not black
      gl.setClearColor(new THREE.Color().setRGB(0.557, 0.627, 0.494, THREE.LinearSRGBColorSpace), 1),
      gl.clear(),
      HIDE.all(),
      gl.render(scene, n),
      gl.setClearColor(was, wasA),
      s.getContext("2d").drawImage(canvas, left, top, e * 5, t * 5),
      h.forEach(([c, u]) => {
        c.visible = u;
      }),
      ([o.left, o.right, o.top, o.bottom, o.far] = l),
      o.updateProjectionMatrix(),
      (S.sh = ""));
  };
