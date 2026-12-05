# Shop API — Зертханалық жұмыстар №7, №8, №9-10

Node.js + Express + Sequelize негізіндегі интернет-дүкен API-і.

## Жоба туралы

**Shop API** — қарапайым интернет-дүкеннің серверлік бөлігі (REST API). Жүйеде екі рөл бар:

- **customer** (сатып алушы) — тіркеліп, жүйеге кіреді, тауарларды көреді, тапсырыс береді, тек өз тапсырыстарын көреді және олардан бас тарта алады;
- **admin** (әкімші) — тауарларды қосады, өзгертеді, жояды, барлық тапсырыстар мен пайдаланушыларды көреді, пайдаланушыға рөл тағайындайды.

Жоба үш зертханалық жұмысты бір жүйеде біріктіреді: дерекқормен жұмыс (№7), деректерді тексеру мен қателерді өңдеу (№8), аутентификация және авторизация (№9-10). Сонымен қатар жобада браузерде тексеруге арналған қарапайым веб-бет, Postman коллекциясы және автоматты тесттер бар.

### Технологиялар

| Технология | Мақсаты |
|---|---|
| Node.js, Express | HTTP сервер және маршруттау |
| Sequelize + SQLite | ORM және дерекқор (MySQL/Postgres-ке ауыстыруға болады) |
| bcryptjs | Парольді хэштеу |
| jsonwebtoken | JWT токен жасау және тексеру |
| express-rate-limit | Сұраныс санын шектеу (429) |
| dotenv | `.env` баптаулары |
| node:test | Автоматты тесттер |

### Жоба құрылымы

```
shop-api/
├── public/index.html          # Браузерде тексеруге арналған бет
├── src/
│   ├── app.js                 # Express қосымшасы
│   ├── server.js              # Серверді және дерекқорды іске қосу
│   ├── config/db.js           # Sequelize қосылымы
│   ├── models/                # User, Product, Order және байланыстар
│   ├── controllers/           # auth, product, order, user логикасы
│   ├── routes/index.js        # API маршруттары және валидация схемалары
│   ├── middleware/            # auth, validate, errorHandler, rateLimiter, dbReady
│   ├── errors/AppError.js     # Бизнес-қате кластары
│   ├── utils/asyncHandler.js
│   └── scripts/seed.js        # Әкімші мен бастапқы тауарларды құру
├── tests/api.test.js          # 18 автотест
├── postman_collection.json
└── .env.example
```

### Дерекқор схемасы

```
users (id, name, email UNIQUE, password [bcrypt], role: admin|customer)
  │ 1
  │
  │ N
orders (id, userId → users, productId → products, quantity, total, status: new|paid|cancelled)
  │ N
  │
  │ 1
products (id, name UNIQUE, description, price, stock, category)
```

| Зертхана | Не орындалды | Қай файлда |
|---|---|---|
| №7 Дерекқормен байланыстыру | Sequelize арқылы қосылу (SQLite әдепкі, MySQL/Postgres `.env` арқылы), `User`, `Product`, `Order` модельдері, 1:N байланыстар, CRUD, транзакциялар | `src/config/db.js`, `src/models/*` |
| №8 Валидация және қателер | Сұраныс валидациясы (400), модель валидациясы (422), 9 бизнес-қате класы, бірыңғай қате өңдегіш | `src/middleware/validate.js`, `src/errors/AppError.js`, `src/middleware/errorHandler.js` |
| №9-10 Аутентификация және авторизация | bcrypt хэштеу, JWT, `authenticate` және `authorize` middleware, `admin`/`customer` рөлдері | `src/middleware/auth.js`, `src/controllers/authController.js` |

## Іске қосу

```bash
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm run seed              # әкімші (admin@shop.kz / Admin123!) және тауарлар
npm start                 # http://localhost:3000
npm test                  # 18 автотест
```

Браузерде: `http://localhost:3000` — тіркелу, кіру, профиль, тауар қосу/жою.
Postman: `postman_collection.json` файлын импорттаңыз.

