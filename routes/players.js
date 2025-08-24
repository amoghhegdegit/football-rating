const express = require('express');
const { body, query, validationResult } = require('express-validator');
const { Player, Club, League, Transfer, MatchEvent } = require('../models');
const { authenticateToken, requireModerator, optionalAuth } = require('../middleware/auth');
const { Op } = require('sequelize');

const router = express.Router();

// Get all players
router.get('/', [
  query('club_id').optional().isInt(),
  query('position').optional().isString(),
  query('nationality').optional().isString(),
  query('search').optional().isString(),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { club_id, position, nationality, search, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = { is_active: true };
    if (club_id) whereClause.club_id = club_id;
    if (position) whereClause.position = position;
    if (nationality) whereClause.nationality = { [Op.iLike]: `%${nationality}%` };
    if (search) {
      whereClause.name = { [Op.iLike]: `%${search}%` };
    }

    const { count, rows: players } = await Player.findAndCountAll({
      where: whereClause,
      include: [{
        model: Club,
        as: 'club',
        attributes: ['id', 'name', 'logo_url'],
        include: [{
          model: League,
          as: 'league',
          attributes: ['id', 'name', 'country']
        }]
      }],
      order: [['name', 'ASC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      players,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Get players error:', error);
    res.status(500).json({ error: 'Failed to fetch players' });
  }
});

// Get player by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const player = await Player.findByPk(id, {
      include: [
        {
          model: Club,
          as: 'club',
          attributes: ['id', 'name', 'logo_url', 'country'],
          include: [{
            model: League,
            as: 'league',
            attributes: ['id', 'name', 'country']
          }]
        }
      ]
    });

    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }

    // Get transfer history
    const transfers = await Transfer.findAll({
      where: { player_id: id },
      include: [
        {
          model: Club,
          as: 'fromClub',
          attributes: ['id', 'name', 'logo_url']
        },
        {
          model: Club,
          as: 'toClub',
          attributes: ['id', 'name', 'logo_url']
        }
      ],
      order: [['transfer_date', 'DESC']]
    });

    // Get recent match events (goals, cards, etc.)
    const recentEvents = await MatchEvent.findAll({
      where: { player_id: id },
      include: [{
        model: require('../models').Match,
        as: 'match',
        attributes: ['id', 'match_date', 'home_score', 'away_score'],
        include: [
          {
            model: Club,
            as: 'homeClub',
            attributes: ['id', 'name', 'short_name']
          },
          {
            model: Club,
            as: 'awayClub',
            attributes: ['id', 'name', 'short_name']
          }
        ]
      }],
      order: [['createdAt', 'DESC']],
      limit: 10
    });

    // Calculate age if date_of_birth exists
    let age = null;
    if (player.date_of_birth) {
      const today = new Date();
      const birthDate = new Date(player.date_of_birth);
      age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
    }

    res.json({
      player: {
        ...player.toJSON(),
        age
      },
      transfers,
      recent_events: recentEvents
    });
  } catch (error) {
    console.error('Get player error:', error);
    res.status(500).json({ error: 'Failed to fetch player' });
  }
});

// Get player statistics
router.get('/:id/stats', [
  query('season').optional().isString(),
  query('competition').optional().isString()
], async (req, res) => {
  try {
    const { id } = req.params;
    const { season, competition } = req.query;

    const player = await Player.findByPk(id);
    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }

    // Build where clause for match events
    const eventWhereClause = { player_id: id };
    const matchWhereClause = {};
    
    if (season) matchWhereClause.season = season;
    if (competition) {
      // This would need to be implemented based on how competitions are stored
      // For now, we'll use league_id if provided
    }

    // Get all match events for the player
    const events = await MatchEvent.findAll({
      where: eventWhereClause,
      include: [{
        model: require('../models').Match,
        as: 'match',
        where: matchWhereClause,
        attributes: ['id', 'match_date', 'season']
      }],
      order: [['createdAt', 'DESC']]
    });

    // Calculate statistics
    const stats = {
      appearances: 0,
      goals: 0,
      penalty_goals: 0,
      own_goals: 0,
      assists: 0,
      yellow_cards: 0,
      red_cards: 0,
      substitutions_in: 0,
      substitutions_out: 0
    };

    const matchesPlayed = new Set();

    events.forEach(event => {
      matchesPlayed.add(event.match_id);
      
      switch (event.type) {
        case 'goal':
          stats.goals++;
          break;
        case 'penalty_goal':
          stats.penalty_goals++;
          stats.goals++;
          break;
        case 'own_goal':
          stats.own_goals++;
          break;
        case 'assist':
          stats.assists++;
          break;
        case 'yellow_card':
          stats.yellow_cards++;
          break;
        case 'red_card':
          stats.red_cards++;
          break;
        case 'substitution_in':
          stats.substitutions_in++;
          break;
        case 'substitution_out':
          stats.substitutions_out++;
          break;
      }
    });

    stats.appearances = matchesPlayed.size;

    // Calculate averages
    const averages = {
      goals_per_game: stats.appearances > 0 ? (stats.goals / stats.appearances).toFixed(2) : '0.00',
      assists_per_game: stats.appearances > 0 ? (stats.assists / stats.appearances).toFixed(2) : '0.00'
    };

    res.json({
      player: {
        id: player.id,
        name: player.name,
        position: player.position
      },
      season: season || 'All time',
      statistics: stats,
      averages
    });
  } catch (error) {
    console.error('Get player stats error:', error);
    res.status(500).json({ error: 'Failed to fetch player statistics' });
  }
});

