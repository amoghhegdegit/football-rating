const express = require('express');
const { body, query, validationResult } = require('express-validator');
const { League, Club, Match } = require('../models');
const { authenticateToken, requireModerator, optionalAuth } = require('../middleware/auth');
const { Op } = require('sequelize');

const router = express.Router();

// Get all leagues
router.get('/', [
  query('country').optional().isString(),
  query('active').optional().isBoolean(),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { country, active, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (country) whereClause.country = { [Op.iLike]: `%${country}%` };
    if (active !== undefined) whereClause.is_active = active === 'true';

    const { count, rows: leagues } = await League.findAndCountAll({
      where: whereClause,
      include: [{
        model: Club,
        as: 'clubs',
        attributes: ['id', 'name', 'logo_url'],
        where: { is_active: true },
        required: false
      }],
      order: [['country', 'ASC'], ['tier', 'ASC'], ['name', 'ASC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      leagues,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Get leagues error:', error);
    res.status(500).json({ error: 'Failed to fetch leagues' });
  }
});

// Get league by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const league = await League.findByPk(id, {
      include: [{
        model: Club,
        as: 'clubs',
        where: { is_active: true },
        required: false,
        include: [{
          model: require('../models').Player,
          as: 'players',
          attributes: ['id', 'name', 'position'],
          where: { is_active: true },
          required: false,
          limit: 5
        }]
      }]
    });

    if (!league) {
      return res.status(404).json({ error: 'League not found' });
    }

    res.json({ league });
  } catch (error) {
    console.error('Get league error:', error);
    res.status(500).json({ error: 'Failed to fetch league' });
  }
});

// Get league standings
router.get('/:id/standings', [
  query('season').optional().isString()
], async (req, res) => {
  try {
    const { id } = req.params;
    const { season = '2024-25' } = req.query;

    const league = await League.findByPk(id);
    if (!league) {
      return res.status(404).json({ error: 'League not found' });
    }

    // Get all clubs in the league
    const clubs = await Club.findAll({
      where: { league_id: id, is_active: true },
      attributes: ['id', 'name', 'short_name', 'logo_url']
    });

    // Calculate standings
    const standings = [];
    
    for (const club of clubs) {
      // Get all matches for this club in the season
      const homeMatches = await Match.findAll({
        where: {
          home_club_id: club.id,
          league_id: id,
          season,
          status: 'finished',
          home_score: { [Op.ne]: null },
          away_score: { [Op.ne]: null }
        }
      });

      const awayMatches = await Match.findAll({
        where: {
          away_club_id: club.id,
          league_id: id,
          season,
          status: 'finished',
          home_score: { [Op.ne]: null },
          away_score: { [Op.ne]: null }
        }
      });

      let points = 0;
      let played = 0;
      let won = 0;
      let drawn = 0;
      let lost = 0;
      let goalsFor = 0;
      let goalsAgainst = 0;

      // Calculate home matches
      homeMatches.forEach(match => {
        played++;
        goalsFor += match.home_score;
        goalsAgainst += match.away_score;
        
        if (match.home_score > match.away_score) {
          won++;
          points += 3;
        } else if (match.home_score === match.away_score) {
          drawn++;
          points += 1;
        } else {
          lost++;
        }
      });

      // Calculate away matches
      awayMatches.forEach(match => {
        played++;
        goalsFor += match.away_score;
        goalsAgainst += match.home_score;
        
        if (match.away_score > match.home_score) {
          won++;
          points += 3;
        } else if (match.away_score === match.home_score) {
          drawn++;
          points += 1;
        } else {
          lost++;
        }
      });

      standings.push({
        club: {
          id: club.id,
          name: club.name,
          short_name: club.short_name,
          logo_url: club.logo_url
        },
        played,
        won,
        drawn,
        lost,
        goals_for: goalsFor,
        goals_against: goalsAgainst,
        goal_difference: goalsFor - goalsAgainst,
        points
      });
    }

    // Sort standings by points, then goal difference, then goals for
    standings.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.goal_difference !== a.goal_difference) return b.goal_difference - a.goal_difference;
      return b.goals_for - a.goals_for;
    });

    // Add position
    standings.forEach((team, index) => {
      team.position = index + 1;
    });

    res.json({
      league: {
        id: league.id,
        name: league.name,
        country: league.country,
        season
      },
      standings
    });
  } catch (error) {
    console.error('Get standings error:', error);
    res.status(500).json({ error: 'Failed to fetch standings' });
  }
});

// Create new league (Admin/Moderator only)
router.post('/', [
  authenticateToken,
  requireModerator,
  body('name')
    .notEmpty()
    .isLength({ max: 100 })
    .withMessage('League name is required and must be less than 100 characters'),
  body('country')
    .notEmpty()
    .isLength({ max: 50 })
    .withMessage('Country is required and must be less than 50 characters'),
  body('tier')
    .isInt({ min: 1, max: 10 })
    .withMessage('Tier must be between 1 and 10'),
  body('season')
    .optional()
    .isLength({ max: 20 })
    .withMessage('Season must be less than 20 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, country, tier, season, logo_url } = req.body;

    const league = await League.create({
      name,
      country,
      tier,
      season: season || '2024-25',
      logo_url
    });

    res.status(201).json({
      message: 'League created successfully',
      league
    });
  } catch (error) {
    console.error('Create league error:', error);
    res.status(500).json({ error: 'Failed to create league' });
  }
});

// Update league (Admin/Moderator only)
router.put('/:id', [
  authenticateToken,
  requireModerator,
  body('name')
    .optional()
    .isLength({ max: 100 })
    .withMessage('League name must be less than 100 characters'),
  body('country')
    .optional()
    .isLength({ max: 50 })
    .withMessage('Country must be less than 50 characters'),
  body('tier')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Tier must be between 1 and 10')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const updates = req.body;

    const league = await League.findByPk(id);
    if (!league) {
      return res.status(404).json({ error: 'League not found' });
    }

    await league.update(updates);

    res.json({
      message: 'League updated successfully',
      league
    });
  } catch (error) {
    console.error('Update league error:', error);
    res.status(500).json({ error: 'Failed to update league' });
  }
});

// Delete league (Admin only)
router.delete('/:id', [
  authenticateToken,
  require('../middleware/auth').requireAdmin
], async (req, res) => {
  try {
    const { id } = req.params;

    const league = await League.findByPk(id);
    if (!league) {
      return res.status(404).json({ error: 'League not found' });
    }

    // Soft delete by setting is_active to false
    await league.update({ is_active: false });

    res.json({ message: 'League deleted successfully' });
  } catch (error) {
    console.error('Delete league error:', error);
    res.status(500).json({ error: 'Failed to delete league' });
  }
});

module.exports = router;