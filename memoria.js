async cargar() {
  try {
    const r = await fetch(this.url);
    const texto = await r.text();
    if (!r.ok) throw new Error("Firebase " + r.status + ": " + texto);
    const doc = JSON.parse(texto);
    const f = doc.fields || {};
    this.datos.usuario.Nombre = f.Nombre?.stringValue || "Luis";
    this.datos.usuario.colorFavorito = f.colorFavorito?.stringValue || "";
    this.datos.recuerdos = (f.recuerdos?.arrayValue?.values || []).map(v => v.stringValue);
    this.datos.historial = JSON.parse(f.historialJson?.stringValue || "[]");
    alert("Memoria OK. Color leido: " + this.datos.usuario.colorFavorito);
  } catch (e) {
    alert("ERROR MEMORIA: " + e.message);
  }
},
