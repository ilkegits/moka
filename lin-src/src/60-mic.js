var Wm = window.SpeechRecognition || window.webkitSpeechRecognition,
  CAN_HEAR = !!Wm,
  _a = null,
  jl = null,
  stopMic = () => {
    let i = _a;
    if (((_a = null), i)) {
      clearTimeout(i.t);
      try {
        i.r.abort();
      } catch {}
    }
  },
  closeMic = () => {
    (stopMic(), jl?.getTracks().forEach((i) => i.stop()), (jl = null));
  },
  qw = async () => {
    if (window.MIC) return window.MIC;
    if (/Android|iPhone|iPad/.test(navigator.userAgent) || !navigator.mediaDevices) return null;
    try {
      return ((jl ||= await navigator.mediaDevices.getUserMedia({ audio: !0 })), jl.getAudioTracks()[0]);
    } catch (i) {
      if (i.name === "NotAllowedError") throw i;
      return null;
    }
  };
async function hear(i, lang = "zh-CN") {
  stopMic();
  let e = (_a = { t: 0, r: null }),
    t;
  try {
    t = await qw();
  } catch {
    return { why: "blocked" };
  }
  return _a !== e
    ? { why: "stopped" }
    : new Promise((n) => {
        let s = (e.r = new Wm()),
          a = [],
          r = !1,
          o = (c) => {
            if (!r) {
              ((r = !0), clearTimeout(e.t), _a === e && (_a = null));
              try {
                s.abort();
              } catch {}
              n(c);
            }
          },
          l = () => o({ heard: a }),
          h = (c) => {
            (clearTimeout(e.t),
              (e.t = setTimeout(() => {
                if (!a.length) return o({ why: "silence" });
                e.stopping = 1;
                try {
                  s.stop();
                } catch {}
                e.t = setTimeout(l, 1200);
              }, c)));
          };
        ((s.lang = lang),
          (s.continuous = !/Android/.test(navigator.userAgent)),
          (s.interimResults = !0),
          (s.maxAlternatives = 4),
          (s.onstart = () => {
            (i(""), h(8e3));
          }),
          (s.onspeechstart = () => h(7e3)),
          (s.onresult = (c) => {
            let u = [...c.results],
              f = (g) => u.map((_) => (_[g] || _[0]).transcript.replace(/\s+/g, lang === "zh-CN" ? "" : " ")).reduce((_, m) => (m.startsWith(_) ? m : _ + m), "");
            ((a = [...new Set([0, 1, 2, 3].map(f))].filter(Boolean)), a.length && (i(a[0]), e.stopping || h(1300)));
          }),
          (s.onerror = (c) => {
            c.error === "no-speech"
              ? o({ why: "silence" })
              : c.error === "aborted"
                ? o({ why: "stopped" })
                : o({ why: /not-allowed|audio-capture/.test(c.error) ? "blocked" : "service" });
          }),
          (s.onend = () => (a.length ? l() : o({ why: _a === e ? "silence" : "stopped" }))));
        try {
          t ? s.start(t) : s.start();
        } catch {
          o({ why: "service" });
        }
      });
}
