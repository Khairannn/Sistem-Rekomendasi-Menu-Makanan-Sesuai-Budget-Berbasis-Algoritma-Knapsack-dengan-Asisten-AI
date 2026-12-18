const BaseOptimizer = require('./BaseOptimizer');

const SLOTS = ['sarapan', 'siang', 'malam'];

// Multiple-Choice Knapsack: tepat satu menu untuk setiap waktu makan.
class KnapsackOptimizer extends BaseOptimizer {
  #step;

  constructor(step = 500) {
    super();
    this.#step = step;
  }

  solve(items, budget) {
    return this.solveTop(items, budget, 1)[0] || null;
  }

  // k kombinasi terbaik, urut skor tertinggi (seri: yang lebih murah)
  solveTop(items, budget, k = 10) {
    const capacity = Math.floor(budget / this.#step);
    const max = {
      protein: Math.max(0, ...items.map((i) => i.protein)),
      calories: Math.max(0, ...items.map((i) => i.calories)),
    };
    const rank = (a, b) => (Math.abs(a.score - b.score) > 1e-9 ? b.score - a.score : a.price - b.price);
    // dp[c] = daftar k kombinasi terbaik dengan biaya <= c
    let dp = Array.from({ length: capacity + 1 }, () => [{ score: 0, price: 0, picks: [] }]);

    for (const slot of SLOTS) {
      const group = items.filter((i) => i.mealSlot === slot);
      dp = dp.map((_, c) => {
        const found = [];
        for (const item of group) {
          const cost = Math.ceil(item.price / this.#step);
          if (cost > c) continue;
          for (const prev of dp[c - cost]) {
            found.push({
              score: prev.score + item.score(max),
              price: prev.price + item.price,
              picks: [...prev.picks, item],
            });
          }
        }
        return found.sort(rank).slice(0, k);
      });
    }
    return dp[capacity];
  }
}

KnapsackOptimizer.SLOTS = SLOTS;
module.exports = KnapsackOptimizer;
