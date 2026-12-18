const router = require('express').Router();
const auth = require('../controllers/authController');
const rec = require('../controllers/recommendationController');
const menu = require('../controllers/menuController');

const login = (req, res, next) => (req.session.user ? next() : res.redirect('/login'));
const admin = (req, res, next) => (req.session.user.isAdmin ? next() : res.status(403).send('Khusus admin'));

router.get('/login', auth.form);
router.post('/login', auth.login);
router.post('/register', auth.register);
router.post('/logout', auth.logout);

router.use(login);
router.get('/', rec.home);
router.post('/recommend', rec.recommend);
router.get('/history', rec.history);
router.get('/menus', admin, menu.list);
router.post('/menus', admin, menu.save);
router.post('/menus/:id', admin, menu.save);
router.post('/menus/:id/delete', admin, menu.remove);

module.exports = router;
