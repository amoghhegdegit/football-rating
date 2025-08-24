const sequelize = require('../config/database');

// Import all models
const League = require('./League');
const Club = require('./Club');
const Player = require('./Player');
const Match = require('./Match');
const MatchEvent = require('./MatchEvent');
const Transfer = require('./Transfer');
const User = require('./User');
const Contribution = require('./Contribution');
const PlayerValue = require('./PlayerValue');
const Standing = require('./Standing');

// Define associations

// League associations
League.hasMany(Club, { foreignKey: 'league_id', as: 'clubs' });
League.hasMany(Match, { foreignKey: 'league_id', as: 'matches' });

// Club associations
Club.belongsTo(League, { foreignKey: 'league_id', as: 'league' });
Club.hasMany(Player, { foreignKey: 'club_id', as: 'players' });
Club.hasMany(Match, { foreignKey: 'home_club_id', as: 'homeMatches' });
Club.hasMany(Match, { foreignKey: 'away_club_id', as: 'awayMatches' });
Club.hasMany(Transfer, { foreignKey: 'from_club_id', as: 'playersOut' });
Club.hasMany(Transfer, { foreignKey: 'to_club_id', as: 'playersIn' });
Club.hasMany(User, { foreignKey: 'favorite_club_id', as: 'fans' });

// Player associations
Player.belongsTo(Club, { foreignKey: 'club_id', as: 'club' });
Player.hasMany(MatchEvent, { foreignKey: 'player_id', as: 'matchEvents' });
Player.hasMany(MatchEvent, { foreignKey: 'related_player_id', as: 'relatedEvents' });
Player.hasMany(Transfer, { foreignKey: 'player_id', as: 'transfers' });
Player.hasMany(PlayerValue, { foreignKey: 'player_id', as: 'marketValues' });

// Match associations
Match.belongsTo(League, { foreignKey: 'league_id', as: 'league' });
Match.belongsTo(Club, { foreignKey: 'home_club_id', as: 'homeClub' });
Match.belongsTo(Club, { foreignKey: 'away_club_id', as: 'awayClub' });
Match.hasMany(MatchEvent, { foreignKey: 'match_id', as: 'events' });

// MatchEvent associations
MatchEvent.belongsTo(Match, { foreignKey: 'match_id', as: 'match' });
MatchEvent.belongsTo(Player, { foreignKey: 'player_id', as: 'player' });
MatchEvent.belongsTo(Player, { foreignKey: 'related_player_id', as: 'relatedPlayer' });

// Transfer associations
Transfer.belongsTo(Player, { foreignKey: 'player_id', as: 'player' });
Transfer.belongsTo(Club, { foreignKey: 'from_club_id', as: 'fromClub' });
Transfer.belongsTo(Club, { foreignKey: 'to_club_id', as: 'toClub' });

// User associations
User.belongsTo(Club, { foreignKey: 'favorite_club_id', as: 'favoriteClub' });
User.hasMany(Contribution, { foreignKey: 'user_id', as: 'contributions' });
User.hasMany(Contribution, { foreignKey: 'reviewed_by', as: 'reviewedContributions' });

// Contribution associations
Contribution.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Contribution.belongsTo(User, { foreignKey: 'reviewed_by', as: 'reviewer' });

// PlayerValue associations
PlayerValue.belongsTo(Player, { foreignKey: 'player_id', as: 'player' });

// Standing associations
League.hasMany(Standing, { foreignKey: 'league_id', as: 'standings' });
Standing.belongsTo(League, { foreignKey: 'league_id', as: 'league' });
Club.hasMany(Standing, { foreignKey: 'club_id', as: 'standings' });
Standing.belongsTo(Club, { foreignKey: 'club_id', as: 'club' });

// Export all models and sequelize instance
module.exports = {
  sequelize,
  League,
  Club,
  Player,
  Match,
  MatchEvent,
  Transfer,
  User,
  Contribution,
  PlayerValue,
  Standing
};

// Function to sync database
module.exports.syncDatabase = async (force = false) => {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');
    
    await sequelize.sync({ force });
    console.log('Database synchronized successfully.');
    
    return true;
  } catch (error) {
    console.error('Database synchronization failed:', error.message);
    return false;
  }
};