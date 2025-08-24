const express = require('express');
const { body, query, validationResult } = require('express-validator');
const { Transfer, Player, Club, PlayerValue } = require('../models');
const { authenticateToken, requireModerator, optionalAuth } = require('../middleware/auth');
const { Op, fn, col, literal } = require('sequelize');

const router = express.Router();

// Get all transfers
router.get('/', [
  query('player_id').optional().isInt(),
  query('from_club_id').optional().isInt(),
  query('to_club_id').optional().isInt(),
  query('season').optional().isString(),
  query('transfer_type').optional().isIn(['permanent', 'loan', 'free', 'end_of_contract']),
  query('window').optional().isIn(['summer', 'winter', 'other']),
  query('status').optional().isIn(['completed', 'pending', 'cancelled', 'rumor']),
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
      player_id, 
      from_club_id, 
      to_club_id, 
      season, 
      transfer_type, 
      window, 
      status, 
      date_from, 
      date_to, 
      page = 1, 
      limit = 20 
    } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (player_id) whereClause.player_id = player_id;
    if (from_club_id) whereClause.from_club_id = from_club_id;
    if (to_club_id) whereClause.to_club_id = to_club_id;
    if (season) whereClause.season = season;
    if (transfer_type) whereClause.transfer_type = transfer_type;
    if (window) whereClause.window = window;
    if (status) whereClause.status = status;
    
    if (date_from || date_to) {
      whereClause.transfer_date = {};
      if (date_from) whereClause.transfer_date[Op.gte] = new Date(date_from);
      if (date_to) whereClause.transfer_date[Op.lte] = new Date(date_to);
    }

    const { count, rows: transfers } = await Transfer.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Player,
          as: 'player',
          attributes: ['id', 'name', 'position', 'nationality', 'photo_url']
        },
        {
          model: Club,
          as: 'fromClub',
          attributes: ['id', 'name', 'short_name', 'logo_url', 'country'],
          required: false
        },
        {
          model: Club,
          as: 'toClub',
          attributes: ['id', 'name', 'short_name', 'logo_url', 'country']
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

// Get transfer by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const transfer = await Transfer.findByPk(id, {
      include: [
        {
          model: Player,
          as: 'player',
          attributes: ['id', 'name', 'position', 'nationality', 'date_of_birth', 'photo_url', 'market_value']
        },
        {
          model: Club,
          as: 'fromClub',
          attributes: ['id', 'name', 'short_name', 'logo_url', 'country', 'city'],
          required: false
        },
        {
          model: Club,
          as: 'toClub',
          attributes: ['id', 'name', 'short_name', 'logo_url', 'country', 'city']
        }
      ]
    });

    if (!transfer) {
      return res.status(404).json({ error: 'Transfer not found' });
    }

    res.json({ transfer });
  } catch (error) {
    console.error('Get transfer error:', error);
    res.status(500).json({ error: 'Failed to fetch transfer' });
  }
});

// Get recent transfers
router.get('/recent/completed', [
  query('days').optional().isInt({ min: 1, max: 90 }),
  query('limit').optional().isInt({ min: 1, max: 50 }),
  query('transfer_type').optional().isIn(['permanent', 'loan', 'free', 'end_of_contract'])
], async (req, res) => {
  try {
    const { days = 30, limit = 10, transfer_type } = req.query;
    
    const whereClause = {
      status: 'completed',
      transfer_date: {
        [Op.gte]: new Date(Date.now() - days * 24 * 60 * 60 * 1000)
      }
    };
    
    if (transfer_type) whereClause.transfer_type = transfer_type;

    const transfers = await Transfer.findAll({
      where: whereClause,
      include: [
        {
          model: Player,
          as: 'player',
          attributes: ['id', 'name', 'position', 'nationality', 'photo_url']
        },
        {
          model: Club,
          as: 'fromClub',
          attributes: ['id', 'name', 'short_name', 'logo_url'],
          required: false
        },
        {
          model: Club,
          as: 'toClub',
          attributes: ['id', 'name', 'short_name', 'logo_url']
        }
      ],
      order: [['transfer_date', 'DESC']],
      limit: parseInt(limit)
    });

    res.json({ recent_transfers: transfers });
  } catch (error) {
    console.error('Get recent transfers error:', error);
    res.status(500).json({ error: 'Failed to fetch recent transfers' });
  }
});

