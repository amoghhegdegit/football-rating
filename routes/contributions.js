const express = require('express');
const { body, query, validationResult } = require('express-validator');
const { Contribution, User, Player, Club, Transfer, Match } = require('../models');
const { authenticateToken, requireModerator, canContribute, optionalAuth } = require('../middleware/auth');
const { Op } = require('sequelize');

const router = express.Router();

// Get all contributions (with filtering)
router.get('/', [
  optionalAuth,
  query('type').optional().isIn(['player_update', 'transfer_report', 'match_update', 'club_update', 'market_value']),
  query('status').optional().isIn(['pending', 'approved', 'rejected']),
  query('user_id').optional().isInt(),
  query('entity_type').optional().isIn(['player', 'club', 'transfer', 'match']),
  query('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { 
      type, 
      status, 
      user_id, 
      entity_type, 
      priority, 
      page = 1, 
      limit = 20 
    } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (type) whereClause.type = type;
    if (status) whereClause.status = status;
    if (user_id) whereClause.user_id = user_id;
    if (entity_type) whereClause.entity_type = entity_type;
    if (priority) whereClause.priority = priority;

    // Non-moderators can only see their own contributions
    if (req.user && !['admin', 'moderator'].includes(req.user.role)) {
      whereClause.user_id = req.user.id;
    }

    const { count, rows: contributions } = await Contribution.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username', 'role', 'contribution_score']
        },
        {
          model: User,
          as: 'reviewer',
          attributes: ['id', 'username', 'role'],
          required: false
        }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      contributions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Get contributions error:', error);
    res.status(500).json({ error: 'Failed to fetch contributions' });
  }
});

// Get contribution by ID
router.get('/:id', [
  authenticateToken
], async (req, res) => {
  try {
    const { id } = req.params;

    const contribution = await Contribution.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username', 'role', 'contribution_score']
        },
        {
          model: User,
          as: 'reviewer',
          attributes: ['id', 'username', 'role'],
          required: false
        }
      ]
    });

    if (!contribution) {
      return res.status(404).json({ error: 'Contribution not found' });
    }

    // Non-moderators can only see their own contributions
    if (!['admin', 'moderator'].includes(req.user.role) && contribution.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Get related entity details based on entity_type
    let entityDetails = null;
    if (contribution.entity_id) {
      switch (contribution.entity_type) {
        case 'player':
          entityDetails = await Player.findByPk(contribution.entity_id, {
            attributes: ['id', 'name', 'position', 'nationality'],
            include: [{
              model: Club,
              as: 'club',
              attributes: ['id', 'name', 'short_name']
            }]
          });
          break;
        case 'club':
          entityDetails = await Club.findByPk(contribution.entity_id, {
            attributes: ['id', 'name', 'short_name', 'country']
          });
          break;
        case 'transfer':
          entityDetails = await Transfer.findByPk(contribution.entity_id, {
            include: [
              {
                model: Player,
                as: 'player',
                attributes: ['id', 'name']
              },
              {
                model: Club,
                as: 'fromClub',
                attributes: ['id', 'name'],
                required: false
              },
              {
                model: Club,
                as: 'toClub',
                attributes: ['id', 'name']
              }
            ]
          });
          break;
        case 'match':
          entityDetails = await Match.findByPk(contribution.entity_id, {
            include: [
              {
                model: Club,
                as: 'homeClub',
                attributes: ['id', 'name']
              },
              {
                model: Club,
                as: 'awayClub',
                attributes: ['id', 'name']
              }
            ]
          });
          break;
      }
    }

    res.json({
      contribution,
      entity_details: entityDetails
    });
  } catch (error) {
    console.error('Get contribution error:', error);
    res.status(500).json({ error: 'Failed to fetch contribution' });
  }
});

