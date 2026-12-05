const {
  UniqueConstraintError,
  ValidationError,
  ForeignKeyConstraintError,
  ConnectionError,
} = require('sequelize');
const {
  AppError,
  BadRequestError,
  ConflictError,
  NotFoundError,
  UnprocessableError,
  InternalServerError,
  ServiceUnavailableError,
} = require('../errors/AppError');

// Белгісіз маршрут -> 404
function notFound(req, res, next) {
  next(new NotFoundError(`Маршрут табылмады: ${req.method} ${req.originalUrl}`));
}

// Кез келген қатені бірыңғай AppError-ға айналдыру
function toAppError(err) {
  if (err instanceof AppError) return err;

  // Бұзылған JSON денесі
  if (err.type === 'entity.parse.failed') return new BadRequestError('JSON форматы қате');

  // Sequelize қателері (UniqueConstraintError — ValidationError-дың ұрпағы, сондықтан бірінші)
  if (err instanceof UniqueConstraintError) {
    const details = err.errors.map((e) => ({ field: e.path, message: e.message }));
    return new ConflictError(details[0]?.message || 'Мұндай жазба бар', details);
  }
  if (err instanceof ValidationError) {
    const details = err.errors.map((e) => ({ field: e.path, message: e.message }));
    return new UnprocessableError('Модель валидациясынан өтпеді', details);
  }
  if (err instanceof ForeignKeyConstraintError) {
    return new ConflictError('Байланысқан жазба бар немесе жоқ');
  }
  if (err instanceof ConnectionError) {
    return new ServiceUnavailableError('Дерекқор қолжетімсіз');
  }
  return new InternalServerError();
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const appErr = toAppError(err);
  // Күтпеген қателерді ғана логқа жазамыз
  if (!(err instanceof AppError) && appErr.status >= 500) console.error(err);

  const body = {
    success: false,
    error: { status: appErr.status, code: appErr.code, message: appErr.message },
  };
  if (appErr.details) body.error.details = appErr.details;
  res.status(appErr.status).json(body);
}

module.exports = { notFound, errorHandler };
