// Зертханалық №9-10: Authentication және Authorization middleware
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { UnauthorizedError, ForbiddenError } = require('../errors/AppError');

// 1) Authorization тақырыбынан токенді алу, қолтаңбасын тексеру, req.user-ге сақтау
async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');

    if (!token || scheme !== 'Bearer') {
      throw new UnauthorizedError('Токен берілмеген (Authorization: Bearer <token>)');
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (e) {
      throw new UnauthorizedError(
        e.name === 'TokenExpiredError' ? 'Токен мерзімі өтті' : 'Токен жарамсыз'
      );
    }

    // Пайдаланушы өшірілген немесе рөлі өзгерген болуы мүмкін — дерекқордан тексереміз
    const user = await User.findByPk(payload.id);
    if (!user) throw new UnauthorizedError('Пайдаланушы табылмады');

    req.user = { id: user.id, name: user.name, email: user.email, role: user.role };
    next();
  } catch (err) {
    next(err);
  }
}

// 2) Рөлді тексеру: authorize('admin') немесе authorize('admin', 'customer')
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(new UnauthorizedError());
    if (!roles.includes(req.user.role)) {
      return next(new ForbiddenError(`Бұл әрекет тек ${roles.join(', ')} рөліне рұқсат етілген`));
    }
    next();
  };
}

function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  });
}

module.exports = { authenticate, authorize, signToken };
