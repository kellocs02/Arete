// ARETE — Ἱστορία: la storia greca a tappe. Si sblocca una tappa ogni 5 allenamenti.
// Immagini facoltative in storia/<id>.jpg (vedi storia/LEGGIMI.md).
(function () {
  const A = Arete, DB = A.DB, esc = A.esc, STEP = 5;
  // id, titolo, date, personaggio, racconto, curiosità, quiz [domanda, giusta, errata, errata]
  const T = [
    ["minoica", "Minoici e Micenei", "c. 2700–1100 a.C.", "Minosse, il re del mito",
      ["A Creta fiorisce la civiltà minoica: grandi palazzi come quello di Cnosso, commerci per mare e una scrittura, la Lineare A, ancora non decifrata.", "Sul continente si affermano i Micenei, guerrieri che costruiscono rocche con mura enormi a Micene e Tirinto. La loro scrittura, la Lineare B, è una forma antica di greco, decifrata da Michael Ventris nel 1952.", "Intorno al 1200 a.C. i palazzi micenei crollano, per cause ancora discusse."],
      "Gli affreschi di Cnosso mostrano giovani che saltano sopra un toro in corsa: forse un rito, certo un'impresa atletica.",
      [["Su quale isola si trova Cnosso?", "Creta", "Rodi", "Cipro"], ["Quale scrittura è stata decifrata?", "La Lineare B", "La Lineare A", "Nessuna delle due"], ["Chi la decifrò?", "Michael Ventris", "Heinrich Schliemann", "Arthur Evans"]]],
    ["omero", "Secoli bui e Omero", "c. 1100–800 a.C.", "Omero, il poeta della tradizione",
      ["Dopo il crollo dei palazzi la scrittura scompare, la popolazione cala e i commerci si riducono. Si diffonde però la lavorazione del ferro.", "I racconti passano di voce in voce grazie ai cantori. Verso l'VIII secolo i Greci adattano l'alfabeto dei Fenici, aggiungendo il valore delle vocali.", "In questo periodo prendono forma l'Iliade e l'Odissea, attribuite a Omero."],
      "Nel XXIII libro dell'Iliade, Achille organizza giochi in onore di Patroclo: corsa, pugilato, lotta e lancio.",
      [["Da chi i Greci presero l'alfabeto?", "Dai Fenici", "Dagli Egizi", "Dai Romani"], ["Quale metallo si diffonde?", "Il ferro", "Il bronzo", "L'argento"], ["Per chi sono i giochi funebri dell'Iliade?", "Patroclo", "Ettore", "Achille"]]],
    ["arcaica", "Poleis e Olimpiadi", "c. 800–500 a.C.", "Solone, legislatore di Atene",
      ["Nascono le poleis, città-stato indipendenti con proprie leggi e divinità protettrici. Le più note saranno Atene e Sparta.", "I Greci fondano colonie in tutto il Mediterraneo, soprattutto in Sicilia e Italia meridionale: Zancle, l'odierna Messina, è una di queste.", "La tradizione fissa i primi Giochi di Olimpia al 776 a.C. Nel 594 a.C. Solone riforma Atene e abolisce la schiavitù per debiti."],
      "Milone di Crotone, lottatore del VI secolo, vinse sei volte a Olimpia. La leggenda dice che si allenasse portando un vitello sulle spalle.",
      [["Data tradizionale delle prime Olimpiadi?", "776 a.C.", "490 a.C.", "1000 a.C."], ["Come si chiamava Messina?", "Zancle", "Akragas", "Katane"], ["Chi abolì la schiavitù per debiti ad Atene?", "Solone", "Licurgo", "Pericle"]]],
    ["persiane", "Guerre persiane", "499–479 a.C.", "Temistocle, lo stratega del mare",
      ["La rivolta delle città greche d'Asia contro la Persia apre il conflitto. Nel 490 a.C. gli Ateniesi, guidati da Milziade, vincono a Maratona.", "Dieci anni dopo torna il re Serse. Alle Termopili Leonida e i suoi resistono fino alla morte; poco dopo la flotta greca trionfa a Salamina.", "Nel 479 a.C. la vittoria di Platea chiude l'invasione."],
      "Secondo Erodoto il messaggero Fidippide corse da Atene a Sparta per chiedere aiuto. La corsa da Maratona ad Atene compare in racconti più tardi.",
      [["Chi guidò i Greci alle Termopili?", "Leonida", "Milziade", "Temistocle"], ["Quale fu la grande vittoria navale?", "Salamina", "Platea", "Maratona"], ["In che anno si combatté a Maratona?", "490 a.C.", "480 a.C.", "404 a.C."]]],
    ["pericle", "Atene di Pericle", "c. 460–404 a.C.", "Pericle",
      ["Con Pericle Atene vive il suo momento più alto: la democrazia si allarga ai cittadini maschi, nasce il Partenone e fioriscono teatro e filosofia.", "La sua potenza preoccupa Sparta. Nel 431 a.C. scoppia la guerra del Peloponneso; poco dopo un'epidemia colpisce Atene e uccide anche Pericle.", "Nel 404 a.C. Atene si arrende."],
      "Lo scultore Policleto scrisse il Canone sulle proporzioni del corpo e lo applicò nel Doriforo, il portatore di lancia.",
      [["Quale tempio nasce con Pericle?", "Il Partenone", "Il tempio di Zeus a Olimpia", "Il tempio di Apollo a Delfi"], ["Chi vince la guerra del Peloponneso?", "Sparta", "Atene", "La Persia"], ["Chi scolpì il Doriforo?", "Policleto", "Fidia", "Mirone"]]],
    ["alessandro", "Alessandro Magno", "356–323 a.C.", "Alessandro di Macedonia",
      ["Filippo II rende forte la Macedonia e nel 338 a.C., a Cheronea, sottomette la Grecia.", "Il figlio Alessandro, allievo di Aristotele, diventa re a vent'anni. In poco più di dieci anni conquista l'impero persiano, con la vittoria decisiva di Gaugamela nel 331 a.C., e arriva fino all'India.", "Muore a Babilonia nel 323 a.C., a soli 32 anni."],
      "Plutarco racconta che Alessandro, veloce nella corsa, avrebbe gareggiato a Olimpia solo se avesse avuto dei re come avversari.",
      [["Chi fu il suo maestro?", "Aristotele", "Platone", "Socrate"], ["Qual è la battaglia decisiva contro la Persia?", "Gaugamela", "Cheronea", "Platea"], ["Dove morì?", "A Babilonia", "A Pella", "Ad Alessandria"]]],
    ["ellenismo", "Ellenismo e Roma", "323–30 a.C.", "Archimede di Siracusa",
      ["I generali di Alessandro, i diadochi, si dividono l'impero in grandi regni. La lingua e la cultura greca si diffondono dall'Egitto all'Asia.", "Alessandria, con la sua Biblioteca, diventa un centro del sapere. Intanto cresce Roma, che nel 146 a.C. distrugge Corinto.", "Nel 30 a.C. cade l'Egitto di Cleopatra, l'ultimo grande regno ellenistico."],
      "I Giochi di Olimpia continuarono anche sotto Roma, fino verso la fine del IV secolo d.C.",
      [["Come si chiamano i successori di Alessandro?", "Diadochi", "Efori", "Arconti"], ["Quale città fu distrutta nel 146 a.C.?", "Corinto", "Atene", "Sparta"], ["Dove si trovava la celebre Biblioteca?", "Ad Alessandria", "Ad Antiochia", "A Pergamo"]]]
  ];
  let cur = null, credits = null;
  const img = (id, title) => `<img class="hs-img" data-pic="${id}" alt="${esc(title)}">`;

  function list() {
    const n = DB.workouts.finished().length;
    return A.head("Ἱστορία", "La storia greca, una tappa ogni 5 allenamenti") + `<div class="hs-line">${T.map(([id, title, when], i) => {
      const left = i * STEP - n, locked = left > 0;
      return `<button class="ar-card hs-stop${locked ? " lock" : ""}" data-act="hs-open" data-i="${i}" ${locked ? "disabled" : ""}><b>${locked ? "🔒 " : ""}${esc(title)}</b><small>${when}${locked ? ` · ancora ${A.plural(left, "allenamento", "allenamenti")}` : ""}</small></button>`;
    }).join("")}</div>`;
  }
  function chapter() {
    const [id, title, when, who, text, fun, quiz] = T[cur];
    return A.head(title, when) + `<button class="ar-link" data-act="hs-back">‹ Tutte le tappe</button>
      <figure class="hs-fig">${img(id, title)}<figcaption class="ar-note small" id="hsCredit"></figcaption></figure>
      <p class="ar-note">Personaggio: <b>${esc(who)}</b></p>${text.map((p) => `<p>${esc(p)}</p>`).join("")}
      <div class="ar-card"><b>In palestra e nello stadio</b><p>${esc(fun)}</p></div>
      <h2 class="ar-h2">Mini quiz</h2>${quiz.map(([q, ok, ...no]) => {
        const opts = [ok, ...no].map((o) => [Math.random(), o]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
        return `<div class="ar-card hs-q"><b>${esc(q)}</b>${opts.map((o) => `<button class="ar-btn ghost sm" data-act="hs-ans" data-ok="${o === ok ? 1 : 0}">${esc(o)}</button>`).join("")}</div>`;
      }).join("")}`;
  }
  A.screen("history", () => {
    view.innerHTML = cur === null ? list() : chapter();
    const el = view.querySelector("[data-pic]"); if (!el) return;
    const id = el.dataset.pic;
    const fig = el.parentElement;
    A.loadImg(el, "storia/" + id, () => fig.remove());
    credits = credits || fetch("storia/credits.json").then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
    credits.then((c) => { const t = $("#hsCredit"); if (t && c[id]) t.textContent = c[id]; });
  });
  A.reg({
    "hs-open": (el) => { cur = +el.dataset.i; A.show("history"); },
    "hs-back": () => { cur = null; A.show("history"); },
    "hs-ans": (el) => {
      const box = el.closest(".hs-q");
      box.querySelectorAll("button").forEach((b) => { b.disabled = true; if (b.dataset.ok === "1") b.classList.add("ok"); });
      if (el.dataset.ok !== "1") el.classList.add("bad");
    }
  });
})();
