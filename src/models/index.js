// Модельдер мен олардың байланыстары (1:N)
const sequelize = require('../config/db');
const User = require('./User');
const Product = require('./Product');
const Order = require('./Order');

User.hasMany(Order, { foreignKey: { name: 'userId', allowNull: false }, onDelete: 'CASCADE' });
Order.belongsTo(User, { foreignKey: 'userId' });

Product.hasMany(Order, { foreignKey: { name: 'productId', allowNull: false }, onDelete: 'CASCADE' });
Order.belongsTo(Product, { foreignKey: 'productId' });

module.exports = { sequelize, User, Product, Order };
