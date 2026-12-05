// Зертханалық №8: бизнес-қателер. Әр HTTP коды үшін жеке класс.
class AppError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = this.constructor.name;
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

class BadRequestError extends AppError {
  constructor(message = 'Сұраныс қате', details) {
    super(400, 'BAD_REQUEST', message, details);
  }
}

class UnauthorizedError extends AppError {
  constructor(message = 'Аутентификация қажет') {
    super(401, 'UNAUTHORIZED', message);
  }
}

class ForbiddenError extends AppError {
  constructor(message = 'Бұл әрекетке құқығыңыз жоқ') {
    super(403, 'FORBIDDEN', message);
  }
}

class NotFoundError extends AppError {
  constructor(message = 'Ресурс табылмады') {
    super(404, 'NOT_FOUND', message);
  }
}

class ConflictError extends AppError {
  constructor(message = 'Ресурс қайшылығы', details) {
    super(409, 'CONFLICT', message, details);
  }
}

class UnprocessableError extends AppError {
  constructor(message = 'Деректерді өңдеу мүмкін емес', details) {
    super(422, 'UNPROCESSABLE_CONTENT', message, details);
  }
}

class TooManyRequestsError extends AppError {
  constructor(message = 'Сұраныстар тым көп, кейінірек қайталаңыз') {
    super(429, 'TOO_MANY_REQUESTS', message);
  }
}

class InternalServerError extends AppError {
  constructor(message = 'Сервердің ішкі қатесі') {
    super(500, 'INTERNAL_SERVER_ERROR', message);
  }
}

class ServiceUnavailableError extends AppError {
  constructor(message = 'Сервис уақытша қолжетімсіз') {
    super(503, 'SERVICE_UNAVAILABLE', message);
  }
}

module.exports = {
  AppError,
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  UnprocessableError,
  TooManyRequestsError,
  InternalServerError,
  ServiceUnavailableError,
};
