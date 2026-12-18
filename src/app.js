const path = require('path');
const fs = require('fs');
const envFile = path.join(__dirname, '../.env');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

const express = require('express');
const session = require('express-session');
const { sequelize } = require('./models');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, '../public')));
app.use(express.urlencoded({ extended: false }));
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'hanya-untuk-pengembangan',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax' },
  })
);
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.rupiah = (n) => 'Rp' + Number(n).toLocaleString('id-ID');
  req.body ||= {};
  next();
});
app.use(require('./routes'));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send('Terjadi kesalahan di server');
});

if (require.main === module) {
  const port = process.env.PORT || 3000;
  sequelize.sync().then(() => app.listen(port, () => console.log(`http://localhost:${port}`)));
}
module.exports = app;