// Get transfer rumors
router.get('/rumors/latest', [
  query('limit').optional().isInt({ min: 1, max: 50 }),
  query('player_id').optional().isInt(),
  query('club_id').optional().isInt()
], async (req, res) => {
  try {
    const { limit = 20, player_id, club_id } = req.query;
    
    const whereClause = {
      status: 'rumor'
    };
    
    if (player_id) whereClause.player_id = player_id;
    if (club_id) {
      whereClause[Op.or] = [
        { from_club_id: club_id },
        { to_club_id: club_id }
      ];
    }

    const rumors = await Transfer.findAll({
      where: whereClause,
      include: [
        {
          model: Player,
          as: 'player',
          attributes: ['id', 'name', 'position', 'nationality', 'photo_url', 'market_value']
        },
        {
          model: Club,
          as: 'fromClub',
          attributes: ['id', 'name', 'short_name', 'logo_url'],
          required: false
        },
        {
          model: Club,
          as: 'toClub',
          attributes: ['id', 'name', 'short_name', 'logo_url']
        }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit)
    });

    res.json({ transfer_rumors: rumors });
  } catch (error) {
    console.error('Get transfer rumors error:', error);
    res.status(500).json({ error: 'Failed to fetch transfer rumors' });
  }
});

// Get transfer statistics
router.get('/stats/summary', [
  query('season').optional().isString(),
  query('window').optional().isIn(['summer', 'winter', 'other']),
  query('league_id').optional().isInt()
], async (req, res) => {
  try {
    const { season, window, league_id } = req.query;
    
    const whereClause = {
      status: 'completed'
    };
    
    if (season) whereClause.season = season;
    if (window) whereClause.window = window;

    // Base query for transfers
    let includeClause = [
      {
        model: Club,
        as: 'toClub',
        attributes: ['id', 'name', 'league_id']
      }
    ];

    // If filtering by league, add league filter
    if (league_id) {
      includeClause[0].where = { league_id };
    }

    const [totalTransfers, permanentTransfers, loans, freeTransfers] = await Promise.all([
      Transfer.count({ 
        where: whereClause,
        include: league_id ? includeClause : undefined
      }),
      Transfer.count({ 
        where: { ...whereClause, transfer_type: 'permanent' },
        include: league_id ? includeClause : undefined
      }),
      Transfer.count({ 
        where: { ...whereClause, transfer_type: 'loan' },
        include: league_id ? includeClause : undefined
      }),
      Transfer.count({ 
        where: { ...whereClause, transfer_type: 'free' },
        include: league_id ? includeClause : undefined
      })
    ]);

    // Get total transfer fees (excluding free transfers and loans)
    const feeTransfers = await Transfer.findAll({
      where: {
        ...whereClause,
        transfer_type: 'permanent',
        fee: { [Op.not]: null }
      },
      attributes: ['fee'],
      include: league_id ? includeClause : undefined
    });

    const totalFees = feeTransfers.reduce((sum, transfer) => sum + (transfer.fee || 0), 0);
    const averageFee = feeTransfers.length > 0 ? totalFees / feeTransfers.length : 0;

    res.json({
      statistics: {
        total_transfers: totalTransfers,
        permanent_transfers: permanentTransfers,
        loans: loans,
        free_transfers: freeTransfers,
        total_fees: totalFees,
        average_fee: Math.round(averageFee),
        filters: {
          season: season || 'all',
          window: window || 'all',
          league_id: league_id || 'all'
        }
      }
    });
  } catch (error) {
    console.error('Get transfer statistics error:', error);
    res.status(500).json({ error: 'Failed to fetch transfer statistics' });
  }
});

