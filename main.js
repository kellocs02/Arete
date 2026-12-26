// Avvio e backup.
(() => {
  function save() {
    const d = new Date().toISOString();
    const json = JSON.stringify({ app: "arete", v: 1, saved: d, arete: AreteDB.exportData() });
    const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url; a.download = `arete-backup-${d.slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  function load() {
    const i = document.createElement("input");
    i.type = "file"; i.accept = ".json,application/json";
    i.onchange = async () => {
      try {
        const data = JSON.parse(await i.files[0].text()); // accetta anche i vecchi backup di Ελληνικά
        if (!data.arete) return toast("Nel file non ci sono dati di allenamento");
        if (!confirm("Sostituire gli allenamenti su questo telefono con quelli del file?")) return;
        AreteDB.importData(data.arete);
        Arete.close(); Arete.show("home"); toast("Backup importato ✓");
      } catch (e) { toast("File di backup non valido"); }
    };
    i.click();
  }
  Arete.reg({ "bk-save": save, "bk-load": load });
  Arete.open();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