## API маршруттары

| № | Әдіс | Маршрут | Қолжетімділік |
|---|---|---|---|
| 1 | POST | `/api/register` | Барлығы |
| 2 | POST | `/api/login` | Барлығы |
| 3 | GET | `/api/products`, `/api/products/:id` | Барлығы |
| 4 | GET | `/api/profile` | Аутентификациядан өткен |
| 5 | POST | `/api/products` | Тек admin |
| 6 | PUT | `/api/products/:id` | Тек admin |
| 7 | DELETE | `/api/products/:id` | Тек admin |
| + | POST | `/api/orders` | Тек customer |
| + | GET | `/api/orders/my` | Аутентификациядан өткен (тек өз тапсырыстары) |
| + | PATCH | `/api/orders/:id/cancel` | Тапсырыс иесі немесе admin |
| + | GET | `/api/orders`, `/api/users` | Тек admin |
| + | PATCH | `/api/users/:id/role` | Тек admin (admin рөлін тағайындау) |

**Рөл қауіпсіздігі:** тіркелгенде рөл әрқашан `customer`. Клиент `role: "admin"` жіберсе — `403`.
Admin рөлі тек `npm run seed` скрипті немесе басқа admin `PATCH /api/users/:id/role` арқылы беріледі.

## Бизнес-қателер (Зертханалық №8)

| Код | Класс | Жобада қашан |
|---|---|---|
| 400 | `BadRequestError` | Міндетті өріс жоқ, email форматы қате, бұзылған JSON, қате `id` |
| 401 | `UnauthorizedError` | Токен жоқ/жарамсыз/мерзімі өткен, қате email немесе пароль |
| 403 | `ForbiddenError` | customer тауар қосады, біреудің тапсырысынан бас тарту, тіркелуде admin рөлін сұрау |
| 404 | `NotFoundError` | Тауар, тапсырыс, пайдаланушы немесе маршрут жоқ |
| 409 | `ConflictError` | Email бұрын тіркелген, тауар атауы қайталанады, тапсырыс бұрын бас тартылған |
| 422 | `UnprocessableError` | Модель валидациясы өтпеді, қоймада тауар жеткіліксіз, admin өз рөлін алып тастайды |
| 429 | `TooManyRequestsError` | 15 минутта 20-дан көп login/register әрекеті |
| 500 | `InternalServerError` | Күтпеген қате |
| 503 | `ServiceUnavailableError` | Дерекқорға қосылу жоқ (`/api/health` да 503 қайтарады) |

Қате жауабының форматы:

```json
{
  "success": false,
  "error": {
    "status": 400,
    "code": "BAD_REQUEST",
    "message": "Валидация қатесі",
    "details": [{ "field": "email", "message": "email форматы қате" }]
  }
}
```

## Тест сценарийлері (Зертханалық №9-10, 6-бөлім)

| № | Сценарий | Күтілетін | Нәтиже |
|---|---|---|---|
| 1 | Жаңа пайдаланушыны тіркеу | 201 | ✔ |
| 2 | Қате email арқылы тіркелу | 400 | ✔ |
| 3 | Дұрыс логин және пароль | 200 + JWT | ✔ |
| 4 | Қате пароль | 401 | ✔ |
| 5 | Токенсіз профиль | 401 | ✔ |
| 6 | Customer токенімен профиль | 200 | ✔ |
| 7 | Customer тауар қосады | 403 | ✔ |
| 8 | Admin ресурс қосады | 201 | ✔ |
| 9 | Admin ресурс жояды | 200 | ✔ |
| 10 | Жарамсыз JWT | 401 | ✔ |

Қосымша 404, 409, 422, 429, 503 тесттері `tests/api.test.js` файлында.

## MySQL-ге ауыстыру

```bash
npm install mysql2
```

`.env` ішінде: `DB_DIALECT=mysql`, `DB_HOST`, `DB_PORT=3306`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`.
