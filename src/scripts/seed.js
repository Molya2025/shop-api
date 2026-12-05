// Әкімшіні және бастапқы тауарларды құру: npm run seed
// admin рөлі API арқылы емес, осы сенімді скрипт арқылы тағайындалады.
require('dotenv').config();
const { sequelize, User, Product } = require('../models');

async function main() {
  await sequelize.sync();

  const email = (process.env.ADMIN_EMAIL || 'admin@shop.kz').toLowerCase();
  const [admin, created] = await User.findOrCreate({
    where: { email },
    defaults: {
      name: process.env.ADMIN_NAME || 'Admin',
      email,
      password: process.env.ADMIN_PASSWORD || 'Admin123!',
      role: 'admin',
    },
  });
  if (!created && admin.role !== 'admin') await admin.update({ role: 'admin' });
  console.log(created ? `Әкімші құрылды: ${email}` : `Әкімші бар: ${email}`);

  const items = [
    { name: 'Ноутбук', description: '15.6", 16GB RAM', price: 450000, stock: 10, category: 'electronics' },
    { name: 'Тінтуір', description: 'Сымсыз', price: 8500, stock: 50, category: 'electronics' },
    { name: 'Кітап: Абай жолы', price: 6000, stock: 20, category: 'books' },
  ];
  for (const item of items) {
    await Product.findOrCreate({ where: { name: item.name }, defaults: item });
  }
  console.log(`Тауарлар саны: ${await Product.count()}`);

  await sequelize.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
