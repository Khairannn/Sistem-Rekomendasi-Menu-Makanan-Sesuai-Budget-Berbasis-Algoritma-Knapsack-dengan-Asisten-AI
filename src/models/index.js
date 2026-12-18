const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Fungsi, bukan objek bersama: Sequelize mengubah objek definisi tiap kolom
const text = () => ({ type: DataTypes.STRING, allowNull: false });
const int = () => ({ type: DataTypes.INTEGER, allowNull: false, validate: { min: 0 } });

const User = sequelize.define('User', {
  name: text(),
  email: { ...text(), unique: true },
  passwordHash: text(),
  isAdmin: { type: DataTypes.BOOLEAN, defaultValue: false },
});
const Allergen = sequelize.define('Allergen', { name: { ...text(), unique: true } });
const Menu = sequelize.define('Menu', {
  name: text(),
  mealSlot: { ...text(), validate: { isIn: [['sarapan', 'siang', 'malam']] } },
  price: {
    ...int(),
    validate: {
      min: 500,
      kelipatan(v) {
        if (v % 500 !== 0) throw new Error('Harga harus kelipatan Rp500');
      },
    },
  },
  protein: int(),
  calories: int(),
  rating: { type: DataTypes.FLOAT, allowNull: false, validate: { min: 0, max: 5 } },
});
const Recommendation = sequelize.define('Recommendation', {
  budget: int(),
  totalPrice: int(),
  score: { type: DataTypes.FLOAT, allowNull: false },
});
const RecommendationItem = sequelize.define('RecommendationItem', { mealSlot: text() });

User.belongsToMany(Allergen, { through: 'UserAllergens' });
Allergen.belongsToMany(User, { through: 'UserAllergens' });
Menu.belongsToMany(Allergen, { through: 'MenuAllergens' });
Allergen.belongsToMany(Menu, { through: 'MenuAllergens' });
User.hasMany(Recommendation);
Recommendation.belongsTo(User);
Recommendation.hasMany(RecommendationItem, { onDelete: 'CASCADE' });
RecommendationItem.belongsTo(Menu);
Menu.hasMany(RecommendationItem, { onDelete: 'CASCADE' });

module.exports = { sequelize, User, Allergen, Menu, Recommendation, RecommendationItem };