// Create new transfer (Admin/Moderator only)
router.post('/', [
  authenticateToken,
  requireModerator,
  body('player_id')
    .isInt()
    .withMessage('Valid player ID is required'),
  body('to_club_id')
    .isInt()
    .withMessage('Valid destination club ID is required'),
  body('transfer_type')
    .isIn(['permanent', 'loan', 'free', 'end_of_contract'])
    .withMessage('Valid transfer type is required'),
  body('transfer_date')
    .isISO8601()
    .withMessage('Valid transfer date is required'),
  body('fee')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Transfer fee must be a positive number'),
  body('season')
    .optional()
    .isLength({ max: 20 })
    .withMessage('Season must be less than 20 characters'),
  body('window')
    .optional()
    .isIn(['summer', 'winter', 'other'])
    .withMessage('Invalid transfer window'),
  body('loan_end_date')
    .optional()
    .isISO8601()
    .withMessage('Valid loan end date is required for loans')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { player_id, to_club_id, transfer_type, loan_end_date, ...transferData } = req.body;

    // Verify player and destination club exist
    const [player, toClub] = await Promise.all([
      Player.findByPk(player_id),
      Club.findByPk(to_club_id)
    ]);

    if (!player) {
      return res.status(400).json({ error: 'Invalid player ID' });
    }
    if (!toClub) {
      return res.status(400).json({ error: 'Invalid destination club ID' });
    }

    // Validate loan end date for loan transfers
    if (transfer_type === 'loan' && !loan_end_date) {
      return res.status(400).json({ error: 'Loan end date is required for loan transfers' });
    }

    // Get player's current club as from_club_id
    const from_club_id = player.club_id;

    // Validate that from and to clubs are different
    if (from_club_id === to_club_id) {
      return res.status(400).json({ error: 'Player is already at the destination club' });
    }

    const transfer = await Transfer.create({
      player_id,
      from_club_id,
      to_club_id,
      transfer_type,
      loan_end_date: transfer_type === 'loan' ? loan_end_date : null,
      ...transferData,
      season: transferData.season || '2024-25',
      status: transferData.status || 'completed'
    });

    // Update player's club if transfer is completed
    if (transfer.status === 'completed') {
      await player.update({ club_id: to_club_id });
    }

    const transferWithDetails = await Transfer.findByPk(transfer.id, {
      include: [
        {
          model: Player,
          as: 'player',
          attributes: ['id', 'name', 'position', 'nationality', 'photo_url']
        },
        {
          model: Club,
          as: 'fromClub',
          attributes: ['id', 'name', 'short_name', 'logo_url'],
          required: false
        },
        {
          model: Club,
          as: 'toClub',
          attributes: ['id', 'name', 'short_name', 'logo_url']
        }
      ]
    });

    res.status(201).json({
      message: 'Transfer created successfully',
      transfer: transferWithDetails
    });
  } catch (error) {
    console.error('Create transfer error:', error);
    res.status(500).json({ error: 'Failed to create transfer' });
  }
});

