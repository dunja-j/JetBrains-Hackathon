class Player {
  static TOTAL_QUESTIONS = 10;

  // poeni po odgovoru: [Radoznalost, Ispod haube, Fokus na korisnika, Preciznost, Podaci, Organizovanost]
  static answerMap = new Map([
    ['1a', [1, 2, 0, 0, 0, 0]],
    ['1b', [0, 0, 0, 2, 0, 0]],
    ['1c', [1, 0, 0, 0, 2, 0]],
    ['1d', [0, 0, 0, 0, 0, 2]],
    ['2a', [0, 2, 0, 0, 0, 0]],
    ['2b', [0, 0, 2, 0, 0, 0]],
    ['2c', [1, 0, 0, 2, 0, 0]],
    ['2d', [0, 0, 0, 0, 0, 2]],
    ['3a', [0, 2, 0, 0, 0, 0]],
    ['3b', [0, 0, 0, 0, 2, 0]],
    ['3c', [2, 0, 0, 0, 0, 0]],
    ['3d', [0, 0, 0, 1, 0, 1]],
    ['4a', [0, 2, 0, 0, 0, 0]],
    ['4b', [0, 0, 0, 1, 2, 0]],
    ['4c', [0, 0, 2, 0, 0, 0]],
    ['4d', [2, 0, 0, 0, 0, 0]],
    ['5a', [0, 2, 0, 0, 0, 0]],
    ['5b', [2, 0, 0, 0, 0, 0]],
    ['5c', [0, 0, 0, 0, 0, 2]],
    ['5d', [0, 0, 0, 2, 0, 0]],
    ['6a', [0, 2, 0, 0, 0, 0]],
    ['6b', [0, 0, 2, 0, 0, 0]],
    ['6c', [1, 0, 0, 1, 0, 0]],
    ['6d', [0, 0, 0, 0, 2, 0]],
    ['7a', [0, 0, 0, 0, 0, 2]],
    ['7b', [0, 0, 2, 0, 0, 1]],
    ['7c', [0, 0, 0, 0, 2, 0]],
    ['7d', [2, 0, 0, 0, 0, 0]],
    ['8a', [1, 1, 0, 0, 0, 1]],
    ['8b', [0, 0, 0, 2, 0, 1]],
    ['8c', [0, 0, 0, 0, 2, 0]],
    ['8d', [0, 0, 2, 0, 0, 1]],
    ['8e', [0, 0, 0, 0, 0, 0]],
    ['9a', [0, 0, 0, 2, 0, 0]],
    ['9b', [0, 2, 0, 0, 0, 0]],
    ['9c', [0, 0, 0, 1, 0, 2]],
    ['9d', [0, 0, 2, 0, 0, 0]],
    ['10a', [0, 0, 0, 0, 0, 2]],
    ['10b', [0, 0, 2, 0, 0, 0]],
    ['10c', [0, 0, 0, 0, 2, 0]],
    ['10d', [2, 0, 0, 0, 0, 0]],
  ]);

  // profili kategorija
  static categoryMap = new Map([
    ['SWE', [2, 3, 0, 2, 0, 1]],
    ['DevOps', [1, 2, 0, 2, 0, 3]],
    ['WEB', [1, 0, 3, 1, 0, 1]],
    ['ML', [3, 1, 0, 1, 3, 1]],
    ['QA', [2, 0, 1, 3, 1, 1]],
    ['DATA', [0, 1, 0, 1, 3, 3]],
  ]);

  // pozicije kucica na mapi
  static categoryPositionMap = new Map([
    ['SWE', [-347, -160]],
    ['DATA', [-146, -206]],
    ['DevOps', [222, -196]],
    ['WEB', [346, -15]],
    ['ML', [156, 97]],
    ['QA', [-298, 47]],
  ]);

  constructor(name, question = 0, answers = [], x = -11, y = -72) {
    this.name = name;
    this.question = question;
    this.answers = answers;
    this.x = x;
    this.y = y;
    this.vector = [0, 0, 0, 0, 0, 0];
    this.lastQuestion = 0;
  }

  static cosine(a, b) {
    let dot = 0;
    let na = 0;
    let nb = 0;
    for (let i = 0; i < a.length; i++) {
      dot += a[i] * b[i];
      na += a[i] * a[i];
      nb += b[i] * b[i];
    }
    if (na === 0 || nb === 0) return 0;
    return dot / (Math.sqrt(na) * Math.sqrt(nb));
  }

  // kategorija sa najvecom kosinusnom slicnoscu (null dok je vektor nula)
  bestCategory() {
    if (this.vector.every((v) => v === 0)) return null;
    let best = null;
    let bestSim = -Infinity;
    for (const [category, profile] of Player.categoryMap) {
      const sim = Player.cosine(this.vector, profile);
      if (sim > bestSim) {
        bestSim = sim;
        best = category;
      }
    }
    return best;
  }

  // obradi odgovor: azurira vektor i poziciju, vraca novo stanje
  answerQuestion(question, letter) {
    if (question !== this.lastQuestion + 1) {
      throw new Error(`Ocekivano pitanje ${this.lastQuestion + 1}, stiglo ${question}.`);
    }
    const key = `${question}${String(letter).toLowerCase()}`;
    const points = Player.answerMap.get(key);
    if (!points) throw new Error(`Nepoznat odgovor: ${key}`);

    // 1. povecaj vektor
    this.vector = this.vector.map((v, i) => v + points[i]);
    this.lastQuestion = question;
    this.question = question;
    this.answers.push(key);

    // 2. korak ka kucici koja trenutno vodi
    const category = this.bestCategory();
    if (category) {
      const [hx, hy] = Player.categoryPositionMap.get(category);
      const remaining = Player.TOTAL_QUESTIONS + 1 - question; // 10, 9, ..., 1
      this.x += (hx - this.x) / remaining;
      this.y += (hy - this.y) / remaining;
    }

    const done = question === Player.TOTAL_QUESTIONS;
    return {
      name: this.name,
      x: Math.round(this.x),
      y: Math.round(this.y),
      done,
      category: done ? category : null,
    };
  }
}

module.exports = Player;