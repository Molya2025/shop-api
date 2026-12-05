const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Product = sequelize.define(
  'Product',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: { msg: 'Мұндай атаулы тауар бар' },
      validate: {
        notEmpty: { msg: 'Тауар атауы бос болмауы керек' },
        len: { args: [2, 100], msg: 'Атауы 2-100 таңба аралығында болуы керек' },
      },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      validate: { len: { args: [0, 1000], msg: 'Сипаттама 1000 таңбадан аспауы керек' } },
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        isDecimal: { msg: 'Баға сан болуы керек' },
        min: { args: [0.01], msg: 'Баға 0-ден үлкен болуы керек' },
      },
      get() {
        const v = this.getDataValue('price');
        return v === null || v === undefined ? v : Number(v);
      },
    },
    stock: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        isInt: { msg: 'Қойма саны бүтін сан болуы керек' },
        min: { args: [0], msg: 'Қойма саны теріс болмауы керек' },
      },
    },
    category: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'general',
    },
  },
  { tableName: 'products' }
);

module.exports = Product;
