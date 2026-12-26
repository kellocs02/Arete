// ARETE — importazione di una scheda da file di testo o testo incollato.
(function () {
  const A = Arete, DB = A.DB, esc = A.esc;
  const DAYS = { dom: 0, lun: 1, mar: 2, mer: 3, gio: 4, ven: 5, sab: 6 };
  const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const words = (s) => norm(s).split(" ").filter((w) => w && !["con", "a", "al", "alla", "ai", "alle", "il", "la", "su", "di", "da"].includes(w));
  const EXAMPLE = "# Upper A\ngiorni: lun\nPanca piana con bilanciere; 4x6-8; 120\nLat machine presa larga; 3x8-12; 90; presa prona";
  let plan = [];

  function parse(text) {
    const out = [];
    text.split(/\r?\n/).forEach((raw, i) => {
      const line = raw.trim(), err = (m) => { throw new DB.VErr(`Riga ${i + 1}: ${m}`); };
      if (!line) return;
      if (line[0] === "#") { const name = line.replace(/^#+/, "").trim(); if (!name || name.length > 60) err("nome della scheda vuoto o troppo lungo"); return out.push({ name, days: [], items: [] }); }
      const r = out[out.length - 1];
      if (!r) err("prima degli esercizi scrivi il nome, es. «# Upper A»");
      const d = line.match(/^giorn[io]\s*:(.*)$/i);
      if (d) return void (r.days = norm(d[1]).split(" ").map((x) => DAYS[x.slice(0, 3)]).filter((x) => x !== undefined));
      const [name, vol = "", rest = "", ...notes] = line.split(";").map((x) => x.trim());
      const m = vol.replace(/\s/g, "").match(/^(\d+)[x×*](\d{1,3}(?:-\d{1,3})?)$/i);
      if (!name || name.length > 60 || !m) err("formato atteso «Nome esercizio; 3x8-12; 90»");
      const sets = +m[1], sec = rest ? Number(rest.replace(/\s*s(ec)?$/i, "")) : DB.settings.get().rest;
      if (sets < 1 || sets > 30) err("le serie vanno da 1 a 30");
      if (!Number.isInteger(sec) || sec < 0 || sec > 900) err("il recupero va in secondi, da 0 a 900");
      r.items.push({ name, sets, reps: m[2], rest: sec, notes: notes.join("; ").slice(0, 500) });
    });
    if (!out.length || out.some((r) => !r.items.length)) throw new DB.VErr("Ogni scheda deve avere un nome e almeno un esercizio");
    return out;
  }

  function best(name) { // restituisce l'id solo se il nome corrisponde abbastanza bene
    const all = DB.exercises.list(), exact = all.find((e) => norm(e.name) === norm(name));
    if (exact) return exact.id;
    const a = words(name);
    const ranked = all.map((e) => { const b = words(e.name), n = a.filter((w) => b.includes(w)).length; return { id: e.id, s: n / (a.length + b.length - n || 1) }; }).sort((x, y) => y.s - x.s);
    return ranked[0] && ranked[0].s >= 0.6 && (!ranked[1] || ranked[0].s > ranked[1].s) ? ranked[0].id : null;
  }

  function open() {
    A.modal(`<p class="ar-note">Scegli un file .txt oppure incolla la scheda. Ogni riga: <b>esercizio; serie x ripetizioni; recupero in secondi; note</b> (le ultime due facoltative).</p>
      <input type="file" class="ar-in" accept=".txt,text/plain" data-chg="imp-file" aria-label="File della scheda">
      <textarea class="ar-in" id="impText" rows="10" placeholder="${esc(EXAMPLE)}"></textarea>
      <button class="ar-btn" data-act="imp-preview">Anteprima</button>`, { title: "Importa scheda", wide: true });
  }

  function preview() {
    const parsed = parse($("#impText").value);
    const names = [...new Map(parsed.flatMap((r) => r.items).map((it) => [norm(it.name), it.name])).entries()];
    plan = { routines: parsed, names };
    const all = DB.exercises.list(), have = DB.routines.list().map((r) => norm(r.name));
    const rows = names.map(([, name], i) => {
      const id = best(name);
      return `<label class="ar-lbl">${esc(name)}<select class="ar-in" id="imp${i}"><option value="">— scegli —</option>
        <optgroup label="Crea nuovo esercizio">${DB.MUSCLES.map((m) => `<option value="new:${m}">Nuovo · ${esc(A.fmt.muscle(m))}</option>`).join("")}</optgroup>
        <optgroup label="Usa esistente">${all.map((e) => `<option value="${e.id}"${e.id === id ? " selected" : ""}>${esc(e.name)}</option>`).join("")}</optgroup></select></label>`;
    }).join("");
    const list = parsed.map((r) => `<li>${esc(r.name)}: ${A.plural(r.items.length, "esercizio", "esercizi")}${have.includes(norm(r.name)) ? " (esiste già: ne verrà creata un'altra)" : ""}</li>`).join("");
    A.modal(`<ul class="ar-list">${list}</ul><p class="ar-note">Controlla gli abbinamenti. Dove vedi «scegli», indica un esercizio o il muscolo di quello nuovo.</p>${rows}
      <button class="ar-btn" data-act="imp-save">Importa</button>`, { title: "Anteprima", wide: true });
  }

  function save() {
    const picks = plan.names.map((_, i) => $("#imp" + i).value);
    if (picks.some((v) => !v)) return toast("Completa tutti gli abbinamenti");
    const backup = DB.exportData();
    try {
      const ids = new Map(plan.names.map(([key, name], i) => [key, picks[i].startsWith("new:") ? DB.exercises.add({ name, primary: picks[i].slice(4) }).id : +picks[i]]));
      plan.routines.forEach((r) => DB.routines.create({ name: r.name, days: r.days, items: r.items.map((it) => Object.assign({}, it, { exerciseId: ids.get(norm(it.name)) })) }));
    } catch (e) { DB.importData(backup); throw e; } // tutto o niente
    A.show("routines"); toast("Scheda importata ✓");
  }

  A.reg({
    "imp-open": open, "imp-preview": preview, "imp-save": save,
    "imp-file": (el) => el.files[0] && el.files[0].text().then((t) => ($("#impText").value = t))
  });
})();
