// 429 Too Many Requests: логин/тіркелуге брутфорс шабуылынан қорғау
const rateLimit = require('express-rate-limit');
const { TooManyRequestsError } = require('../errors/AppError');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.AUTH_RATE_LIMIT) || 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next) =>
    next(new TooManyRequestsError('Кіру әрекеттері тым көп. 15 минуттан кейін қайталаңыз')),
});

module.exports = { authLimiter };