// Update transfer (Admin/Moderator only)
router.put('/:id', [
  authenticateToken,
  requireModerator,
  body('status')
    .optional()
    .isIn(['completed', 'pending', 'cancelled', 'rumor'])
    .withMessage('Invalid transfer status'),
  body('fee')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Transfer fee must be a positive number'),
  body('loan_end_date')
    .optional()
    .isISO8601()
    .withMessage('Valid loan end date is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const updates = req.body;

    const transfer = await Transfer.findByPk(id, {
      include: [
        {
          model: Player,
          as: 'player'
        }
      ]
    });

    if (!transfer) {
      return res.status(404).json({ error: 'Transfer not found' });
    }

    // If changing status to completed, update player's club
    if (updates.status === 'completed' && transfer.status !== 'completed') {
      await transfer.player.update({ club_id: transfer.to_club_id });
    }
    // If changing status from completed to something else, revert player's club
    else if (transfer.status === 'completed' && updates.status !== 'completed') {
      await transfer.player.update({ club_id: transfer.from_club_id });
    }

    await transfer.update(updates);

    const updatedTransfer = await Transfer.findByPk(id, {
      include: [
        {
          model: Player,
          as: 'player',
          attributes: ['id', 'name', 'position', 'nationality', 'photo_url']
        },
        {
          model: Club,
          as: 'fromClub',
          attributes: ['id', 'name', 'short_name', 'logo_url'],
          required: false
        },
        {
          model: Club,
          as: 'toClub',
          attributes: ['id', 'name', 'short_name', 'logo_url']
        }
      ]
    });

    res.json({
      message: 'Transfer updated successfully',
      transfer: updatedTransfer
    });
  } catch (error) {
    console.error('Update transfer error:', error);
    res.status(500).json({ error: 'Failed to update transfer' });
  }
});

// Delete transfer (Admin only)
router.delete('/:id', [
  authenticateToken,
  require('../middleware/auth').requireAdmin
], async (req, res) => {
  try {
    const { id } = req.params;

    const transfer = await Transfer.findByPk(id, {
      include: [
        {
          model: Player,
          as: 'player'
        }
      ]
    });

    if (!transfer) {
      return res.status(404).json({ error: 'Transfer not found' });
    }

    // If transfer was completed, revert player's club
    if (transfer.status === 'completed') {
      await transfer.player.update({ club_id: transfer.from_club_id });
    }

    await transfer.destroy();

    res.json({ message: 'Transfer deleted successfully' });
  } catch (error) {
    console.error('Delete transfer error:', error);
    res.status(500).json({ error: 'Failed to delete transfer' });
  }
});

// Get player transfer history with market value tracking
router.get('/player/:playerId/history', [
  query('include_values').optional().isBoolean(),
  query('limit').optional().isInt({ min: 1, max: 50 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { playerId } = req.params;
    const { include_values = false, limit = 20 } = req.query;

    // Get player basic info
    const player = await Player.findByPk(playerId, {
      attributes: ['id', 'name', 'position', 'nationality', 'birth_date', 'photo_url']
    });

    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }

    // Get transfer history
    const transfers = await Transfer.findAll({
      where: { player_id: playerId },
      include: [
        {
          model: Club,
          as: 'fromClub',
          attributes: ['id', 'name', 'short_name', 'logo_url', 'country'],
          required: false
        },
        {
          model: Club,
          as: 'toClub',
          attributes: ['id', 'name', 'short_name', 'logo_url', 'country']
        }
      ],
      order: [['transfer_date', 'DESC']],
      limit: parseInt(limit)
    });

    let marketValues = [];
    if (include_values) {
      marketValues = await PlayerValue.findAll({
        where: { player_id: playerId },
        order: [['valuation_date', 'DESC']],
        limit: 50
      });
    }

    // Calculate career statistics
    const careerStats = {
      totalTransfers: transfers.length,
      totalFees: transfers.reduce((sum, t) => sum + (parseFloat(t.fee) || 0), 0),
      permanentTransfers: transfers.filter(t => t.transfer_type === 'permanent').length,
      loanTransfers: transfers.filter(t => t.transfer_type === 'loan').length,
      freeTransfers: transfers.filter(t => t.transfer_type === 'free').length,
      highestFee: Math.max(...transfers.map(t => parseFloat(t.fee) || 0)),
      currentMarketValue: marketValues.length > 0 ? marketValues[0].market_value : null
    };

    res.json({
      player,
      transfers,
      marketValues: include_values ? marketValues : undefined,
      careerStats
    });
  } catch (error) {
    console.error('Get player transfer history error:', error);
    res.status(500).json({ error: 'Failed to fetch player transfer history' });
  }
});

