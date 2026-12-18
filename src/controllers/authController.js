const bcrypt = require('bcryptjs');
const { User } = require('../models');

const startSession = (req, res, user) =>
  req.session.regenerate(() => {
    req.session.user = { id: user.id, name: user.name, isAdmin: user.isAdmin };
    res.redirect('/');
  });

exports.form = (req, res) => res.render('login', { error: null });

exports.login = async (req, res) => {
  const { email = '', password = '' } = req.body;
  const user = await User.findOne({ where: { email: email.trim().toLowerCase() } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).render('login', { error: 'Email atau password salah' });
  }
  startSession(req, res, user);
};

exports.register = async (req, res) => {
  const { name = '', email = '', password = '' } = req.body;
  if (!name.trim() || !email.includes('@') || password.length < 8) {
    return res.status(400).render('login', { error: 'Isi nama, email valid, dan password minimal 8 karakter' });
  }
  const mail = email.trim().toLowerCase();
  if (await User.findOne({ where: { email: mail } })) {
    return res.status(400).render('login', { error: 'Email sudah terdaftar' });
  }
  const user = await User.create({ name: name.trim(), email: mail, passwordHash: await bcrypt.hash(password, 10) });
  startSession(req, res, user);
};

exports.logout = (req, res) => req.session.destroy(() => res.redirect('/login'));
