const express = require('express');
const { query, validationResult } = require('express-validator');
const { Standing, League, Club, Match } = require('../models');
const { authenticateToken, requireModerator, optionalAuth } = require('../middleware/auth');
const { Op } = require('sequelize');

const router = express.Router();

// Get league standings
router.get('/', [
  query('league_id').isInt().withMessage('Valid league ID is required'),
  query('season').optional().isString().withMessage('Season must be a string'),
  query('refresh').optional().isBoolean().withMessage('Refresh must be a boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { league_id, season = '2024-25', refresh = false } = req.query;

    // If refresh is requested, recalculate standings
    if (refresh === 'true' || refresh === true) {
      try {
        await Standing.calculateStandingsFromMatches(parseInt(league_id), season);
      } catch (error) {
        console.error('Error refreshing standings:', error);
        return res.status(500).json({ 
          error: 'Failed to refresh standings',
          details: error.message 
        });
      }
    }

    // Get current standings
    const standings = await Standing.findAll({
      where: {
        league_id: parseInt(league_id),
        season: season
      },
      include: [
        {
          model: Club,
          as: 'club',
          attributes: ['id', 'name', 'short_name', 'logo_url', 'primary_color']
        },
        {
          model: League,
          as: 'league',
          attributes: ['id', 'name', 'country', 'level']
        }
      ],
      order: [['position', 'ASC']]
    });

    // If no standings found, try to calculate them
    if (standings.length === 0) {
      try {
        await Standing.calculateStandingsFromMatches(parseInt(league_id), season);
        
        // Fetch the newly calculated standings
        const newStandings = await Standing.findAll({
          where: {
            league_id: parseInt(league_id),
            season: season
          },
          include: [
            {
              model: Club,
              as: 'club',
              attributes: ['id', 'name', 'short_name', 'logo_url', 'primary_color']
            },
            {
              model: League,
              as: 'league',
              attributes: ['id', 'name', 'country', 'level']
            }
          ],
          order: [['position', 'ASC']]
        });
        
        return res.json({
          standings: newStandings,
          meta: {
            league_id: parseInt(league_id),
            season: season,
            total_teams: newStandings.length,
            last_updated: newStandings[0]?.last_updated || null,
            auto_calculated: true
          }
        });
      } catch (error) {
        console.error('Error calculating standings:', error);
        return res.status(500).json({ 
          error: 'Failed to calculate standings',
          details: error.message 
        });
      }
    }

    res.json({
      standings: standings,
      meta: {
        league_id: parseInt(league_id),
        season: season,
        total_teams: standings.length,
        last_updated: standings[0]?.last_updated || null,
        auto_calculated: false
      }
    });
  } catch (error) {
    console.error('Error fetching standings:', error);
    res.status(500).json({ 
      error: 'Failed to fetch standings',
      details: error.message 
    });
  }
});

// Get standings for a specific club
router.get('/club/:clubId', [
  query('season').optional().isString().withMessage('Season must be a string')
], async (req, res) => {
  try {
    const { clubId } = req.params;
    const { season = '2024-25' } = req.query;

    const standing = await Standing.findOne({
      where: {
        club_id: parseInt(clubId),
        season: season
      },
      include: [
        {
          model: Club,
          as: 'club',
          attributes: ['id', 'name', 'short_name', 'logo_url', 'primary_color']
        },
        {
          model: League,
          as: 'league',
          attributes: ['id', 'name', 'country', 'level']
        }
      ]
    });

    if (!standing) {
      return res.status(404).json({ error: 'Standing not found for this club and season' });
    }

    // Get league standings for context
    const leagueStandings = await Standing.findAll({
      where: {
        league_id: standing.league_id,
        season: season
      },
      attributes: ['club_id', 'position', 'points'],
      order: [['position', 'ASC']]
    });

    // Calculate additional stats
    const totalTeams = leagueStandings.length;
    const positionFromBottom = totalTeams - standing.position + 1;
    const pointsGap = {
      toFirst: leagueStandings[0]?.points - standing.points || 0,
      toLast: standing.points - leagueStandings[totalTeams - 1]?.points || 0
    };

    res.json({
      standing: standing,
      context: {
        total_teams: totalTeams,
        position_from_bottom: positionFromBottom,
        points_gap: pointsGap
      }
    });
  } catch (error) {
    console.error('Error fetching club standing:', error);
    res.status(500).json({ 
      error: 'Failed to fetch club standing',
      details: error.message 
    });
  }
});

