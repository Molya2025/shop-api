// Зертханалық №8: сұраныс денесін валидациялау (кітапханасыз, қарапайым схема).
// Схема мысалы: { email: { required: true, type: 'email' }, price: { type: 'number', min: 0 } }
const { BadRequestError } = require('../errors/AppError');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function checkField(name, value, rule) {
  const empty = value === undefined || value === null || (typeof value === 'string' && value.trim() === '');
  if (empty) return rule.required ? `${name} өрісі міндетті` : null;

  switch (rule.type) {
    case 'string':
      if (typeof value !== 'string') return `${name} мәтін болуы керек`;
      if (rule.min !== undefined && value.trim().length < rule.min) return `${name} кемінде ${rule.min} таңба болуы керек`;
      if (rule.max !== undefined && value.length > rule.max) return `${name} ${rule.max} таңбадан аспауы керек`;
      break;
    case 'email':
      if (typeof value !== 'string' || !EMAIL_RE.test(value.trim())) return `${name} форматы қате`;
      break;
    case 'password':
      if (typeof value !== 'string' || value.length < 6) return `${name} кемінде 6 таңба болуы керек`;
      if (!/[A-Za-zА-Яа-я]/.test(value) || !/\d/.test(value)) return `${name} әріп пен саннан тұруы керек`;
      break;
    case 'number':
      if (typeof value !== 'number' || Number.isNaN(value)) return `${name} сан болуы керек`;
      if (rule.min !== undefined && value < rule.min) return `${name} ${rule.min}-ден кем болмауы керек`;
      break;
    case 'integer':
      if (!Number.isInteger(value)) return `${name} бүтін сан болуы керек`;
      if (rule.min !== undefined && value < rule.min) return `${name} ${rule.min}-ден кем болмауы керек`;
      break;
    default:
      break;
  }
  if (rule.enum && !rule.enum.includes(value)) return `${name} мәні: ${rule.enum.join(', ')}`;
  return null;
}

// partial = true болса (PUT/PATCH), міндетті өрістер тексерілмейді
function validateBody(schema, { partial = false } = {}) {
  return (req, res, next) => {
    const body = req.body || {};
    const details = [];

    for (const [field, rule] of Object.entries(schema)) {
      const r = partial ? { ...rule, required: false } : rule;
      const msg = checkField(field, body[field], r);
      if (msg) details.push({ field, message: msg });
    }

    const unknown = Object.keys(body).filter((k) => !(k in schema));
    unknown.forEach((field) => details.push({ field, message: `${field} өрісіне рұқсат жоқ` }));

    if (partial && details.length === 0 && Object.keys(body).length === 0) {
      details.push({ field: null, message: 'Жаңарту үшін кемінде бір өріс керек' });
    }

    if (details.length) return next(new BadRequestError('Валидация қатесі', details));
    next();
  };
}

function validateIdParam(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return next(new BadRequestError('id оң бүтін сан болуы керек'));
  }
  req.params.id = id;
  next();
}

module.exports = { validateBody, validateIdParam };
