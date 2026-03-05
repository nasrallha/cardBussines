const { DataTypes } = require("sequelize");
const sequelize = require("../config/connectDB");

const PersonalCard = sequelize.define(
  "PersonalCard",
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
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    ar_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    company: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    ar_company: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    job: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    ar_job: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    phone1: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    phone2: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    whatsapp: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    description: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    ar_description: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    website_url: {
      type: DataTypes.STRING,
      allowNull: true,
    },
     tiktok_url: {
      type: DataTypes.STRING,
      allowNull: true,
    },
     instagram_url: {
      type: DataTypes.STRING,
      allowNull: true,
    },
     snapChat_url: {
      type: DataTypes.STRING,
      allowNull: true,
    },
     catalog_url: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    map_url: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    employee: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    cardImage: {
      type: DataTypes.STRING,
      allowNull: true,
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
      defaultValue:'cash'
    },
    createdDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      defaultValue:DataTypes.NOW
    },
    UUID: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: DataTypes.UUIDV4,
    },
  },
  {
    timestamps: true,
    tableName: "personalCard",
  },
);

module.exports = PersonalCard;
