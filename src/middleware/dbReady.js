// 503 Service Unavailable: дерекқор қосылмаған болса, API сұраныстарын қабылдамау
const { ServiceUnavailableError } = require('../errors/AppError');

const state = { ready: false };

function dbReady(req, res, next) {
  if (!state.ready) return next(new ServiceUnavailableError('Дерекқор әзірге қолжетімсіз'));
  next();
}

module.exports = { dbReady, dbState: state };
