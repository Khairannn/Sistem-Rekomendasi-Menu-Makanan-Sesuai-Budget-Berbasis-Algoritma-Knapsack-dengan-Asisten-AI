class AIAssistant {
  #apiKey;
  #model;

  constructor(apiKey, model = 'gemini-flash-latest') {
    this.#apiKey = apiKey;
    this.#model = model;
  }

  async #ask(prompt, json = false) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.#model}:generateContent`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': this.#apiKey },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        ...(json && { generationConfig: { responseMimeType: 'application/json' } }),
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error(`AI error ${res.status}`);
    const data = await res.json();
    return data.candidates[0].content.parts.map((p) => p.text || '').join('').trim();
  }

  // Cadangan tanpa AI: membaca angka budget dan nama alergen
  parseOffline(text, allergens) {
    const lower = text.toLowerCase();
    const m = lower.match(/(\d+(?:[.,]\d+)*)\s*(ribu|rb|k\b)?/);
    let budget = null;
    if (m) {
      budget = m[2]
        ? Math.round(parseFloat(m[1].replace(',', '.')) * 1000)
        : Number(m[1].replace(/[.,]/g, ''));
    }
    const part = lower.split('alergi')[1] || '';
    return { budget, allergies: allergens.filter((a) => part.includes(a)), source: 'offline' };
  }

  async parse(text, allergens) {
    if (this.#apiKey) {
      try {
        const out = JSON.parse(
          await this.#ask(
            `Ubah perintah menjadi JSON {"budget": angka rupiah atau null, "allergies": []}. ` +
              `Isi allergies hanya dari daftar: ${allergens.join(', ')}. Perintah: ${JSON.stringify(text)}`,
            true
          )
        );
        return {
          budget: Number(out.budget) || null,
          allergies: allergens.filter((a) => (out.allergies || []).includes(a)),
          source: 'ai',
        };
      } catch (err) {
        console.warn(err.message);
      }
    }
    return this.parseOffline(text, allergens);
  }

  async explain(result, budget) {
    const list = result.picks.map((p) => `${p.mealSlot}: ${p.name} (Rp${p.price}, protein ${p.protein} g)`).join('; ');
    if (this.#apiKey) {
      try {
        const answer = await this.#ask(
          `Jelaskan dalam maksimal 3 kalimat bahasa Indonesia santai mengapa menu ini cocok ` +
            `untuk anak kos dengan budget Rp${budget}. Jangan mengubah angka. Menu: ${list}`
        );
        return { text: answer, source: 'ai' };
      } catch (err) {
        console.warn(err.message);
      }
    }
    const protein = result.picks.reduce((s, p) => s + p.protein, 0);
    return {
      text: `Kombinasi ini memberi skor gizi tertinggi dalam budget, dengan total protein ${protein} g dan sisa Rp${(budget - result.price).toLocaleString('id-ID')}.`,
      source: 'offline',
    };
  }
}
module.exports = AIAssistant;
