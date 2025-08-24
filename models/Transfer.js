const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Transfer = sequelize.define('Transfer', {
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
  from_club_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'clubs',
      key: 'id'
    },
    comment: 'Null for youth academy graduates or free agents'
  },
  to_club_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'clubs',
      key: 'id'
    }
  },
  transfer_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  transfer_type: {
    type: DataTypes.ENUM('permanent', 'loan', 'free', 'youth_promotion', 'retirement'),
    allowNull: false,
    defaultValue: 'permanent'
  },
  fee: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: true,
    comment: 'Transfer fee in euros'
  },
  fee_currency: {
    type: DataTypes.STRING(3),
    allowNull: true,
    defaultValue: 'EUR'
  },
  loan_end_date: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    comment: 'End date for loan transfers'
  },
  contract_length: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Contract length in years'
  },
  season: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: '2024-25'
  },
  window: {
    type: DataTypes.ENUM('summer', 'winter', 'emergency'),
    allowNull: false,
    defaultValue: 'summer'
  },
  status: {
    type: DataTypes.ENUM('rumor', 'confirmed', 'official', 'cancelled'),
    allowNull: false,
    defaultValue: 'rumor'
  },
  source: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: 'Source of transfer information'
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'transfers',
  timestamps: true,
  indexes: [
    {
      fields: ['player_id']
    },
    {
      fields: ['from_club_id']
    },
    {
      fields: ['to_club_id']
    },
    {
      fields: ['transfer_date']
    },
    {
      fields: ['transfer_type']
    },
    {
      fields: ['status']
    },
    {
      fields: ['season']
    }
  ],
  validate: {
    loanEndDate() {
      if (this.transfer_type === 'loan' && !this.loan_end_date) {
        throw new Error('Loan transfers must have an end date');
      }
    },
    differentClubs() {
      if (this.from_club_id && this.from_club_id === this.to_club_id) {
        throw new Error('From and to clubs must be different');
      }
    }
  }
});

module.exports = Transfer;