const { DataTypes } = require('sequelize');
const sequelize = require('../config/connectDB.js'); 

const User = sequelize.define('User', {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  username: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  avater: {
    type: DataTypes.STRING,
    allowNull: true,
  }
}, {
 timestamps: true,
  tableName: 'users'
});

module.exports = User;
