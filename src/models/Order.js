const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Order = sequelize.define(
  'Order',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        isInt: { msg: 'Саны бүтін сан болуы керек' },
        min: { args: [1], msg: 'Саны кемінде 1 болуы керек' },
      },
    },
    total: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      get() {
        const v = this.getDataValue('total');
        return v === null || v === undefined ? v : Number(v);
      },
    },
    status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'new',
      validate: { isIn: { args: [['new', 'paid', 'cancelled']], msg: 'Статус қате' } },
    },
  },
  { tableName: 'orders' }
);

module.exports = Order;
