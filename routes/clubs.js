const express = require('express');
const { body, query, validationResult } = require('express-validator');
const { Club, League, Player, Match, Transfer } = require('../models');
const { authenticateToken, requireModerator, optionalAuth } = require('../middleware/auth');
const { Op } = require('sequelize');

const router = express.Router();

// Get all clubs
router.get('/', [
  query('league_id').optional().isInt(),
  query('country').optional().isString(),
  query('search').optional().isString(),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { league_id, country, search, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = { is_active: true };
    if (league_id) whereClause.league_id = league_id;
    if (country) whereClause.country = { [Op.iLike]: `%${country}%` };
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { short_name: { [Op.iLike]: `%${search}%` } },
        { city: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const { count, rows: clubs } = await Club.findAndCountAll({
      where: whereClause,
      include: [{
        model: League,
        as: 'league',
        attributes: ['id', 'name', 'country']
      }],
      order: [['name', 'ASC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      clubs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Get clubs error:', error);
    res.status(500).json({ error: 'Failed to fetch clubs' });
  }
});

// Get club by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const club = await Club.findByPk(id, {
      include: [
        {
          model: League,
          as: 'league',
          attributes: ['id', 'name', 'country', 'tier']
        },
        {
          model: Player,
          as: 'players',
          where: { is_active: true },
          required: false,
          order: [['jersey_number', 'ASC']]
        }
      ]
    });

    if (!club) {
      return res.status(404).json({ error: 'Club not found' });
    }

    // Get recent transfers
    const recentTransfers = await Transfer.findAll({
      where: {
        [Op.or]: [
          { from_club_id: id },
          { to_club_id: id }
        ],
        status: 'official'
      },
      include: [
        {
          model: Player,
          as: 'player',
          attributes: ['id', 'name', 'position']
        },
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
      order: [['transfer_date', 'DESC']],
      limit: 10
    });

    // Get recent matches
    const recentMatches = await Match.findAll({
      where: {
        [Op.or]: [
          { home_club_id: id },
          { away_club_id: id }
        ],
        status: 'finished'
      },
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
          attributes: ['id', 'name']
        }
      ],
      order: [['match_date', 'DESC']],
      limit: 5
    });

    res.json({
      club,
      recent_transfers: recentTransfers,
      recent_matches: recentMatches
    });
  } catch (error) {
    console.error('Get club error:', error);
    res.status(500).json({ error: 'Failed to fetch club' });
  }
});

// Get club squad
router.get('/:id/squad', [
  query('position').optional().isString(),
  query('season').optional().isString()
], async (req, res) => {
  try {
    const { id } = req.params;
    const { position, season } = req.query;

    const club = await Club.findByPk(id);
    if (!club) {
      return res.status(404).json({ error: 'Club not found' });
    }

    const whereClause = { club_id: id, is_active: true };
    if (position) whereClause.position = position;

    const players = await Player.findAll({
      where: whereClause,
      order: [
        ['position', 'ASC'],
        ['jersey_number', 'ASC'],
        ['name', 'ASC']
      ]
    });

    // Group players by position
    const squadByPosition = {
      goalkeepers: players.filter(p => p.position === 'GK'),
      defenders: players.filter(p => ['CB', 'LB', 'RB', 'LWB', 'RWB'].includes(p.position)),
      midfielders: players.filter(p => ['CDM', 'CM', 'CAM', 'LM', 'RM'].includes(p.position)),
      forwards: players.filter(p => ['LW', 'RW', 'CF', 'ST'].includes(p.position))
    };

    res.json({
      club: {
        id: club.id,
        name: club.name,
        logo_url: club.logo_url
      },
      squad: squadByPosition,
      total_players: players.length
    });
  } catch (error) {
    console.error('Get squad error:', error);
    res.status(500).json({ error: 'Failed to fetch squad' });
  }
});