// Search players
router.get('/search/:query', [
  query('limit').optional().isInt({ min: 1, max: 50 })
], async (req, res) => {
  try {
    const { query: searchQuery } = req.params;
    const { limit = 10 } = req.query;

    if (searchQuery.length < 2) {
      return res.status(400).json({ error: 'Search query must be at least 2 characters' });
    }

    const players = await Player.findAll({
      where: {
        is_active: true,
        [Op.or]: [
          { name: { [Op.iLike]: `%${searchQuery}%` } },
          { nationality: { [Op.iLike]: `%${searchQuery}%` } }
        ]
      },
      include: [{
        model: Club,
        as: 'club',
        attributes: ['id', 'name', 'logo_url']
      }],
      attributes: ['id', 'name', 'position', 'nationality', 'photo_url'],
      limit: parseInt(limit),
      order: [['name', 'ASC']]
    });

    res.json({ players });
  } catch (error) {
    console.error('Search players error:', error);
    res.status(500).json({ error: 'Failed to search players' });
  }
});

// Create new player (Admin/Moderator only)
router.post('/', [
  authenticateToken,
  requireModerator,
  body('name')
    .notEmpty()
    .isLength({ max: 100 })
    .withMessage('Player name is required and must be less than 100 characters'),
  body('nationality')
    .notEmpty()
    .isLength({ max: 50 })
    .withMessage('Nationality is required and must be less than 50 characters'),
  body('position')
    .isIn(['GK', 'CB', 'LB', 'RB', 'LWB', 'RWB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'LW', 'RW', 'CF', 'ST'])
    .withMessage('Valid position is required'),
  body('club_id')
    .optional()
    .isInt()
    .withMessage('Club ID must be a valid integer'),
  body('jersey_number')
    .optional()
    .isInt({ min: 1, max: 99 })
    .withMessage('Jersey number must be between 1 and 99'),
  body('height')
    .optional()
    .isInt({ min: 100, max: 250 })
    .withMessage('Height must be between 100 and 250 cm'),
  body('weight')
    .optional()
    .isInt({ min: 30, max: 150 })
    .withMessage('Weight must be between 30 and 150 kg')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { club_id, jersey_number, ...playerData } = req.body;

    // Verify club exists if provided
    if (club_id) {
      const club = await Club.findByPk(club_id);
      if (!club) {
        return res.status(400).json({ error: 'Invalid club ID' });
      }

      // Check if jersey number is already taken in the club
      if (jersey_number) {
        const existingPlayer = await Player.findOne({
          where: {
            club_id,
            jersey_number,
            is_active: true
          }
        });
        if (existingPlayer) {
          return res.status(409).json({ error: 'Jersey number already taken in this club' });
        }
      }
    }

    const player = await Player.create({
      ...playerData,
      club_id,
      jersey_number
    });

    const playerWithClub = await Player.findByPk(player.id, {
      include: [{
        model: Club,
        as: 'club',
        attributes: ['id', 'name', 'logo_url']
      }]
    });

    res.status(201).json({
      message: 'Player created successfully',
      player: playerWithClub
    });
  } catch (error) {
    console.error('Create player error:', error);
    res.status(500).json({ error: 'Failed to create player' });
  }
});

// Update player (Admin/Moderator only)
router.put('/:id', [
  authenticateToken,
  requireModerator,
  body('name')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Player name must be less than 100 characters'),
  body('position')
    .optional()
    .isIn(['GK', 'CB', 'LB', 'RB', 'LWB', 'RWB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'LW', 'RW', 'CF', 'ST'])
    .withMessage('Valid position is required'),
  body('club_id')
    .optional()
    .isInt()
    .withMessage('Club ID must be a valid integer'),
  body('jersey_number')
    .optional()
    .isInt({ min: 1, max: 99 })
    .withMessage('Jersey number must be between 1 and 99')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const updates = req.body;

    const player = await Player.findByPk(id);
    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }

    // Verify club exists if club_id is being updated
    if (updates.club_id) {
      const club = await Club.findByPk(updates.club_id);
      if (!club) {
        return res.status(400).json({ error: 'Invalid club ID' });
      }

      // Check jersey number conflict
      if (updates.jersey_number || player.jersey_number) {
        const jerseyNumber = updates.jersey_number || player.jersey_number;
        const existingPlayer = await Player.findOne({
          where: {
            club_id: updates.club_id,
            jersey_number: jerseyNumber,
            is_active: true,
            id: { [Op.ne]: id }
          }
        });
        if (existingPlayer) {
          return res.status(409).json({ error: 'Jersey number already taken in this club' });
        }
      }
    }

    await player.update(updates);

    const updatedPlayer = await Player.findByPk(id, {
      include: [{
        model: Club,
        as: 'club',
        attributes: ['id', 'name', 'logo_url']
      }]
    });

    res.json({
      message: 'Player updated successfully',
      player: updatedPlayer
    });
  } catch (error) {
    console.error('Update player error:', error);
    res.status(500).json({ error: 'Failed to update player' });
  }
});

// Delete player (Admin only)
router.delete('/:id', [
  authenticateToken,
  require('../middleware/auth').requireAdmin
], async (req, res) => {
  try {
    const { id } = req.params;

    const player = await Player.findByPk(id);
    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }

    // Soft delete by setting is_active to false
    await player.update({ is_active: false });

    res.json({ message: 'Player deleted successfully' });
  } catch (error) {
    console.error('Delete player error:', error);
    res.status(500).json({ error: 'Failed to delete player' });
  }
});

module.exports = router;