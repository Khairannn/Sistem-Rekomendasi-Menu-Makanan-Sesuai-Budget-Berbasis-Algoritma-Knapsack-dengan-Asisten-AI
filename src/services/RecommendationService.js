const { sequelize, Menu, Allergen, User, Recommendation, RecommendationItem } = require('../models');
const MenuItem = require('./MenuItem');

class RecommendationService {
  constructor(optimizer, assistant) {
    this.optimizer = optimizer;
    this.assistant = assistant;
  }

  async recommend(userId, budget, allergyNames = []) {
    const [menus, user] = await Promise.all([
      Menu.findAll({ include: Allergen }),
      User.findByPk(userId, { include: Allergen }),
    ]);
    if (!user) throw new Error('Pengguna tidak ditemukan');

    const banned = new Set([...user.Allergens.map((a) => a.name), ...allergyNames]);
    const safe = menus
      .filter((m) => !m.Allergens.some((a) => banned.has(a.name)))
      .map((m) => new MenuItem(m));

    const options = this.optimizer.solveTop(safe, budget, 10);
    const result = options[0];
    if (!result) return null;

    const explanation = await this.assistant.explain(result, budget);
    await sequelize.transaction(async (transaction) => {
      const rec = await Recommendation.create(
        { UserId: userId, budget, totalPrice: result.price, score: result.score },
        { transaction }
      );
      await RecommendationItem.bulkCreate(
        result.picks.map((p) => ({ RecommendationId: rec.id, MenuId: p.id, mealSlot: p.mealSlot })),
        { transaction }
      );
    });
    return { ...result, options, budget, explanation, banned: [...banned] };
  }
}
module.exports = RecommendationService;
