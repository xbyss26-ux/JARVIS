const firebaseConfig = {
  apiKey: "__FIREBASE_API_KEY__",
  authDomain: "jarvis-luis-9294a.firebaseapp.com",
  projectId: "jarvis-luis-9294a",
  storageBucket: "jarvis-luis-9294a.firebasestorage.app",
  messagingSenderId: "579552196206",
  appId: "1:579552196206:web:96e4889db26b8e0f40587f"
};

const Memoria = {
  url: "https://firestore.googleapis.com/v1/projects/" + firebaseConfig.projectId +
       "/databases/(default)/documents/jarvis/Luis?key=" + firebaseConfig.apiKey,

  datos: { historial: [], usuario: {}, recuerdos: [] },
  cargado: false,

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
      this.cargado = true;
    } catch (e) {
      alert("ERROR MEMORIA: " + e.message);
    }
  },

  async guardar() {
    if (!this.cargado) return;
    const ultimo = this.datos.recuerdos[this.datos.recuerdos.length - 1] || "";
    const fields = {
      Nombre: { stringValue: this.datos.usuario.Nombre || "Luis" },
      ultimoRecuerdo: { stringValue: ultimo },
      recuerdos: { arrayValue: { values: this.datos.recuerdos.map(t => ({ stringValue: t })) } },
      historialJson: { stringValue: JSON.stringify(this.datos.historial) }
    };
    if (this.datos.usuario.colorFavorito) {
      fields.colorFavorito = { stringValue: this.datos.usuario.colorFavorito };
    }
    const mascara = Object.keys(fields)
      .map(c => "updateMask.fieldPaths=" + c).join("&");
    await fetch(this.url + "&" + mascara, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fields })
    });
  },

  recordar(rol, texto) {
    this.datos.historial.push({ role: rol, content: texto });
    if (this.datos.historial.length > 40) this.datos.historial.shift();
    this.guardar();
  },

  historial() {
    return this.datos.historial;
  },

  aprender(clave, valor) {
    this.datos.usuario[clave] = valor;
    this.guardar();
  },

  loQueSabeDeTi() {
    let texto = "Datos del usuario: " + JSON.stringify(this.datos.usuario);
    if (this.datos.recuerdos.length) {
      texto += ". Recuerdos: " + this.datos.recuerdos.join(" | ");
    }
    return texto;
  }
};
