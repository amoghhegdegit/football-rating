const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Contribution = sequelize.define('Contribution', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  type: {
    type: DataTypes.ENUM(
      'player_update', 'transfer_report', 'match_result', 'club_update', 
      'market_value', 'player_stats', 'correction'
    ),
    allowNull: false
  },
  entity_type: {
    type: DataTypes.ENUM('player', 'club', 'match', 'transfer', 'league'),
    allowNull: false
  },
  entity_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'ID of the entity being updated'
  },
  field_name: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: 'Specific field being updated'
  },
  old_value: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Previous value (JSON string for complex data)'
  },
  new_value: {
    type: DataTypes.TEXT,
    allowNull: false,
    comment: 'Proposed new value (JSON string for complex data)'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'User description of the change'
  },
  source: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: 'Source of information (URL, etc.)'
  },
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected', 'needs_review'),
    allowNull: false,
    defaultValue: 'pending'
  },
  reviewed_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  reviewed_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  review_notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  priority: {
    type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'),
    allowNull: false,
    defaultValue: 'medium'
  },
  points_awarded: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Points given to user for this contribution'
  }
}, {
  tableName: 'contributions',
  timestamps: true,
  indexes: [
    {
      fields: ['user_id']
    },
    {
      fields: ['type']
    },
    {
      fields: ['entity_type', 'entity_id']
    },
    {
      fields: ['status']
    },
    {
      fields: ['reviewed_by']
    },
    {
      fields: ['priority']
    },
    {
      fields: ['createdAt']
    }
  ]
});

module.exports = Contribution;