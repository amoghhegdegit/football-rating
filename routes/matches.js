const express = require('express');
const { body, query, validationResult } = require('express-validator');
const { Match, Club, League, MatchEvent, Player, Standing } = require('../models');
const { authenticateToken, requireModerator, optionalAuth } = require('../middleware/auth');
const { Op } = require('sequelize');

const router = express.Router();

// Get all matches
router.get('/', [
  query('league_id').optional().isInt(),
  query('club_id').optional().isInt(),
  query('season').optional().isString(),
  query('status').optional().isIn(['scheduled', 'live', 'finished', 'postponed', 'cancelled']),
  query('date_from').optional().isISO8601(),
  query('date_to').optional().isISO8601(),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { 
      league_id, 
      club_id, 
      season, 
      status, 
      date_from, 
      date_to, 
      page = 1, 
      limit = 20 
    } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (league_id) whereClause.league_id = league_id;
    if (season) whereClause.season = season;
    if (status) whereClause.status = status;
    
    if (club_id) {
      whereClause[Op.or] = [
        { home_club_id: club_id },
        { away_club_id: club_id }
      ];
    }
    
    if (date_from || date_to) {
      whereClause.match_date = {};
      if (date_from) whereClause.match_date[Op.gte] = new Date(date_from);
      if (date_to) whereClause.match_date[Op.lte] = new Date(date_to);
    }

    const { count, rows: matches } = await Match.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Club,
          as: 'homeClub',
          attributes: ['id', 'name', 'short_name', 'logo_url']
        },
        {
          model: Club,
          as: 'awayClub',
          attributes: ['id', 'name', 'short_name', 'logo_url']
        },
        {
          model: League,
          as: 'league',
          attributes: ['id', 'name', 'country']
        }
      ],
      order: [['match_date', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      matches,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Get matches error:', error);
    res.status(500).json({ error: 'Failed to fetch matches' });
  }
});

// Get match by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const match = await Match.findByPk(id, {
      include: [
        {
          model: Club,
          as: 'homeClub',
          attributes: ['id', 'name', 'short_name', 'logo_url', 'city']
        },
        {
          model: Club,
          as: 'awayClub',
          attributes: ['id', 'name', 'short_name', 'logo_url', 'city']
        },
        {
          model: League,
          as: 'league',
          attributes: ['id', 'name', 'country', 'logo_url']
        }
      ]
    });

    if (!match) {
      return res.status(404).json({ error: 'Match not found' });
    }

    // Get match events
    const events = await MatchEvent.findAll({
      where: { match_id: id },
      include: [
        {
          model: Player,
          as: 'player',
          attributes: ['id', 'name', 'position', 'jersey_number']
        },
        {
          model: Player,
          as: 'relatedPlayer',
          attributes: ['id', 'name', 'position', 'jersey_number'],
          required: false
        }
      ],
      order: [['minute', 'ASC'], ['extra_time', 'ASC']]
    });

    // Group events by type
    const eventsByType = {
      goals: events.filter(e => ['goal', 'penalty_goal', 'own_goal'].includes(e.type)),
      cards: events.filter(e => ['yellow_card', 'red_card'].includes(e.type)),
      substitutions: events.filter(e => ['substitution_in', 'substitution_out'].includes(e.type)),
      assists: events.filter(e => e.type === 'assist')
    };

    res.json({
      match,
      events: eventsByType,
      all_events: events
    });
  } catch (error) {
    console.error('Get match error:', error);
    res.status(500).json({ error: 'Failed to fetch match' });
  }
});

// Get upcoming matches
router.get('/upcoming/fixtures', [
  query('league_id').optional().isInt(),
  query('club_id').optional().isInt(),
  query('days').optional().isInt({ min: 1, max: 30 }),
  query('limit').optional().isInt({ min: 1, max: 50 })
], async (req, res) => {
  try {
    const { league_id, club_id, days = 7, limit = 10 } = req.query;
    
    const whereClause = {
      status: 'scheduled',
      match_date: {
        [Op.gte]: new Date(),
        [Op.lte]: new Date(Date.now() + days * 24 * 60 * 60 * 1000)
      }
    };
    
    if (league_id) whereClause.league_id = league_id;
    if (club_id) {
      whereClause[Op.or] = [
        { home_club_id: club_id },
        { away_club_id: club_id }
      ];
    }

    const matches = await Match.findAll({
      where: whereClause,
      include: [
        {
          model: Club,
          as: 'homeClub',
          attributes: ['id', 'name', 'short_name', 'logo_url']
        },
        {
          model: Club,
          as: 'awayClub',
          attributes: ['id', 'name', 'short_name', 'logo_url']
        },
        {
          model: League,
          as: 'league',
          attributes: ['id', 'name', 'country']
        }
      ],
      order: [['match_date', 'ASC']],
      limit: parseInt(limit)
    });

    res.json({ upcoming_matches: matches });
  } catch (error) {
    console.error('Get upcoming matches error:', error);
    res.status(500).json({ error: 'Failed to fetch upcoming matches' });
  }
});