// Get pending contributions for moderation
router.get('/moderation/pending', [
  authenticateToken,
  requireModerator,
  query('type').optional().isIn(['player_update', 'transfer_report', 'match_update', 'club_update', 'market_value']),
  query('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
  query('limit').optional().isInt({ min: 1, max: 50 })
], async (req, res) => {
  try {
    const { type, priority, limit = 20 } = req.query;
    
    const whereClause = {
      status: 'pending'
    };
    
    if (type) whereClause.type = type;
    if (priority) whereClause.priority = priority;

    const contributions = await Contribution.findAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username', 'role', 'contribution_score']
        }
      ],
      order: [
        ['priority', 'DESC'], // urgent, high, medium, low
        ['created_at', 'ASC'] // oldest first
      ],
      limit: parseInt(limit)
    });

    res.json({ pending_contributions: contributions });
  } catch (error) {
    console.error('Get pending contributions error:', error);
    res.status(500).json({ error: 'Failed to fetch pending contributions' });
  }
});

// Get user's contribution statistics
router.get('/user/:userId/stats', [
  authenticateToken
], async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Users can only view their own stats unless they're moderators
    if (req.user.id !== parseInt(userId) && !['admin', 'moderator'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const [totalContributions, approvedContributions, rejectedContributions, pendingContributions] = await Promise.all([
      Contribution.count({ where: { user_id: userId } }),
      Contribution.count({ where: { user_id: userId, status: 'approved' } }),
      Contribution.count({ where: { user_id: userId, status: 'rejected' } }),
      Contribution.count({ where: { user_id: userId, status: 'pending' } })
    ]);

    // Get contribution breakdown by type
    const contributionsByType = await Contribution.findAll({
      where: { user_id: userId },
      attributes: [
        'type',
        [Contribution.sequelize.fn('COUNT', Contribution.sequelize.col('id')), 'count']
      ],
      group: ['type'],
      raw: true
    });

    // Get total points earned
    const pointsResult = await Contribution.findOne({
      where: { user_id: userId, status: 'approved' },
      attributes: [
        [Contribution.sequelize.fn('SUM', Contribution.sequelize.col('points_awarded')), 'total_points']
      ],
      raw: true
    });

    const totalPoints = pointsResult?.total_points || 0;

    res.json({
      statistics: {
        total_contributions: totalContributions,
        approved_contributions: approvedContributions,
        rejected_contributions: rejectedContributions,
        pending_contributions: pendingContributions,
        approval_rate: totalContributions > 0 ? Math.round((approvedContributions / totalContributions) * 100) : 0,
        total_points: parseInt(totalPoints),
        contributions_by_type: contributionsByType
      }
    });
  } catch (error) {
    console.error('Get user contribution stats error:', error);
    res.status(500).json({ error: 'Failed to fetch contribution statistics' });
  }
});

// Create new contribution
router.post('/', [
  authenticateToken,
  canContribute,
  body('type')
    .isIn(['player_update', 'transfer_report', 'match_update', 'club_update', 'market_value'])
    .withMessage('Valid contribution type is required'),
  body('entity_type')
    .isIn(['player', 'club', 'transfer', 'match'])
    .withMessage('Valid entity type is required'),
  body('entity_id')
    .isInt()
    .withMessage('Valid entity ID is required'),
  body('description')
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters'),
  body('field_name')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Field name must be less than 100 characters'),
  body('new_value')
    .optional()
    .isLength({ max: 500 })
    .withMessage('New value must be less than 500 characters'),
  body('source')
    .optional()
    .isURL()
    .withMessage('Source must be a valid URL')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { entity_type, entity_id, field_name, ...contributionData } = req.body;

    // Verify entity exists
    let entity = null;
    switch (entity_type) {
      case 'player':
        entity = await Player.findByPk(entity_id);
        break;
      case 'club':
        entity = await Club.findByPk(entity_id);
        break;
      case 'transfer':
        entity = await Transfer.findByPk(entity_id);
        break;
      case 'match':
        entity = await Match.findByPk(entity_id);
        break;
    }

    if (!entity) {
      return res.status(400).json({ error: `${entity_type} not found` });
    }

    // Get old value if field_name is provided
    let old_value = null;
    if (field_name && entity[field_name] !== undefined) {
      old_value = entity[field_name];
    }

    // Determine priority based on contribution type
    let priority = 'medium';
    if (contributionData.type === 'transfer_report') {
      priority = 'high';
    } else if (contributionData.type === 'match_update') {
      priority = 'urgent';
    }

    const contribution = await Contribution.create({
      user_id: req.user.id,
      entity_type,
      entity_id,
      field_name,
      old_value: old_value ? String(old_value) : null,
      priority,
      ...contributionData
    });

    const contributionWithDetails = await Contribution.findByPk(contribution.id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username', 'role']
        }
      ]
    });

    res.status(201).json({
      message: 'Contribution submitted successfully',
      contribution: contributionWithDetails
    });
  } catch (error) {
    console.error('Create contribution error:', error);
    res.status(500).json({ error: 'Failed to create contribution' });
  }
});

