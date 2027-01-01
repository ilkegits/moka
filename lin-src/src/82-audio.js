var fr = 0,
  Ma = 0,
  ys = 0,
  xa = 0,
  SUN,
  size = (i, e) => {
    ((fr = i), (Ma = e), gl.setPixelRatio(1), gl.setSize(fr, Ma, !1), (ys = 0));
  },
  Md = 3.42,
  pixelSize = (i) => {
    let e = Math.min(600, 256 * Math.max(1, i / Md) ** 0.92),
      t = Ma / e,
      n = ys && Math.abs(t - Vs.k.value) < 0.65 ? Vs.k.value : Math.max(1, Math.round(t)),
      s = Math.ceil(fr / n),
      a = Math.ceil(Ma / n);
    (s !== ys || a !== xa || n !== Vs.k.value) &&
      ((ys = s), (xa = a), (Vs.k.value = n), SCREEN.setSize(ys, xa), SCREEN2.setSize(ys, xa), Vs.s.value.set(ys, xa), Vs.f.value.set(fr / (n * ys), Ma / (n * xa)));
  },
  AC,
  voiceNow,
  BUFS = {},
  wakeAudio = () => {
    ((AC ||= new (window.AudioContext || window.webkitAudioContext)()), AC.state === "suspended" && AC.resume());
  },
  footstep = () => {
    if (!AC || AC.state !== "running") return;
    let i = (AC.sampleRate * 0.07) | 0,
      e = AC.createBuffer(1, i, AC.sampleRate),
      t = e.getChannelData(0);
    for (let r = 0; r < i; r++) t[r] = (Math.random() * 2 - 1) * (1 - r / i) ** 3;
    let n = AC.createBufferSource(),
      s = AC.createBiquadFilter(),
      a = AC.createGain();
    ((n.buffer = e), (s.type = "lowpass"), (s.frequency.value = 620 + Math.random() * 160), (a.gain.value = 0.16), n.connect(s).connect(a).connect(AC.destination), n.start());
  },
  ding = (i, e = 0, t = 0.09) => {
    if (!AC || AC.state !== "running") return;
    let n = AC.createOscillator(),
      s = AC.createGain(),
      a = AC.currentTime + e;
    ((n.type = "triangle"),
      (n.frequency.value = i),
      s.gain.setValueAtTime(0, a),
      s.gain.linearRampToValueAtTime(t, a + 0.012),
      s.gain.exponentialRampToValueAtTime(8e-4, a + 0.5),
      n.connect(s).connect(AC.destination),
      n.start(a),
      n.stop(a + 0.55));
  },
  // a calm piece for each city, and how long one round of it is (music.py and music_suzhou.py)
  SONGS = [{ url: "music.mp3", len: 106.6667 }, { url: "music-suzhou.mp3", len: 102.8571 }],
  TUNE = { song: 0, on: [], buf: null, gain: null, at: 0, now: -1, rounds: 0 },
  stepMusic = () => {
    if (!AC || AC.state !== "running" || !TUNE.buf) return;
    if (
      (TUNE.gain || ((TUNE.gain = AC.createGain()), (TUNE.gain.gain.value = 0), TUNE.gain.connect(AC.destination), (TUNE.at = AC.currentTime + 0.1)), AC.currentTime > TUNE.at - 5)
    ) {
      let e = AC.createBufferSource();
      ((e.buffer = TUNE.buf), e.connect(TUNE.gain), e.start(Math.max(TUNE.at, AC.currentTime)), (TUNE.at = Math.max(TUNE.at, AC.currentTime) + SONGS[TUNE.song].len), TUNE.rounds++, TUNE.on.push(e), TUNE.on.length > 2 && TUNE.on.shift());
    }
    let i = Q.still || (S.ears && /talk|test/.test(S.mode)) ? 0 : voiceNow ? 0.1 : /talk|test/.test(S.mode) ? 0.16 : 0.48;
    i !== TUNE.now && ((TUNE.now = i), TUNE.gain.gain.cancelScheduledValues(AC.currentTime), TUNE.gain.gain.setTargetAtTime(i, AC.currentTime, i < 0.1 ? 0.08 : 0.5));
  },
  loadSong = (k) => {
    if (!AC || SONGS[k].buf || SONGS[k].busy) return;
    SONGS[k].busy = 1;
    fetch(SONGS[k].url)
      .then((i) => i.arrayBuffer())
      .then((i) => AC.decodeAudioData(i))
      .then((i) => ((SONGS[k].buf = i), TUNE.song === k && (TUNE.buf = i)))
      .catch(() => (SONGS[k].busy = 0));
  },
  // another city: the old piece fades away, the new one starts from its beginning
  playSong = (k) => {
    if (k === TUNE.song) return loadSong(k);
    let { gain: g, on } = TUNE;
    if (g) {
      (g.gain.cancelScheduledValues(AC.currentTime), g.gain.setTargetAtTime(0, AC.currentTime, 0.7));
      setTimeout(() => (on.forEach((s) => { try { s.stop(); } catch {} }), g.disconnect()), 4500);
    }
    (Object.assign(TUNE, { song: k, gain: null, on: [], now: -1, buf: SONGS[k].buf || null }), loadSong(k));
  },
  stopVoice = () => {
    try {
      voiceNow?.stop();
    } catch {}
    ((voiceNow = null), (S.speak = null));
  },
  VOICES = new Set(DATA.voices.split(" ")),
  loadVoice = (i) =>
    (BUFS[i] ||= fetch(`voice/${i}.mp3?v=${DATA.stamp}`)
      .then((e) => (e.ok ? e.arrayBuffer() : Promise.reject(e.status)))
      .then((e) => AC.decodeAudioData(e))
      .catch((e) => ((BUFS[i] = null), Promise.reject(e)))),
  // fetch the clips somebody may say soon, so nobody waits for the first word
  warmVoices = (i) => AC && i.forEach((e) => VOICES.has(e) && loadVoice(e).catch(() => {})),
  // a voice through an old telephone: only the middle of it is left
  onPhone = (i) => S.mode === "talk" && LINES[i].who !== "Lin" && (/^phone/.test(S.who?.id) || LINES[i].who === S.thin || (!!S.call && !S.call.here.includes(LINES[i].who))),
  thin = (s) => {
    let a = AC.createBiquadFilter(),
      b = AC.createBiquadFilter(),
      g = AC.createGain();
    ((a.type = "highpass"), (a.frequency.value = 520), (b.type = "lowpass"), (b.frequency.value = 2700), (b.Q.value = 2.5), (g.gain.value = 1.5));
    s.connect(a).connect(b).connect(g).connect(AC.destination);
  },
  speakOne = async (i, e, clip = i) => {
    if ((stopVoice(), !VOICES.has(clip))) {
      try {
        let n = new SpeechSynthesisUtterance(LINES[i].zh.map((s) => s[0]).join(""));
        ((n.lang = "zh-CN"), (n.rate = 0.85), speechSynthesis.cancel(), speechSynthesis.speak(n));
      } catch {}
      return wait(500 + 210 * LINES[i].zh.map((s) => s[0]).join("").length);
    }
    let t = 1.4;
    try {
      wakeAudio();
      let n = (await loadVoice(clip));
      t = n.duration;
      let s = (voiceNow = AC.createBufferSource());
      ((s.buffer = n), onPhone(i) ? thin(s) : s.connect(AC.destination), s.start(), (S.speak = e), await wait(t * 1e3), voiceNow === s && stopVoice());
    } catch {
      await wait(t * 1e3);
    }
  },
  wait = (i) => new Promise((e) => setTimeout(e, i)),
  GLOSS = DATA.gloss,
  rg = 0,
  hideMeaning = () => {
    (clearTimeout(rg), (el("#mean").hidden = !0), document.querySelector(".w.on")?.classList.remove("on"));
  },
  showMeaning = (i) => {
    let e = GLOSS[i.dataset.z],
      t = el("#mean"),
      n = i.classList.contains("on");
    if ((hideMeaning(), !e || n)) return;
    (i.classList.add("on"), (t.textContent = e), (t.hidden = !1));
    let s = i.getBoundingClientRect(),
      a = el("main").getBoundingClientRect(),
      r = t.offsetWidth,
      o = clamp(s.left + s.width / 2 - a.left - r / 2, 8, a.width - r - 8);
    ((t.style.left = o + "px"),
      (t.style.top = s.top - a.top - t.offsetHeight - 7 + "px"),
      t.style.setProperty("--tip", clamp(s.left + s.width / 2 - a.left - o, 12, r - 12) + "px"),
      (rg = setTimeout(hideMeaning, 2600)));
  },
  talkId = 0,
  Zl = 0,
  ruby = (i) =>
    i
      .map(
        ([e, t, n]) => `<span class="w" data-z="${e.replace(/[，。！？：、 ]/g, "")}"><ruby class="${n ? "key" : ""}" lang="zh-CN">${e}<rt lang="zh-Latn">${t}</rt></ruby></span>`,
      )
      .join(""),
  cap = (i) => i[0].toUpperCase() + i.slice(1),
  VOICE_FOLK = {
    Clerk: "clerk",
    Uncle: "uncle",
    Baker: "baker",
    "Fruit seller": "auntie",
    Xiaoyu: "girl",
    Traveller: "traveller",
    "Shop assistant": "seller",
    Cashier: "cashier",
    "Tanghulu man": "tang",
    Grandma: "nana",
    Kai: "kai",
    "Granny Li": "li",
    Master: "monk",
    "Young monk": "novice",
    Tourist: "tourist",
    Barista: "barista",
    Qingqing: "qing",
    "Grandpa Zhou": "zhou",
    "Pastry chef": "bake",
    Florist: "flo",
    Bookseller: "shu",
    "Dumpling chef": "long",
    "Squid seller": "squid",
    "Gift seller": "gif",
    "Ticket lady": "tick",
    "Mr Chen": "chen",
    Meimei: "mei",
    "Old Master": "abbot",
    Guide: "guide",
    Manager: "boss",
    Xiaolan: "lan",
    "Station lady": "rail",
    Dali: "dali",
    Waitress: "huo",
    "Shop boy": "cvs",
    Guard: "guard",
    get "Taxi driver"() { return TAXI.who; },
    "A boy": "xm",
    Xiaoming: "xm",
    "Unknown woman": "hong",
    Xiaohong: "hong",
  },
  SAVE_KEY = "lin-game-2",
  Q = {
    v: 2,
    bx: { s: 0 }, // the red box, see 91
    ph: { m: [], un: {}, c: {}, q: [], on: "", wn: 0, ph: 0, kai: 0 }, // the phone, see 93 and 94
    lv: 1, // the level, and how far its long mission is
    st: 0,
    did: {}, // the small things of this level
    look: {},
    hsk: 1,
    tod: 180, // see 41: the first evening comes after a minute and a half
    when: "",
    xp: 0,
    got: 1,
    said: {},
    story: 0,
    env: null,
    r: {},
    day: 0,
    own: [],
    shelf: [],
    wear: {},
    kai: {},
    money: 20,
    round: 0,
    done: {},
    active: [],
    known: {},
    seen: [],
    bag: [],
  };