// Recalculate standings for a league (moderator only)
router.post('/recalculate', [
  authenticateToken,
  requireModerator,
  query('league_id').isInt().withMessage('Valid league ID is required'),
  query('season').optional().isString().withMessage('Season must be a string')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { league_id, season = '2024-25' } = req.query;

    // Verify league exists
    const league = await League.findByPk(parseInt(league_id));
    if (!league) {
      return res.status(404).json({ error: 'League not found' });
    }

    // Calculate standings
    const standings = await Standing.calculateStandingsFromMatches(parseInt(league_id), season);

    res.json({
      message: 'Standings recalculated successfully',
      standings: standings,
      meta: {
        league_id: parseInt(league_id),
        season: season,
        total_teams: standings.length,
        recalculated_at: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error recalculating standings:', error);
    res.status(500).json({ 
      error: 'Failed to recalculate standings',
      details: error.message 
    });
  }
});

// Get standings comparison between seasons
router.get('/compare', [
  query('league_id').isInt().withMessage('Valid league ID is required'),
  query('season1').isString().withMessage('First season is required'),
  query('season2').isString().withMessage('Second season is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { league_id, season1, season2 } = req.query;

    const [standings1, standings2] = await Promise.all([
      Standing.findAll({
        where: {
          league_id: parseInt(league_id),
          season: season1
        },
        include: [{
          model: Club,
          as: 'club',
          attributes: ['id', 'name', 'short_name']
        }],
        order: [['position', 'ASC']]
      }),
      Standing.findAll({
        where: {
          league_id: parseInt(league_id),
          season: season2
        },
        include: [{
          model: Club,
          as: 'club',
          attributes: ['id', 'name', 'short_name']
        }],
        order: [['position', 'ASC']]
      })
    ]);

    // Create comparison data
    const comparison = standings1.map(s1 => {
      const s2 = standings2.find(s => s.club_id === s1.club_id);
      return {
        club: s1.club,
        season1: {
          position: s1.position,
          points: s1.points,
          goal_difference: s1.goal_difference
        },
        season2: s2 ? {
          position: s2.position,
          points: s2.points,
          goal_difference: s2.goal_difference
        } : null,
        position_change: s2 ? s1.position - s2.position : null,
        points_change: s2 ? s2.points - s1.points : null
      };
    });

    res.json({
      comparison: comparison,
      meta: {
        league_id: parseInt(league_id),
        season1: season1,
        season2: season2,
        teams_compared: comparison.filter(c => c.season2 !== null).length
      }
    });
  } catch (error) {
    console.error('Error comparing standings:', error);
    res.status(500).json({ 
      error: 'Failed to compare standings',
      details: error.message 
    });
  }
});

// Get standings statistics
router.get('/stats', [
  query('league_id').isInt().withMessage('Valid league ID is required'),
  query('season').optional().isString().withMessage('Season must be a string')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { league_id, season = '2024-25' } = req.query;

    const standings = await Standing.findAll({
      where: {
        league_id: parseInt(league_id),
        season: season
      },
      include: [{
        model: Club,
        as: 'club',
        attributes: ['id', 'name', 'short_name']
      }],
      order: [['position', 'ASC']]
    });

    if (standings.length === 0) {
      return res.status(404).json({ error: 'No standings found for this league and season' });
    }

    // Calculate statistics
    const totalMatches = standings.reduce((sum, s) => sum + s.matches_played, 0);
    const totalGoals = standings.reduce((sum, s) => sum + s.goals_for, 0);
    const avgGoalsPerMatch = totalMatches > 0 ? (totalGoals / totalMatches).toFixed(2) : 0;
    
    const topScorer = standings.reduce((max, s) => s.goals_for > max.goals_for ? s : max);
    const bestDefense = standings.reduce((min, s) => s.goals_against < min.goals_against ? s : min);
    const bestGoalDiff = standings.reduce((max, s) => s.goal_difference > max.goal_difference ? s : max);
    
    const stats = {
      league_summary: {
        total_teams: standings.length,
        total_matches_played: totalMatches / 2, // Divide by 2 since each match involves 2 teams
        total_goals_scored: totalGoals,
        average_goals_per_match: parseFloat(avgGoalsPerMatch)
      },
      leaders: {
        top_team: {
          club: standings[0].club,
          position: standings[0].position,
          points: standings[0].points
        },
        top_scorer: {
          club: topScorer.club,
          goals_for: topScorer.goals_for
        },
        best_defense: {
          club: bestDefense.club,
          goals_against: bestDefense.goals_against
        },
        best_goal_difference: {
          club: bestGoalDiff.club,
          goal_difference: bestGoalDiff.goal_difference
        }
      },
      distribution: {
        points_range: {
          highest: standings[0].points,
          lowest: standings[standings.length - 1].points,
          gap: standings[0].points - standings[standings.length - 1].points
        },
        form_distribution: {
          wins: standings.reduce((sum, s) => sum + s.wins, 0),
          draws: standings.reduce((sum, s) => sum + s.draws, 0),
          losses: standings.reduce((sum, s) => sum + s.losses, 0)
        }
      }
    };

    res.json({
      statistics: stats,
      meta: {
        league_id: parseInt(league_id),
        season: season,
        last_updated: standings[0]?.last_updated || null
      }
    });
  } catch (error) {
    console.error('Error fetching standings statistics:', error);
    res.status(500).json({ 
      error: 'Failed to fetch standings statistics',
      details: error.message 
    });
  }
});

module.exports = router;