// Get market value trends for a player
router.get('/player/:playerId/market-value', [
  query('period').optional().isIn(['1y', '2y', '5y', 'all']),
  query('source').optional().isIn(['transfermarkt', 'manual', 'calculated', 'transfer_based'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { playerId } = req.params;
    const { period = '2y', source } = req.query;

    // Calculate date range based on period
    let dateFrom = new Date();
    switch (period) {
      case '1y':
        dateFrom.setFullYear(dateFrom.getFullYear() - 1);
        break;
      case '2y':
        dateFrom.setFullYear(dateFrom.getFullYear() - 2);
        break;
      case '5y':
        dateFrom.setFullYear(dateFrom.getFullYear() - 5);
        break;
      case 'all':
        dateFrom = new Date('2000-01-01');
        break;
    }

    const whereClause = {
      player_id: playerId,
      valuation_date: { [Op.gte]: dateFrom }
    };

    if (source) {
      whereClause.source = source;
    }

    const marketValues = await PlayerValue.findAll({
      where: whereClause,
      order: [['valuation_date', 'ASC']]
    });

    // Calculate trends and statistics
    const currentValue = marketValues.length > 0 ? marketValues[marketValues.length - 1] : null;
    const oldestValue = marketValues.length > 0 ? marketValues[0] : null;
    
    let trend = null;
    let changePercent = null;
    let changeAmount = null;

    if (currentValue && oldestValue && marketValues.length > 1) {
      changeAmount = parseFloat(currentValue.market_value) - parseFloat(oldestValue.market_value);
      changePercent = (changeAmount / parseFloat(oldestValue.market_value)) * 100;
      trend = changeAmount > 0 ? 'increasing' : changeAmount < 0 ? 'decreasing' : 'stable';
    }

    const stats = {
      currentValue: currentValue ? parseFloat(currentValue.market_value) : null,
      highestValue: marketValues.length > 0 ? Math.max(...marketValues.map(v => parseFloat(v.market_value))) : null,
      lowestValue: marketValues.length > 0 ? Math.min(...marketValues.map(v => parseFloat(v.market_value))) : null,
      trend,
      changePercent,
      changeAmount,
      dataPoints: marketValues.length
    };

    res.json({
      marketValues,
      stats,
      period
    });
  } catch (error) {
    console.error('Get market value trends error:', error);
    res.status(500).json({ error: 'Failed to fetch market value trends' });
  }
});

// Add or update player market value
router.post('/player/:playerId/market-value', [
  authenticateToken,
  requireModerator,
  body('market_value')
    .isFloat({ min: 0 })
    .withMessage('Market value must be a positive number'),
  body('valuation_date')
    .isISO8601()
    .withMessage('Valid valuation date is required'),
  body('source')
    .isIn(['transfermarkt', 'manual', 'calculated', 'transfer_based'])
    .withMessage('Valid source is required'),
  body('confidence_score')
    .optional()
    .isFloat({ min: 0, max: 1 })
    .withMessage('Confidence score must be between 0 and 1'),
  body('currency')
    .optional()
    .isLength({ min: 3, max: 3 })
    .withMessage('Currency must be 3 characters'),
  body('notes')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Notes must be less than 1000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { playerId } = req.params;
    const {
      market_value,
      valuation_date,
      source,
      confidence_score,
      currency = 'EUR',
      notes
    } = req.body;

    // Check if player exists
    const player = await Player.findByPk(playerId);
    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }

    // Calculate age at valuation
    const birthDate = new Date(player.birth_date);
    const valuationDate = new Date(valuation_date);
    const ageAtValuation = Math.floor((valuationDate - birthDate) / (365.25 * 24 * 60 * 60 * 1000));

    // Determine season
    const year = valuationDate.getFullYear();
    const month = valuationDate.getMonth() + 1;
    const season = month >= 7 ? `${year}-${(year + 1).toString().slice(-2)}` : `${year - 1}-${year.toString().slice(-2)}`;

    const playerValue = await PlayerValue.create({
      player_id: playerId,
      market_value,
      currency,
      valuation_date,
      source,
      confidence_score,
      age_at_valuation: ageAtValuation,
      season,
      notes
    });

    res.status(201).json({
      message: 'Market value added successfully',
      playerValue
    });
  } catch (error) {
    console.error('Add market value error:', error);
    res.status(500).json({ error: 'Failed to add market value' });
  }
});

