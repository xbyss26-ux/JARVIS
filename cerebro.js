const Cerebro = {
  llave: "__GROQ_API_KEY__",
  listo: null,

  async pensar(pregunta) {
    if (!this.listo) this.listo = Memoria.cargar();
    await this.listo;

    Memoria.recordar("user", pregunta);

    const mensajes = [
      {
        role: "system",
        content: "Eres JARVIS, asistente personal en español, breve, directo, humor seco. Llamas al usuario señor. " + Memoria.loQueSabeDeTi()
      },
      ...Memoria.historial()
    ];

    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + this.llave
      },
      body: JSON.stringify({ model: "llama-3.3-70b-versatile", messages: mensajes })
    });

    const data = await r.json();
    if (!data.choices) throw new Error(data.error?.message || "Groq no respondio");

    const respuesta = data.choices[0].message.content;
    Memoria.recordar("assistant", respuesta);
    return respuesta;
  }
};