// Get recent results
router.get('/recent/results', [
  query('league_id').optional().isInt(),
  query('club_id').optional().isInt(),
  query('days').optional().isInt({ min: 1, max: 30 }),
  query('limit').optional().isInt({ min: 1, max: 50 })
], async (req, res) => {
  try {
    const { league_id, club_id, days = 7, limit = 10 } = req.query;
    
    const whereClause = {
      status: 'finished',
      match_date: {
        [Op.gte]: new Date(Date.now() - days * 24 * 60 * 60 * 1000),
        [Op.lte]: new Date()
      }
    };
    
    if (league_id) whereClause.league_id = league_id;
    if (club_id) {
      whereClause[Op.or] = [
        { home_club_id: club_id },
        { away_club_id: club_id }
      ];
    }

    const matches = await Match.findAll({
      where: whereClause,
      include: [
        {
          model: Club,
          as: 'homeClub',
          attributes: ['id', 'name', 'short_name', 'logo_url']
        },
        {
          model: Club,
          as: 'awayClub',
          attributes: ['id', 'name', 'short_name', 'logo_url']
        },
        {
          model: League,
          as: 'league',
          attributes: ['id', 'name', 'country']
        }
      ],
      order: [['match_date', 'DESC']],
      limit: parseInt(limit)
    });

    res.json({ recent_results: matches });
  } catch (error) {
    console.error('Get recent results error:', error);
    res.status(500).json({ error: 'Failed to fetch recent results' });
  }
});

// Create new match (Admin/Moderator only)
router.post('/', [
  authenticateToken,
  requireModerator,
  body('home_club_id')
    .isInt()
    .withMessage('Valid home club ID is required'),
  body('away_club_id')
    .isInt()
    .withMessage('Valid away club ID is required'),
  body('league_id')
    .isInt()
    .withMessage('Valid league ID is required'),
  body('match_date')
    .isISO8601()
    .withMessage('Valid match date is required'),
  body('season')
    .optional()
    .isLength({ max: 20 })
    .withMessage('Season must be less than 20 characters'),
  body('matchday')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Matchday must be a positive integer')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { home_club_id, away_club_id, league_id, ...matchData } = req.body;

    // Validate that home and away clubs are different
    if (home_club_id === away_club_id) {
      return res.status(400).json({ error: 'Home and away clubs must be different' });
    }

    // Verify clubs and league exist
    const [homeClub, awayClub, league] = await Promise.all([
      Club.findByPk(home_club_id),
      Club.findByPk(away_club_id),
      League.findByPk(league_id)
    ]);

    if (!homeClub) {
      return res.status(400).json({ error: 'Invalid home club ID' });
    }
    if (!awayClub) {
      return res.status(400).json({ error: 'Invalid away club ID' });
    }
    if (!league) {
      return res.status(400).json({ error: 'Invalid league ID' });
    }

    const match = await Match.create({
      home_club_id,
      away_club_id,
      league_id,
      ...matchData,
      season: matchData.season || '2024-25'
    });

    const matchWithDetails = await Match.findByPk(match.id, {
      include: [
        {
          model: Club,
          as: 'homeClub',
          attributes: ['id', 'name', 'short_name', 'logo_url']
        },
        {
          model: Club,
          as: 'awayClub',
          attributes: ['id', 'name', 'short_name', 'logo_url']
        },
        {
          model: League,
          as: 'league',
          attributes: ['id', 'name', 'country']
        }
      ]
    });

    res.status(201).json({
      message: 'Match created successfully',
      match: matchWithDetails
    });
  } catch (error) {
    console.error('Create match error:', error);
    res.status(500).json({ error: 'Failed to create match' });
  }
});

