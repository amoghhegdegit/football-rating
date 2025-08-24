const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Match = sequelize.define('Match', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  home_club_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'clubs',
      key: 'id'
    }
  },
  away_club_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'clubs',
      key: 'id'
    }
  },
  league_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'leagues',
      key: 'id'
    }
  },
  match_date: {
    type: DataTypes.DATE,
    allowNull: false
  },
  season: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: '2024-25'
  },
  matchday: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Round/Gameweek number'
  },
  home_score: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: null,
    validate: {
      min: 0
    }
  },
  away_score: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: null,
    validate: {
      min: 0
    }
  },
  status: {
    type: DataTypes.ENUM('scheduled', 'live', 'finished', 'postponed', 'cancelled'),
    allowNull: false,
    defaultValue: 'scheduled'
  },
  venue: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  attendance: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 0
    }
  },
  referee: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'matches',
  timestamps: true,
  indexes: [
    {
      fields: ['league_id']
    },
    {
      fields: ['home_club_id']
    },
    {
      fields: ['away_club_id']
    },
    {
      fields: ['match_date']
    },
    {
      fields: ['season']
    },
    {
      fields: ['status']
    }
  ],
  validate: {
    differentClubs() {
      if (this.home_club_id === this.away_club_id) {
        throw new Error('Home and away clubs must be different');
      }
    }
  }
});

module.exports = Match;