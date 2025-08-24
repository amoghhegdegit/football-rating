const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const League = sequelize.define('League', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true
  },
  country: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  tier: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    validate: {
      min: 1,
      max: 10
    }
  },
  season: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: '2024-25'
  },
  logo_url: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'leagues',
  timestamps: true,
  indexes: [
    {
      fields: ['country']
    },
    {
      fields: ['tier']
    }
  ]
});

module.exports = League;