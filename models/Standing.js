const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Standing = sequelize.define('Standing', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  league_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'leagues',
      key: 'id'
    }
  },
  club_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'clubs',
      key: 'id'
    }
  },
  season: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: '2024-25'
  },
  position: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1
    }
  },
  matches_played: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  wins: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  draws: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  losses: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  goals_for: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  goals_against: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  goal_difference: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  points: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  home_wins: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  home_draws: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  home_losses: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  away_wins: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  away_draws: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  away_losses: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  last_updated: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'standings',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['league_id', 'club_id', 'season']
    },
    {
      fields: ['league_id', 'season']
    },
    {
      fields: ['position']
    },
    {
      fields: ['points']
    }
  ],
  hooks: {
    beforeSave: (standing) => {
      // Calculate goal difference
      standing.goal_difference = standing.goals_for - standing.goals_against;
      
      // Validate that matches played equals sum of wins, draws, losses
      const totalResults = standing.wins + standing.draws + standing.losses;
      if (standing.matches_played !== totalResults) {
        throw new Error('Matches played must equal sum of wins, draws, and losses');
      }
      
      // Validate home and away stats
      const homeTotal = standing.home_wins + standing.home_draws + standing.home_losses;
      const awayTotal = standing.away_wins + standing.away_draws + standing.away_losses;
      
      if (standing.wins !== standing.home_wins + standing.away_wins) {
        throw new Error('Total wins must equal sum of home and away wins');
      }
      
      if (standing.draws !== standing.home_draws + standing.away_draws) {
        throw new Error('Total draws must equal sum of home and away draws');
      }
      
      if (standing.losses !== standing.home_losses + standing.away_losses) {
        throw new Error('Total losses must equal sum of home and away losses');
      }
      
      // Update last_updated timestamp
      standing.last_updated = new Date();
    }
  }
});

// Instance methods
Standing.prototype.calculatePoints = function(pointsForWin = 3, pointsForDraw = 1) {
  return (this.wins * pointsForWin) + (this.draws * pointsForDraw);
};

Standing.prototype.getForm = function(matches) {
  // Get last 5 matches for form calculation
  // This would need to be implemented with actual match data
  return 'WWDLW'; // Example form string
};

Standing.prototype.getWinPercentage = function() {
  if (this.matches_played === 0) return 0;
  return ((this.wins / this.matches_played) * 100).toFixed(1);
};

Standing.prototype.getPointsPerGame = function() {
  if (this.matches_played === 0) return 0;
  return (this.points / this.matches_played).toFixed(2);
};

// Class methods
Standing.calculateStandingsFromMatches = async function(leagueId, season = '2024-25') {
  const { Match, Club } = require('./index');
  
  try {
    // Get all finished matches for the league and season
    const matches = await Match.findAll({
      where: {
        league_id: leagueId,
        season: season,
        status: 'finished',
        home_score: { [require('sequelize').Op.ne]: null },
        away_score: { [require('sequelize').Op.ne]: null }
      },
      include: [
        { model: Club, as: 'homeClub' },
        { model: Club, as: 'awayClub' }
      ]
    });
    
    // Get all clubs in the league
    const clubs = await Club.findAll({
      where: { league_id: leagueId, is_active: true }
    });
    
    // Initialize standings data
    const standingsData = {};
    clubs.forEach(club => {
      standingsData[club.id] = {
        league_id: leagueId,
        club_id: club.id,
        season: season,
        matches_played: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        goals_for: 0,
        goals_against: 0,
        goal_difference: 0,
        points: 0,
        home_wins: 0,
        home_draws: 0,
        home_losses: 0,
        away_wins: 0,
        away_draws: 0,
        away_losses: 0
      };
    });
    
    // Process each match
    matches.forEach(match => {
      const homeId = match.home_club_id;
      const awayId = match.away_club_id;
      const homeScore = match.home_score;
      const awayScore = match.away_score;
      
      // Update matches played
      standingsData[homeId].matches_played++;
      standingsData[awayId].matches_played++;
      
      // Update goals
      standingsData[homeId].goals_for += homeScore;
      standingsData[homeId].goals_against += awayScore;
      standingsData[awayId].goals_for += awayScore;
      standingsData[awayId].goals_against += homeScore;
      
      // Determine result and update stats
      if (homeScore > awayScore) {
        // Home win
        standingsData[homeId].wins++;
        standingsData[homeId].home_wins++;
        standingsData[homeId].points += 3;
        
        standingsData[awayId].losses++;
        standingsData[awayId].away_losses++;
      } else if (homeScore < awayScore) {
        // Away win
        standingsData[awayId].wins++;
        standingsData[awayId].away_wins++;
        standingsData[awayId].points += 3;
        
        standingsData[homeId].losses++;
        standingsData[homeId].home_losses++;
      } else {
        // Draw
        standingsData[homeId].draws++;
        standingsData[homeId].home_draws++;
        standingsData[homeId].points += 1;
        
        standingsData[awayId].draws++;
        standingsData[awayId].away_draws++;
        standingsData[awayId].points += 1;
      }
      
      // Update goal difference
      standingsData[homeId].goal_difference = standingsData[homeId].goals_for - standingsData[homeId].goals_against;
      standingsData[awayId].goal_difference = standingsData[awayId].goals_for - standingsData[awayId].goals_against;
    });
    
    // Sort standings by points, then goal difference, then goals for
    const sortedStandings = Object.values(standingsData).sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.goal_difference !== a.goal_difference) return b.goal_difference - a.goal_difference;
      return b.goals_for - a.goals_for;
    });
    
    // Assign positions
    sortedStandings.forEach((standing, index) => {
      standing.position = index + 1;
    });
    
    // Delete existing standings for this league and season
    await Standing.destroy({
      where: {
        league_id: leagueId,
        season: season
      }
    });
    
    // Create new standings
    await Standing.bulkCreate(sortedStandings);
    
    return sortedStandings;
  } catch (error) {
    console.error('Error calculating standings:', error);
    throw error;
  }
};

module.exports = Standing;