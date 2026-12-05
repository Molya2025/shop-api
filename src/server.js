require('dotenv').config();

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET орнатылмаған. .env.example файлын .env деп көшіріңіз.');
  process.exit(1);
}

const app = require('./app');
const { sequelize } = require('./models');
const { dbState } = require('./middleware/dbReady');

const PORT = process.env.PORT || 3000;

async function connectDb() {
  try {
    await sequelize.authenticate();
    await sequelize.sync(); // кестелерді құру (бар болса өзгертпейді)
    dbState.ready = true;
    console.log(`Дерекқорға қосылды (${sequelize.getDialect()})`);
  } catch (err) {
    dbState.ready = false;
    console.error('Дерекқорға қосылу қатесі:', err.message, '— 5 секундтан кейін қайталау');
    setTimeout(connectDb, 5000);
  }
}

app.listen(PORT, () => {
  console.log(`Сервер іске қосылды: http://localhost:${PORT}`);
  connectDb();
});
