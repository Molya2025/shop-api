const { User } = require('../models');
const { NotFoundError, UnprocessableError } = require('../errors/AppError');

// GET /api/users (admin)
async function list(req, res) {
  const users = await User.findAll({ order: [['id', 'ASC']] });
  res.json({ success: true, data: users });
}

// PATCH /api/users/:id/role (admin) — admin рөлін тағайындаудың сенімді механизмі
async function changeRole(req, res) {
  const user = await User.findByPk(req.params.id);
  if (!user) throw new NotFoundError('Пайдаланушы табылмады');

  // Бизнес-ереже: әкімші өз рөлін төмендете алмайды (жүйе әкімшісіз қалмауы үшін)
  if (user.id === req.user.id && req.body.role !== 'admin') {
    throw new UnprocessableError('Өз admin рөліңізді алып тастай алмайсыз');
  }

  await user.update({ role: req.body.role });
  res.json({ success: true, message: 'Рөл өзгертілді', data: user });
}

module.exports = { list, changeRole };