try {
  let old = JSON.parse(localStorage.getItem(SAVE_KEY) || "{}");
  // games from before the long missions keep their money, clothes and rewards, and start the new story at level 1
  if (Object.keys(old).length && !old.v) {
    old.old = Math.max(1, old.got || 1);
    (old.story = 0), (old.env = null), (old.news = 1), (old.fm = 1);
  }
  // December 2026: two more story levels, so whoever was past level 7 gets to play them
  if (old.v === 2 && !(old.up >= 3)) (old.news = 1), old.lv > 7 && ((old.old = Math.max(old.old || 1, old.lv)), (old.lv = 8), (old.st = 0), (old.did = {}));
  Object.keys(old).length && old.tod === undefined && (old.tod = 235); // whoever comes back sees the new evening soon
  if (old.v === 2 && !(old.up >= 4)) old.news = 1; // the red box, and eating
  if (old.v === 2 && !(old.up >= 5)) old.news = 1; // the phone
  if (old.v === 2 && !(old.up >= 6)) (old.news = 1), (old.fined = 1); // guards, deliveries, things worth a lot
  // the places stand like on the real map now (05): the spot where you left off goes with its place
  if (!old.map) {
    let [x, z, r, yaw, home] = old.at || [];
    if (old.at && !home && z < SU.from) { let p = pieceOf(x, z); old.at = p ? [...T(x, z, p), r + p.r, yaw + p.r, ""] : null; }
    if (old.pin && old.pin[1] < SU.from) old.pin = null;
    old.env = null;
  }
  Object.assign(Q, old, { v: 2, up: 6, map: 2 });
} catch {}
