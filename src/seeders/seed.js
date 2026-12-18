const bcrypt = require('bcryptjs');
const { sequelize, User, Allergen, Menu } = require('../models');

// Data contoh. Ganti dengan harga dan gizi hasil surveimu sendiri.
// [nama, waktu, harga, protein(g), kalori, rating, alergen]
const MENUS = [
  ['Nasi kuning', 'sarapan', 9000, 11, 460, 4.4, ['telur']],
  ['Ketoprak', 'sarapan', 11000, 13, 430, 4.3, ['kacang', 'kedelai']],
  ['Oatmeal susu pisang', 'sarapan', 12000, 12, 350, 4.2, ['susu', 'gluten']],
  ['Pisang dan telur rebus', 'sarapan', 6000, 8, 250, 3.9, ['telur']],
  ['Nasi pecel', 'sarapan', 8500, 11, 420, 4.3, ['kacang']],
  ['Ayam bakar nasi', 'siang', 18000, 30, 620, 4.7, []],
  ['Nasi rames', 'siang', 12000, 17, 580, 4.2, ['telur']],
  ['Mie ayam', 'siang', 12000, 18, 550, 4.5, ['gluten']],
  ['Nasi ikan tongkol', 'siang', 14000, 25, 540, 4.3, ['ikan']],
  ['Sayur asem tahu tempe', 'siang', 9000, 14, 420, 4.0, ['kedelai']],
  ['Capcay ayam', 'malam', 15000, 19, 420, 4.3, []],
  ['Sate ayam lontong', 'malam', 18000, 26, 590, 4.7, ['kacang', 'kedelai']],
  ['Nasi goreng ayam', 'malam', 14000, 19, 640, 4.5, ['telur']],
  ['Sop ayam nasi', 'malam', 13000, 22, 450, 4.4, []],
  ['Nasi tahu telur', 'malam', 10000, 15, 510, 4.1, ['telur', 'kedelai']],
  ['Nasi uduk telur', 'sarapan', 8000, 12, 450, 4.3, ['telur']],
  ['Roti telur', 'sarapan', 7000, 10, 300, 4.0, ['telur', 'gluten']],
  ['Bubur ayam', 'sarapan', 10000, 14, 370, 4.5, ['kedelai']],
  ['Lontong sayur', 'sarapan', 9000, 8, 400, 4.1, []],
  ['Nasi tempe orek', 'siang', 10000, 15, 520, 4.2, ['kedelai']],
  ['Nasi ayam geprek', 'siang', 15000, 27, 700, 4.6, ['gluten']],
  ['Gado-gado', 'siang', 13000, 16, 480, 4.4, ['kacang', 'kedelai']],
  ['Nasi telur sayur', 'siang', 11000, 13, 500, 4.0, ['telur']],
  ['Soto ayam', 'malam', 12000, 20, 430, 4.5, []],
  ['Mi goreng telur', 'malam', 12000, 14, 600, 4.1, ['telur', 'gluten']],
  ['Nasi goreng udang', 'malam', 17000, 21, 650, 4.6, ['udang']],
  ['Pecel lele', 'malam', 16000, 24, 620, 4.4, ['ikan']],
];

async function seed() {
  await sequelize.sync({ force: true });
  const names = ['telur', 'gluten', 'kedelai', 'kacang', 'udang', 'ikan', 'susu'];
  const allergens = await Promise.all(names.map((name) => Allergen.create({ name })));
  await Promise.all(
    MENUS.map(async ([name, mealSlot, price, protein, calories, rating, tags]) => {
      const menu = await Menu.create({ name, mealSlot, price, protein, calories, rating });
      await menu.setAllergens(allergens.filter((a) => tags.includes(a.name)));
    })
  );
  await User.create({
    name: 'Admin Demo',
    email: 'demo@kos.id',
    passwordHash: await bcrypt.hash('demo1234', 10),
    isAdmin: true,
  });
}

if (require.main === module) {
  seed()
    .then(() => console.log('Database terisi. Login: demo@kos.id / demo1234'))
    .finally(() => sequelize.close());
}
module.exports = seed;