// Review contribution (Moderator/Admin only)
router.put('/:id/review', [
  authenticateToken,
  requireModerator,
  body('status')
    .isIn(['approved', 'rejected'])
    .withMessage('Status must be approved or rejected'),
  body('review_notes')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Review notes must be less than 500 characters'),
  body('points_awarded')
    .optional()
    .isInt({ min: 0, max: 100 })
    .withMessage('Points awarded must be between 0 and 100')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { status, review_notes, points_awarded = 0 } = req.body;

    const contribution = await Contribution.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user'
        }
      ]
    });

    if (!contribution) {
      return res.status(404).json({ error: 'Contribution not found' });
    }

    if (contribution.status !== 'pending') {
      return res.status(400).json({ error: 'Contribution has already been reviewed' });
    }

    // Update contribution
    await contribution.update({
      status,
      reviewed_by: req.user.id,
      reviewed_at: new Date(),
      review_notes,
      points_awarded: status === 'approved' ? points_awarded : 0
    });

    // Update user's contribution score if approved
    if (status === 'approved' && points_awarded > 0) {
      await contribution.user.increment('contribution_score', { by: points_awarded });
    }

    // Apply the contribution if approved and it's a field update
    if (status === 'approved' && contribution.field_name && contribution.new_value) {
      let entity = null;
      switch (contribution.entity_type) {
        case 'player':
          entity = await Player.findByPk(contribution.entity_id);
          break;
        case 'club':
          entity = await Club.findByPk(contribution.entity_id);
          break;
        case 'transfer':
          entity = await Transfer.findByPk(contribution.entity_id);
          break;
        case 'match':
          entity = await Match.findByPk(contribution.entity_id);
          break;
      }

      if (entity && entity[contribution.field_name] !== undefined) {
        const updateData = {};
        updateData[contribution.field_name] = contribution.new_value;
        await entity.update(updateData);
      }
    }

    const updatedContribution = await Contribution.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username', 'role', 'contribution_score']
        },
        {
          model: User,
          as: 'reviewer',
          attributes: ['id', 'username', 'role']
        }
      ]
    });

    res.json({
      message: `Contribution ${status} successfully`,
      contribution: updatedContribution
    });
  } catch (error) {
    console.error('Review contribution error:', error);
    res.status(500).json({ error: 'Failed to review contribution' });
  }
});

// Delete contribution (Admin only or own contribution if pending)
router.delete('/:id', [
  authenticateToken
], async (req, res) => {
  try {
    const { id } = req.params;

    const contribution = await Contribution.findByPk(id);
    if (!contribution) {
      return res.status(404).json({ error: 'Contribution not found' });
    }

    // Check permissions
    const canDelete = req.user.role === 'admin' || 
                     (contribution.user_id === req.user.id && contribution.status === 'pending');
    
    if (!canDelete) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await contribution.destroy();

    res.json({ message: 'Contribution deleted successfully' });
  } catch (error) {
    console.error('Delete contribution error:', error);
    res.status(500).json({ error: 'Failed to delete contribution' });
  }
});

module.exports = router;