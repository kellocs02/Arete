// ARETE — toro di Milone, gradi, fatiche di Eracle e corone d'alloro. Tutto è calcolato dagli allenamenti salvati.
(function () {
  const A = Arete, DB = A.DB, esc = A.esc;
  const BULL = [[0, "Vitello", 30], [100000, "Giovenco", 42], [500000, "Toro", 54], [1500000, "Toro di Milone", 68]];
  const RANKS = [[0, "Ἔφηβος", "efebo"], [20, "Ἀθλητής", "atleta"], [60, "Παλαιστής", "lottatore"], [120, "Πένταθλος", "pentatleta"], [200, "Ὀλυμπιονίκης", "vincitore olimpico"]];

  function stats() {
    const fin = DB.workouts.finished(), goal = DB.goal().goal || 4, weeks = new Map();
    fin.forEach((w) => { const k = DB.dateKey(DB.monday(w.startedAt)); weeks.set(k, (weeks.get(k) || 0) + 1); });
    const laurel = new Set([...weeks].filter(([, n]) => n >= goal).map(([k]) => k));
    let run = 0, best = 0, prev = 0;
    [...weeks].filter(([, n]) => n >= 3).map(([k]) => Date.parse(k)).sort((a, b) => a - b).forEach((t) => { run = Math.round((t - prev) / 6048e5) === 1 ? run + 1 : 1; prev = t; best = Math.max(best, run); });
    return { count: fin.length, vol: fin.reduce((a, w) => a + w.volume, 0), sets: fin.reduce((a, w) => a + w.doneSets, 0), laurel, streak: best };
  }
  const labours = (s) => [
    ["Leone di Nemea", "Primo allenamento", s.count, 1],
    ["Idra di Lerna", "4 settimane di fila con almeno 3 sedute", s.streak, 4],
    ["Cerva di Cerinea", "10 allenamenti", s.count, 10],
    ["Cinghiale di Erimanto", "10.000 kg sollevati", s.vol, 10000],
    ["Stalle di Augia", "500 serie", s.sets, 500],
    ["Uccelli di Stinfalo", "La prima corona d'alloro", s.laurel.size, 1],
    ["Toro di Creta", "100.000 kg sollevati", s.vol, 100000],
    ["Cavalle di Diomede", "25 allenamenti", s.count, 25],
    ["Cinto di Ippolita", "50 allenamenti", s.count, 50],
    ["Buoi di Gerione", "500.000 kg sollevati", s.vol, 500000],
    ["Pomi delle Esperidi", "10 corone d'alloro", s.laurel.size, 10],
    ["Cerbero", "100 allenamenti", s.count, 100]
  ];
  const step = (list, v) => { const i = list.filter((x) => v >= x[0]).length - 1; return [list[i], list[i + 1]]; };
  const kg = (n) => Math.round(n).toLocaleString("it-IT") + " kg";

  A.gloria = () => {
    const s = stats(), [b, nb] = step(BULL, s.vol), [r, nr] = step(RANKS, s.count), done = labours(s).filter((l) => l[2] >= l[3]).length;
    const pct = nb ? Math.round(((s.vol - b[0]) / (nb[0] - b[0])) * 100) : 100;
    return `<div class="ar-card ar-gloria">
      <div class="gl-rank"><b lang="grc">${r[1]}</b><small>${r[2]}${nr ? ` · ancora ${nr[0] - s.count} allenamenti per ${nr[1]}` : " · grado massimo"}</small></div>
      <div class="gl-bull"><span style="font-size:${b[2]}px" aria-hidden="true">${b[0] ? "🐂" : "🐮"}</span><div><b>${b[1]}</b><small>${kg(s.vol)} sollevati${nb ? ` · diventa ${nb[1]} a ${kg(nb[0])}` : ""}</small><i class="gl-bar"><i style="width:${pct}%"></i></i></div></div>
      <button class="ar-link" data-act="labours">Le 12 fatiche: ${done}/12 ›</button></div>`;
  };
  A.laurelWeek = () => { const l = stats().laurel; return (ts) => l.has(DB.dateKey(DB.monday(ts))); };
  A.reg({
    labours: () => A.modal(labours(stats()).map(([n, d, v, t], i) => `<div class="gl-lab${v >= t ? " got" : ""}"><span>${v >= t ? "✓" : i + 1}</span><div><b>${esc(n)}</b><small>${esc(d)}${v >= t ? "" : ` · ${Math.floor(v).toLocaleString("it-IT")} / ${t.toLocaleString("it-IT")}`}</small></div></div>`).join(""), { title: "Le 12 fatiche di Eracle" })
  });
})();
