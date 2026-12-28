var fo = { lost: 1, driver: 1, uncle: 2, girl: 2, monk: 3, qing: 3, nana: 4, kai: 5, zhou: 6 }, // the level at which each small job opens
  wordsIn = (i, e) => {
    let t = i.replace(/[，。！？、,.!? ]/g, ""),
      n = [];
    for (let [s, a] of e) a && t.includes(a) && (n.push(s), (t = t.replaceAll(a, "#")));
    return n;
  };
var perk = () => Math.max(Q.lv || 1, Q.old || 1);
