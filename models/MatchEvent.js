const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const MatchEvent = sequelize.define('MatchEvent', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  match_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'matches',
      key: 'id'
    }
  },
  player_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'players',
      key: 'id'
    }
  },
  type: {
    type: DataTypes.ENUM(
      'goal', 'penalty_goal', 'own_goal', 'yellow_card', 'red_card', 
      'substitution_in', 'substitution_out', 'assist'
    ),
    allowNull: false
  },
  minute: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 120
    }
  },
  extra_time: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 0,
    comment: 'Additional minutes (injury time)'
  },
  related_player_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'players',
      key: 'id'
    },
    comment: 'For substitutions (player being replaced) or assists'
  },
  description: {
    type: DataTypes.STRING(255),
    allowNull: true
  }
}, {
  tableName: 'match_events',
  timestamps: true,
  indexes: [
    {
      fields: ['match_id']
    },
    {
      fields: ['player_id']
    },
    {
      fields: ['type']
    },
    {
      fields: ['minute']
    }
  ]
});

module.exports = MatchEvent;