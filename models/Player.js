const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Player = sequelize.define('Player', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  date_of_birth: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  nationality: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  position: {
    type: DataTypes.ENUM(
      'GK', 'CB', 'LB', 'RB', 'LWB', 'RWB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'LW', 'RW', 'CF', 'ST'
    ),
    allowNull: false
  },
  height: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Height in centimeters'
  },
  weight: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Weight in kilograms'
  },
  jersey_number: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 1,
      max: 99
    }
  },
  market_value: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: true,
    defaultValue: 0,
    comment: 'Market value in euros'
  },
  contract_until: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  club_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'clubs',
      key: 'id'
    }
  },
  photo_url: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  // Stats fields
  goals: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  assists: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  appearances: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  yellow_cards: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  red_cards: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  tableName: 'players',
  timestamps: true,
  indexes: [
    {
      fields: ['club_id']
    },
    {
      fields: ['position']
    },
    {
      fields: ['nationality']
    },
    {
      fields: ['name']
    },
    {
      unique: true,
      fields: ['club_id', 'jersey_number'],
      where: {
        club_id: {
          [sequelize.Sequelize.Op.ne]: null
        },
        jersey_number: {
          [sequelize.Sequelize.Op.ne]: null
        }
      }
    }
  ]
});

module.exports = Player;