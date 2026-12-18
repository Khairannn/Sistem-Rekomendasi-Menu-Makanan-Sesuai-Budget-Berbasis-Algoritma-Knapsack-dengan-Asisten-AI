const { Allergen, User, Recommendation, RecommendationItem, Menu } = require('../models');
const RecommendationService = require('../services/RecommendationService');
const KnapsackOptimizer = require('../services/KnapsackOptimizer');
const AIAssistant = require('../services/AIAssistant');

const assistant = new AIAssistant(process.env.GEMINI_API_KEY, process.env.GEMINI_MODEL || undefined);
const service = new RecommendationService(new KnapsackOptimizer(500), assistant);

async function page(req, res, extra = {}, status = 200) {
  const [allergens, user] = await Promise.all([
    Allergen.findAll({ order: [['name', 'ASC']] }),
    User.findByPk(req.session.user.id, { include: Allergen }),
  ]);
  res.status(status).render('index', {
    allergens,
    mine: user.Allergens.map((a) => a.name),
    result: null,
    error: null,
    command: '',
    budget: '',
    parsed: null,
    ...extra,
  });
}

exports.home = (req, res) => page(req, res);

exports.recommend = async (req, res) => {
  const command = String(req.body.command || '').trim().slice(0, 300);
  const all = await Allergen.findAll();
  const names = all.map((a) => a.name);
  const checked = [].concat(req.body.allergies || []).filter((n) => names.includes(n));

  const user = await User.findByPk(req.session.user.id);
  await user.setAllergens(all.filter((a) => checked.includes(a.name)));

  const parsed = command ? await assistant.parse(command, names) : null;
  // Perintah teks diutamakan, formulir dipakai jika teks tidak menyebut budget
  const budget = parsed?.budget || Number(req.body.budget);
  const form = { command, budget, parsed };

  if (!Number.isInteger(budget) || budget < 1000 || budget > 1000000) {
    return page(req, res, { ...form, error: 'Masukkan budget antara Rp1.000 dan Rp1.000.000' }, 400);
  }
  const result = await service.recommend(user.id, budget, parsed?.allergies);
  page(req, res, {
    ...form,
    result,
    error: result ? null : 'Tidak ada kombinasi 3 menu yang muat. Naikkan budget atau periksa alergi.',
  });
};

exports.history = async (req, res) => {
  const list = await Recommendation.findAll({
    where: { UserId: req.session.user.id },
    include: { model: RecommendationItem, include: Menu },
    order: [['id', 'DESC']],
    limit: 20,
  });
  res.render('history', { list });
};