// Get transfer market insights
router.get('/market/insights', [
  query('position').optional().isString(),
  query('age_min').optional().isInt({ min: 16, max: 45 }),
  query('age_max').optional().isInt({ min: 16, max: 45 }),
  query('nationality').optional().isString(),
  query('season').optional().isString(),
  query('limit').optional().isInt({ min: 1, max: 100 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      position,
      age_min,
      age_max,
      nationality,
      season = '2024-25',
      limit = 50
    } = req.query;

    // Build player filter conditions
    const playerWhere = {};
    if (position) playerWhere.position = position;
    if (nationality) playerWhere.nationality = nationality;
    if (age_min || age_max) {
      const currentDate = new Date();
      if (age_max) {
        const minBirthDate = new Date(currentDate.getFullYear() - age_max - 1, currentDate.getMonth(), currentDate.getDate());
        playerWhere.birth_date = { [Op.gte]: minBirthDate };
      }
      if (age_min) {
        const maxBirthDate = new Date(currentDate.getFullYear() - age_min, currentDate.getMonth(), currentDate.getDate());
        playerWhere.birth_date = { ...playerWhere.birth_date, [Op.lte]: maxBirthDate };
      }
    }

    // Get recent transfers with market value data
    const insights = await Transfer.findAll({
      where: {
        season,
        status: 'official',
        fee: { [Op.gt]: 0 }
      },
      include: [
        {
          model: Player,
          as: 'player',
          where: playerWhere,
          attributes: ['id', 'name', 'position', 'nationality', 'birth_date'],
          include: [
            {
              model: PlayerValue,
              as: 'marketValues',
              where: {
                valuation_date: {
                  [Op.between]: [
                    literal('transfers.transfer_date - INTERVAL 6 MONTH'),
                    literal('transfers.transfer_date + INTERVAL 6 MONTH')
                  ]
                }
              },
              required: false,
              order: [['valuation_date', 'DESC']],
              limit: 1
            }
          ]
        },
        {
          model: Club,
          as: 'fromClub',
          attributes: ['id', 'name', 'country'],
          required: false
        },
        {
          model: Club,
          as: 'toClub',
          attributes: ['id', 'name', 'country']
        }
      ],
      order: [['transfer_date', 'DESC']],
      limit: parseInt(limit)
    });

    // Calculate market insights
    const totalTransfers = insights.length;
    const totalValue = insights.reduce((sum, t) => sum + parseFloat(t.fee), 0);
    const averageValue = totalTransfers > 0 ? totalValue / totalTransfers : 0;
    
    const positionBreakdown = {};
    const nationalityBreakdown = {};
    
    insights.forEach(transfer => {
      const pos = transfer.player.position;
      const nat = transfer.player.nationality;
      
      positionBreakdown[pos] = (positionBreakdown[pos] || 0) + 1;
      nationalityBreakdown[nat] = (nationalityBreakdown[nat] || 0) + 1;
    });

    res.json({
      insights,
      summary: {
        totalTransfers,
        totalValue,
        averageValue,
        season,
        positionBreakdown,
        nationalityBreakdown
      }
    });
  } catch (error) {
    console.error('Get market insights error:', error);
    res.status(500).json({ error: 'Failed to fetch market insights' });
  }
});

module.exports = router;