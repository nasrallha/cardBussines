const { DataTypes } = require("sequelize");
const sequelize = require("../config/connectDB");

const GoogleCard = sequelize.define(
  "GoogleCard",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    serial: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    branch: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    company: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    nfc_url: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    map_url: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    employee: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    count1: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0.0,
    },
    paymentType: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "cash",
    },
    createdDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    UUID: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: DataTypes.UUIDV4,
    },
  },
  {
    timestamps: true,
    tableName: "googleCard",
  },
);

module.exports = GoogleCard;
