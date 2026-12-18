const test = require('node:test');
const assert = require('node:assert');
const KnapsackOptimizer = require('../src/services/KnapsackOptimizer');
const MenuItem = require('../src/services/MenuItem');

const rand = (n) => Math.floor(Math.random() * n);

test('hasil DP sama dengan brute force (300 data acak)', () => {
  const optimizer = new KnapsackOptimizer(500);
  for (let t = 0; t < 300; t++) {
    const items = KnapsackOptimizer.SLOTS.flatMap((mealSlot) =>
      Array.from({ length: 1 + rand(5) }, (_, i) =>
        new MenuItem({ id: i, mealSlot, price: 500 * (1 + rand(40)), protein: rand(30), calories: rand(800), rating: rand(51) / 10 })
      )
    );
    const budget = 500 * rand(100);
    const max = { protein: Math.max(...items.map((i) => i.protein)), calories: Math.max(...items.map((i) => i.calories)) };
    const [a, b, c] = KnapsackOptimizer.SLOTS.map((s) => items.filter((i) => i.mealSlot === s));
    let best = null;
    const all = [];
    for (const x of a) for (const y of b) for (const z of c) {
      if (x.price + y.price + z.price > budget) continue;
      const score = x.score(max) + y.score(max) + z.score(max);
      all.push(score);
      if (best === null || score > best) best = score;
    }
    const got = optimizer.solve(items, budget);
    const top = optimizer.solveTop(items, budget, 10).map((o) => o.score.toFixed(6));
    assert.deepStrictEqual(top, all.sort((p, q) => q - p).slice(0, 10).map((s) => s.toFixed(6)));
    if (best === null) assert.strictEqual(got, null);
    else {
      assert.ok(Math.abs(got.score - best) < 1e-6);
      assert.ok(got.price <= budget);
    }
  }
});
