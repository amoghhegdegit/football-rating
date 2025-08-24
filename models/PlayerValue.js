const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PlayerValue = sequelize.define('PlayerValue', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  player_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'players',
      key: 'id'
    }
  },
  market_value: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
    comment: 'Market value in euros'
  },
  currency: {
    type: DataTypes.STRING(3),
    allowNull: false,
    defaultValue: 'EUR'
  },
  valuation_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  source: {
    type: DataTypes.ENUM('transfermarkt', 'manual', 'calculated', 'transfer_based'),
    allowNull: false,
    defaultValue: 'manual'
  },
  confidence_score: {
    type: DataTypes.DECIMAL(3, 2),
    allowNull: true,
    comment: 'Confidence score from 0.00 to 1.00'
  },
  age_at_valuation: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  season: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: '2024-25'
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'player_values',
  timestamps: true,
  indexes: [
    {
      fields: ['player_id']
    },
    {
      fields: ['valuation_date']
    },
    {
      fields: ['source']
    },
    {
      fields: ['player_id', 'valuation_date'],
      unique: false
    }
  ],
  validate: {
    confidenceRange() {
      if (this.confidence_score !== null && (this.confidence_score < 0 || this.confidence_score > 1)) {
        throw new Error('Confidence score must be between 0.00 and 1.00');
      }
    },
    positiveValue() {
      if (this.market_value < 0) {
        throw new Error('Market value must be positive');
      }
    }
  }
});

module.exports = PlayerValue;