// Get club transfers
router.get('/:id/transfers', [
  query('type').optional().isIn(['in', 'out', 'all']),
  query('season').optional().isString(),
  query('status').optional().isIn(['rumor', 'confirmed', 'official']),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 })
], async (req, res) => {
  try {
    const { id } = req.params;
    const { type = 'all', season, status, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const club = await Club.findByPk(id);
    if (!club) {
      return res.status(404).json({ error: 'Club not found' });
    }

    let whereClause = {};
    
    if (type === 'in') {
      whereClause.to_club_id = id;
    } else if (type === 'out') {
      whereClause.from_club_id = id;
    } else {
      whereClause[Op.or] = [
        { from_club_id: id },
        { to_club_id: id }
      ];
    }

    if (season) whereClause.season = season;
    if (status) whereClause.status = status;

    const { count, rows: transfers } = await Transfer.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Player,
          as: 'player',
          attributes: ['id', 'name', 'position', 'nationality']
        },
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
      order: [['transfer_date', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      transfers,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Get transfers error:', error);
    res.status(500).json({ error: 'Failed to fetch transfers' });
  }
});

// Create new club (Admin/Moderator only)
router.post('/', [
  authenticateToken,
  requireModerator,
  body('name')
    .notEmpty()
    .isLength({ max: 100 })
    .withMessage('Club name is required and must be less than 100 characters'),
  body('country')
    .notEmpty()
    .isLength({ max: 50 })
    .withMessage('Country is required and must be less than 50 characters'),
  body('league_id')
    .isInt()
    .withMessage('Valid league ID is required'),
  body('founded_year')
    .optional()
    .isInt({ min: 1800, max: new Date().getFullYear() })
    .withMessage('Founded year must be between 1800 and current year')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { league_id, ...clubData } = req.body;

    // Verify league exists
    const league = await League.findByPk(league_id);
    if (!league) {
      return res.status(400).json({ error: 'Invalid league ID' });
    }

    const club = await Club.create({
      ...clubData,
      league_id
    });

    const clubWithLeague = await Club.findByPk(club.id, {
      include: [{
        model: League,
        as: 'league',
        attributes: ['id', 'name', 'country']
      }]
    });

    res.status(201).json({
      message: 'Club created successfully',
      club: clubWithLeague
    });
  } catch (error) {
    console.error('Create club error:', error);
    res.status(500).json({ error: 'Failed to create club' });
  }
});

// Update club (Admin/Moderator only)
router.put('/:id', [
  authenticateToken,
  requireModerator,
  body('name')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Club name must be less than 100 characters'),
  body('country')
    .optional()
    .isLength({ max: 50 })
    .withMessage('Country must be less than 50 characters'),
  body('league_id')
    .optional()
    .isInt()
    .withMessage('League ID must be a valid integer')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const updates = req.body;

    const club = await Club.findByPk(id);
    if (!club) {
      return res.status(404).json({ error: 'Club not found' });
    }

    // Verify league exists if league_id is being updated
    if (updates.league_id) {
      const league = await League.findByPk(updates.league_id);
      if (!league) {
        return res.status(400).json({ error: 'Invalid league ID' });
      }
    }

    await club.update(updates);

    const updatedClub = await Club.findByPk(id, {
      include: [{
        model: League,
        as: 'league',
        attributes: ['id', 'name', 'country']
      }]
    });

    res.json({
      message: 'Club updated successfully',
      club: updatedClub
    });
  } catch (error) {
    console.error('Update club error:', error);
    res.status(500).json({ error: 'Failed to update club' });
  }
});

// Delete club (Admin only)
router.delete('/:id', [
  authenticateToken,
  require('../middleware/auth').requireAdmin
], async (req, res) => {
  try {
    const { id } = req.params;

    const club = await Club.findByPk(id);
    if (!club) {
      return res.status(404).json({ error: 'Club not found' });
    }

    // Soft delete by setting is_active to false
    await club.update({ is_active: false });

    res.json({ message: 'Club deleted successfully' });
  } catch (error) {
    console.error('Delete club error:', error);
    res.status(500).json({ error: 'Failed to delete club' });
  }
});

module.exports = router;