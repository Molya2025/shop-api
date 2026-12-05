const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const sequelize = require('../config/db');

const ROLES = ['admin', 'customer'];

const User = sequelize.define(
  'User',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: {
      type: DataTypes.STRING(50),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Аты бос болмауы керек' },
        len: { args: [2, 50], msg: 'Аты 2-50 таңба аралығында болуы керек' },
      },
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: { msg: 'Бұл email бұрын тіркелген' },
      validate: { isEmail: { msg: 'Email форматы қате' } },
      set(value) {
        this.setDataValue('email', String(value).trim().toLowerCase());
      },
    },
    password: { type: DataTypes.STRING, allowNull: false },
    role: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'customer',
      validate: { isIn: { args: [ROLES], msg: `Рөл тек: ${ROLES.join(', ')}` } },
    },
  },
  {
    tableName: 'users',
    defaultScope: { attributes: { exclude: ['password'] } },
    scopes: { withPassword: { attributes: {} } },
    hooks: {
      // Парольді bcrypt арқылы хэштеу (тек өзгерген кезде)
      async beforeSave(user) {
        if (user.changed('password')) {
          user.password = await bcrypt.hash(user.password, 10);
        }
      },
    },
  }
);

User.prototype.checkPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

User.prototype.toJSON = function () {
  const { password, ...rest } = this.get();
  return rest;
};

User.ROLES = ROLES;
module.exports = User;
