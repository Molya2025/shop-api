// Зертханалық №7: Sequelize арқылы дерекқорға қосылу.
// Әдепкі бойынша SQLite (сервер орнатудың қажеті жоқ), бірақ .env арқылы
// MySQL немесе Postgres-ке ауыстыруға болады.
const { Sequelize } = require('sequelize');

const dialect = process.env.DB_DIALECT || 'sqlite';

const sequelize =
  dialect === 'sqlite'
    ? new Sequelize({
        dialect: 'sqlite',
        storage: process.env.DB_STORAGE || 'database.sqlite',
        logging: false,
      })
    : new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
        dialect,
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT,
        logging: false,
      });

module.exports = sequelize;
