const router = require('express').Router();
const h = require('../utils/asyncHandler');
const { authenticate, authorize } = require('../middleware/auth');
const { validateBody, validateIdParam } = require('../middleware/validate');
const { authLimiter } = require('../middleware/rateLimiter');
const auth = require('../controllers/authController');
const products = require('../controllers/productController');
const orders = require('../controllers/orderController');
const users = require('../controllers/userController');

// ---- Валидация схемалары ----
const registerSchema = {
  name: { required: true, type: 'string', min: 2, max: 50 },
  email: { required: true, type: 'email' },
  password: { required: true, type: 'password' },
  role: { type: 'string', enum: ['admin', 'customer'] },
};
const loginSchema = {
  email: { required: true, type: 'email' },
  password: { required: true, type: 'string' },
};
const productSchema = {
  name: { required: true, type: 'string', min: 2, max: 100 },
  description: { type: 'string', max: 1000 },
  price: { required: true, type: 'number', min: 0.01 },
  stock: { type: 'integer', min: 0 },
  category: { type: 'string', min: 2, max: 50 },
};
const orderSchema = {
  productId: { required: true, type: 'integer', min: 1 },
  quantity: { required: true, type: 'integer', min: 1 },
};
const roleSchema = { role: { required: true, type: 'string', enum: ['admin', 'customer'] } };

// ---- Аутентификация (барлық пайдаланушы) ----
router.post('/register', authLimiter, validateBody(registerSchema), h(auth.register));
router.post('/login', authLimiter, validateBody(loginSchema), h(auth.login));
router.get('/profile', authenticate, h(auth.profile));

// ---- Ресурс: тауарлар ----
router.get('/products', h(products.list));
router.get('/products/:id', validateIdParam, h(products.getOne));
router.post('/products', authenticate, authorize('admin'), validateBody(productSchema), h(products.create));
router.put(
  '/products/:id',
  authenticate,
  authorize('admin'),
  validateIdParam,
  validateBody(productSchema, { partial: true }),
  h(products.update)
);
router.delete('/products/:id', authenticate, authorize('admin'), validateIdParam, h(products.remove));

// ---- Тапсырыстар: customer өз тапсырыстары, admin барлығы ----
router.post('/orders', authenticate, authorize('customer'), validateBody(orderSchema), h(orders.create));
router.get('/orders/my', authenticate, h(orders.myOrders));
router.get('/orders', authenticate, authorize('admin'), h(orders.listAll));
router.patch('/orders/:id/cancel', authenticate, validateIdParam, h(orders.cancel));

// ---- Пайдаланушыларды басқару (тек admin) ----
router.get('/users', authenticate, authorize('admin'), h(users.list));
router.patch(
  '/users/:id/role',
  authenticate,
  authorize('admin'),
  validateIdParam,
  validateBody(roleSchema),
  h(users.changeRole)
);

module.exports = router;
