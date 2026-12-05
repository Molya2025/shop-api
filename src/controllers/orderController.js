const { sequelize, Order, Product, User } = require('../models');
const {
  NotFoundError,
  ForbiddenError,
  UnprocessableError,
  ConflictError,
} = require('../errors/AppError');

// POST /api/orders — customer өзіне тапсырыс береді
async function create(req, res) {
  const { productId, quantity } = req.body;

  const order = await sequelize.transaction(async (t) => {
    const product = await Product.findByPk(productId, { transaction: t });
    if (!product) throw new NotFoundError(`id=${productId} тауар табылмады`);

    // Бизнес-ереже: қоймада жеткілікті тауар болуы керек -> 422
    if (product.stock < quantity) {
      throw new UnprocessableError(`Қоймада тек ${product.stock} дана бар`);
    }

    await product.update({ stock: product.stock - quantity }, { transaction: t });
    return Order.create(
      { userId: req.user.id, productId, quantity, total: product.price * quantity },
      { transaction: t }
    );
  });

  res.status(201).json({ success: true, message: 'Тапсырыс қабылданды', data: order });
}

// GET /api/orders/my — тек өз тапсырыстары
async function myOrders(req, res) {
  const orders = await Order.findAll({
    where: { userId: req.user.id },
    include: [{ model: Product, attributes: ['id', 'name', 'price'] }],
    order: [['id', 'DESC']],
  });
  res.json({ success: true, data: orders });
}

// GET /api/orders — admin барлығын көреді
async function listAll(req, res) {
  const orders = await Order.findAll({
    include: [
      { model: Product, attributes: ['id', 'name'] },
      { model: User, attributes: ['id', 'name', 'email'] },
    ],
    order: [['id', 'DESC']],
  });
  res.json({ success: true, data: orders });
}

// PATCH /api/orders/:id/cancel — иесі немесе admin
async function cancel(req, res) {
  const order = await Order.findByPk(req.params.id);
  if (!order) throw new NotFoundError('Тапсырыс табылмады');

  if (req.user.role !== 'admin' && order.userId !== req.user.id) {
    throw new ForbiddenError('Бұл тапсырыс сізге тиесілі емес');
  }
  if (order.status === 'cancelled') throw new ConflictError('Тапсырыс бұрын бас тартылған');

  await sequelize.transaction(async (t) => {
    await Product.increment('stock', { by: order.quantity, where: { id: order.productId }, transaction: t });
    await order.update({ status: 'cancelled' }, { transaction: t });
  });

  res.json({ success: true, message: 'Тапсырыстан бас тартылды', data: order });
}

module.exports = { create, myOrders, listAll, cancel };
