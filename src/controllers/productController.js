const { Op } = require('sequelize');
const { Product } = require('../models');
const { NotFoundError, ConflictError, BadRequestError } = require('../errors/AppError');

async function findOr404(id) {
  const product = await Product.findByPk(id);
  if (!product) throw new NotFoundError(`id=${id} тауар табылмады`);
  return product;
}

// GET /api/products?search=&category=&page=&limit=
async function list(req, res) {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new BadRequestError('page >= 1, 1 <= limit <= 100 болуы керек');
  }

  const where = {};
  if (req.query.search) where.name = { [Op.like]: `%${req.query.search}%` };
  if (req.query.category) where.category = req.query.category;

  const { rows, count } = await Product.findAndCountAll({
    where,
    limit,
    offset: (page - 1) * limit,
    order: [['id', 'ASC']],
  });

  res.json({ success: true, total: count, page, limit, data: rows });
}

// GET /api/products/:id
async function getOne(req, res) {
  res.json({ success: true, data: await findOr404(req.params.id) });
}

// POST /api/products (admin)
async function create(req, res) {
  const exists = await Product.findOne({ where: { name: req.body.name.trim() } });
  if (exists) throw new ConflictError('Мұндай атаулы тауар бар');

  const product = await Product.create(req.body);
  res.status(201).json({ success: true, message: 'Тауар қосылды', data: product });
}

// PUT /api/products/:id (admin)
async function update(req, res) {
  const product = await findOr404(req.params.id);
  await product.update(req.body);
  res.json({ success: true, message: 'Тауар жаңартылды', data: product });
}

// DELETE /api/products/:id (admin)
async function remove(req, res) {
  const product = await findOr404(req.params.id);
  await product.destroy();
  res.json({ success: true, message: `id=${req.params.id} тауар жойылды` });
}

module.exports = { list, getOne, create, update, remove };
