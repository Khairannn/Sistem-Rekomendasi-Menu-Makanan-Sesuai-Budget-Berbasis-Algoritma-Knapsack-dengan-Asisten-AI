class MenuItem {
  constructor({ id, name, mealSlot, price, protein, calories, rating }) {
    Object.assign(this, { id, name, mealSlot, price, protein, calories, rating });
  }

  // Skor berbobot: 0.5 protein + 0.3 kalori + 0.2 rating (dinormalisasi)
  score(max) {
    return (
      0.5 * (this.protein / (max.protein || 1)) +
      0.3 * (this.calories / (max.calories || 1)) +
      0.2 * (this.rating / 5)
    );
  }
}
module.exports = MenuItem;
