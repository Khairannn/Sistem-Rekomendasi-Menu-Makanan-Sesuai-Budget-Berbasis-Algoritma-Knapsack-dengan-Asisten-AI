const { Menu, Allergen } = require('../models');

async function page(res, extra = {}, status = 200) {
  const [menus, allergens] = await Promise.all([
    Menu.findAll({ include: Allergen, order: [['mealSlot', 'DESC'], ['name', 'ASC']] }),
    Allergen.findAll({ order: [['name', 'ASC']] }),
  ]);
  res.status(status).render('menus', { menus, allergens, edit: null, error: null, ...extra });
}

exports.list = async (req, res) => {
  const edit = req.query.edit ? await Menu.findByPk(req.query.edit, { include: Allergen }) : null;
  await page(res, { edit });
};

exports.save = async (req, res) => {
  const { name, mealSlot, price, protein, calories, rating } = req.body;
  const data = { name: String(name || '').trim(), mealSlot, price, protein, calories, rating };
  const menu = req.params.id ? await Menu.findByPk(req.params.id) : Menu.build();
  if (!menu) return res.sendStatus(404);
  try {
    if (!data.name) throw new Error('Nama menu wajib diisi');
    await menu.set(data).save();
    const ids = [].concat(req.body.allergens || []);
    await menu.setAllergens(await Allergen.findAll({ where: { id: ids } }));
  } catch (err) {
    return page(res, { error: err.message }, 400);
  }
  res.redirect('/menus');
};

exports.remove = async (req, res) => {
  await Menu.destroy({ where: { id: req.params.id } });
  res.redirect('/menus');
};
