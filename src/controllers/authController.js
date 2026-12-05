const { User } = require('../models');
const { signToken } = require('../middleware/auth');
const { ConflictError, ForbiddenError, UnauthorizedError } = require('../errors/AppError');

// POST /api/register
async function register(req, res) {
  const { name, email, password, role } = req.body;

  // Клиент өзіне admin рөлін бере алмайды — тек сенімді әкімшілік механизм арқылы
  if (role && role !== 'customer') {
    throw new ForbiddenError('admin рөлін тек әкімші тағайындай алады');
  }

  const exists = await User.findOne({ where: { email: email.trim().toLowerCase() } });
  if (exists) throw new ConflictError('Бұл email бұрын тіркелген');

  const user = await User.create({ name: name.trim(), email, password, role: 'customer' });

  res.status(201).json({
    success: true,
    message: 'Тіркелу сәтті өтті',
    user: user.toJSON(),
  });
}

// POST /api/login
async function login(req, res) {
  const { email, password } = req.body;

  const user = await User.scope('withPassword').findOne({
    where: { email: email.trim().toLowerCase() },
  });

  // Қай өріс қате екенін ашпаймыз — бірдей хабарлама
  if (!user || !(await user.checkPassword(password))) {
    throw new UnauthorizedError('Email немесе пароль қате');
  }

  res.json({
    success: true,
    message: 'Жүйеге кіру сәтті',
    token: signToken(user),
    tokenType: 'Bearer',
    user: user.toJSON(),
  });
}

// GET /api/profile
async function profile(req, res) {
  const user = await User.findByPk(req.user.id);
  res.json({ success: true, user });
}

module.exports = { register, login, profile };