// Update match (Admin/Moderator only)
router.put('/:id', [
  authenticateToken,
  requireModerator,
  body('home_score')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Home score must be a non-negative integer'),
  body('away_score')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Away score must be a non-negative integer'),
  body('status')
    .optional()
    .isIn(['scheduled', 'live', 'finished', 'postponed', 'cancelled'])
    .withMessage('Invalid match status'),
  body('attendance')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Attendance must be a non-negative integer')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const updates = req.body;

    const match = await Match.findByPk(id);
    if (!match) {
      return res.status(404).json({ error: 'Match not found' });
    }

    // If updating scores, automatically set status to finished
    if ((updates.home_score !== undefined || updates.away_score !== undefined) && 
        updates.status !== 'finished') {
      updates.status = 'finished';
    }

    const oldStatus = match.status;
    await match.update(updates);

    // If match status changed to finished or scores were updated, recalculate standings
    if ((oldStatus !== 'finished' && updates.status === 'finished') || 
        (updates.home_score !== undefined || updates.away_score !== undefined)) {
      try {
        await Standing.calculateStandingsFromMatches(match.league_id, match.season);
        console.log(`Standings recalculated for league ${match.league_id}, season ${match.season}`);
      } catch (standingsError) {
        console.error('Error recalculating standings:', standingsError);
        // Don't fail the match update if standings calculation fails
      }
    }

    const updatedMatch = await Match.findByPk(id, {
      include: [
        {
          model: Club,
          as: 'homeClub',
          attributes: ['id', 'name', 'short_name', 'logo_url']
        },
        {
          model: Club,
          as: 'awayClub',
          attributes: ['id', 'name', 'short_name', 'logo_url']
        },
        {
          model: League,
          as: 'league',
          attributes: ['id', 'name', 'country']
        }
      ]
    });

    res.json({
      message: 'Match updated successfully',
      match: updatedMatch,
      standings_updated: (oldStatus !== 'finished' && updates.status === 'finished') || 
                        (updates.home_score !== undefined || updates.away_score !== undefined)
    });
  } catch (error) {
    console.error('Update match error:', error);
    res.status(500).json({ error: 'Failed to update match' });
  }
});

// Add match event (Admin/Moderator only)
router.post('/:id/events', [
  authenticateToken,
  requireModerator,
  body('player_id')
    .isInt()
    .withMessage('Valid player ID is required'),
  body('type')
    .isIn(['goal', 'penalty_goal', 'own_goal', 'yellow_card', 'red_card', 'substitution_in', 'substitution_out', 'assist'])
    .withMessage('Valid event type is required'),
  body('minute')
    .isInt({ min: 1, max: 120 })
    .withMessage('Minute must be between 1 and 120'),
  body('extra_time')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Extra time must be a non-negative integer')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id: match_id } = req.params;
    const { player_id, ...eventData } = req.body;

    // Verify match and player exist
    const [match, player] = await Promise.all([
      Match.findByPk(match_id),
      Player.findByPk(player_id)
    ]);

    if (!match) {
      return res.status(404).json({ error: 'Match not found' });
    }
    if (!player) {
      return res.status(400).json({ error: 'Invalid player ID' });
    }

    const event = await MatchEvent.create({
      match_id,
      player_id,
      ...eventData
    });

    const eventWithDetails = await MatchEvent.findByPk(event.id, {
      include: [
        {
          model: Player,
          as: 'player',
          attributes: ['id', 'name', 'position', 'jersey_number']
        }
      ]
    });

    res.status(201).json({
      message: 'Match event added successfully',
      event: eventWithDetails
    });
  } catch (error) {
    console.error('Add match event error:', error);
    res.status(500).json({ error: 'Failed to add match event' });
  }
});

// Delete match (Admin only)
router.delete('/:id', [
  authenticateToken,
  require('../middleware/auth').requireAdmin
], async (req, res) => {
  try {
    const { id } = req.params;

    const match = await Match.findByPk(id);
    if (!match) {
      return res.status(404).json({ error: 'Match not found' });
    }

    // Delete associated events first
    await MatchEvent.destroy({ where: { match_id: id } });
    
    // Delete the match
    await match.destroy();

    res.json({ message: 'Match deleted successfully' });
  } catch (error) {
    console.error('Delete match error:', error);
    res.status(500).json({ error: 'Failed to delete match' });
  }
});

module.exports = router;