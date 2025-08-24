const express = require('express');
const { body, query, validationResult } = require('express-validator');
const { User, Player, Club, League, Match, Transfer, Contribution, MatchEvent } = require('../models');
const { authenticateToken, requireAdmin, requireModerator } = require('../middleware/auth');
const { Op } = require('sequelize');

const router = express.Router();

// Get admin dashboard statistics
router.get('/dashboard/stats', [
  authenticateToken,
  requireModerator
], async (req, res) => {
  try {
    const [userStats, contentStats, contributionStats, recentActivity] = await Promise.all([
      // User statistics
      Promise.all([
        User.count(),
        User.count({ where: { role: 'admin' } }),
        User.count({ where: { role: 'moderator' } }),
        User.count({ where: { is_active: true } }),
        User.count({ where: { created_at: { [Op.gte]: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } })
      ]),
      
      // Content statistics
      Promise.all([
        League.count(),
        Club.count(),
        Player.count(),
        Match.count(),
        Transfer.count(),
        Club.count({ where: { is_active: true } }),
        Player.count({ where: { is_active: true } })
      ]),
      
      // Contribution statistics
      Promise.all([
        Contribution.count(),
        Contribution.count({ where: { status: 'pending' } }),
        Contribution.count({ where: { status: 'approved' } }),
        Contribution.count({ where: { status: 'rejected' } }),
        Contribution.count({ where: { created_at: { [Op.gte]: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } })
      ]),
      
      // Recent activity (last 10 contributions)
      Contribution.findAll({
        limit: 10,
        order: [['created_at', 'DESC']],
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'username']
          }
        ]
      })
    ]);

    const [totalUsers, adminUsers, moderatorUsers, activeUsers, newUsersThisMonth] = userStats;
    const [totalLeagues, totalClubs, totalPlayers, totalMatches, totalTransfers, activeClubs, activePlayers] = contentStats;
    const [totalContributions, pendingContributions, approvedContributions, rejectedContributions, contributionsThisWeek] = contributionStats;

    res.json({
      dashboard: {
        users: {
          total: totalUsers,
          admins: adminUsers,
          moderators: moderatorUsers,
          active: activeUsers,
          new_this_month: newUsersThisMonth
        },
        content: {
          leagues: totalLeagues,
          clubs: totalClubs,
          players: totalPlayers,
          matches: totalMatches,
          transfers: totalTransfers,
          active_clubs: activeClubs,
          active_players: activePlayers
        },
        contributions: {
          total: totalContributions,
          pending: pendingContributions,
          approved: approvedContributions,
          rejected: rejectedContributions,
          this_week: contributionsThisWeek,
          approval_rate: totalContributions > 0 ? Math.round((approvedContributions / totalContributions) * 100) : 0
        },
        recent_activity: recentActivity
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
  }
});

// Get all users (Admin only)
router.get('/users', [
  authenticateToken,
  requireAdmin,
  query('role').optional().isIn(['admin', 'moderator', 'user']),
  query('is_active').optional().isBoolean(),
  query('search').optional().isLength({ min: 1 }),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { role, is_active, search, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (role) whereClause.role = role;
    if (is_active !== undefined) whereClause.is_active = is_active === 'true';
    
    if (search) {
      whereClause[Op.or] = [
        { username: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
        { first_name: { [Op.iLike]: `%${search}%` } },
        { last_name: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const { count, rows: users } = await User.findAndCountAll({
      where: whereClause,
      attributes: { exclude: ['password'] },
      include: [
        {
          model: Club,
          as: 'favoriteClub',
          attributes: ['id', 'name', 'short_name', 'logo_url'],
          required: false
        }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Update user role (Admin only)
router.put('/users/:id/role', [
  authenticateToken,
  requireAdmin,
  body('role')
    .isIn(['admin', 'moderator', 'user'])
    .withMessage('Valid role is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { role } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Prevent changing own role
    if (user.id === req.user.id) {
      return res.status(400).json({ error: 'Cannot change your own role' });
    }

    await user.update({ role });

    const updatedUser = await User.findByPk(id, {
      attributes: { exclude: ['password'] }
    });

    res.json({
      message: 'User role updated successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({ error: 'Failed to update user role' });
  }
});

// Toggle user active status (Admin only)
router.put('/users/:id/toggle-active', [
  authenticateToken,
  requireAdmin
], async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Prevent deactivating own account
    if (user.id === req.user.id) {
      return res.status(400).json({ error: 'Cannot deactivate your own account' });
    }

    await user.update({ is_active: !user.is_active });

    const updatedUser = await User.findByPk(id, {
      attributes: { exclude: ['password'] }
    });

    res.json({
      message: `User ${user.is_active ? 'deactivated' : 'activated'} successfully`,
      user: updatedUser
    });
  } catch (error) {
    console.error('Toggle user active status error:', error);
    res.status(500).json({ error: 'Failed to toggle user active status' });
  }
});

// Get system logs/activity (Admin only)
router.get('/logs/activity', [
  authenticateToken,
  requireAdmin,
  query('entity_type').optional().isIn(['user', 'player', 'club', 'match', 'transfer']),
  query('action').optional().isIn(['create', 'update', 'delete']),
  query('days').optional().isInt({ min: 1, max: 90 }),
  query('limit').optional().isInt({ min: 1, max: 100 })
], async (req, res) => {
  try {
    const { entity_type, action, days = 7, limit = 50 } = req.query;
    
    // For now, we'll use contributions as activity logs
    // In a real system, you'd have a dedicated audit log table
    const whereClause = {
      created_at: {
        [Op.gte]: new Date(Date.now() - days * 24 * 60 * 60 * 1000)
      }
    };
    
    if (entity_type) whereClause.entity_type = entity_type;

    const activities = await Contribution.findAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username', 'role']
        },
        {
          model: User,
          as: 'reviewer',
          attributes: ['id', 'username', 'role'],
          required: false
        }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit)
    });

    res.json({ activities });
  } catch (error) {
    console.error('Get activity logs error:', error);
    res.status(500).json({ error: 'Failed to fetch activity logs' });
  }
});

// Bulk approve/reject contributions (Moderator/Admin only)
router.post('/contributions/bulk-review', [
  authenticateToken,
  requireModerator,
  body('contribution_ids')
    .isArray({ min: 1 })
    .withMessage('At least one contribution ID is required'),
  body('contribution_ids.*')
    .isInt()
    .withMessage('All contribution IDs must be integers'),
  body('action')
    .isIn(['approve', 'reject'])
    .withMessage('Action must be approve or reject'),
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

    const { contribution_ids, action, review_notes, points_awarded = 0 } = req.body;
    const status = action === 'approve' ? 'approved' : 'rejected';

    // Find all pending contributions
    const contributions = await Contribution.findAll({
      where: {
        id: { [Op.in]: contribution_ids },
        status: 'pending'
      },
      include: [
        {
          model: User,
          as: 'user'
        }
      ]
    });

    if (contributions.length === 0) {
      return res.status(400).json({ error: 'No pending contributions found with provided IDs' });
    }

    // Update all contributions
    const updatePromises = contributions.map(async (contribution) => {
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

      return contribution;
    });

    await Promise.all(updatePromises);

    res.json({
      message: `${contributions.length} contributions ${action}d successfully`,
      processed_count: contributions.length
    });
  } catch (error) {
    console.error('Bulk review contributions error:', error);
    res.status(500).json({ error: 'Failed to bulk review contributions' });
  }
});

// Data cleanup utilities (Admin only)
router.post('/cleanup/inactive-users', [
  authenticateToken,
  requireAdmin,
  body('days_inactive')
    .isInt({ min: 30 })
    .withMessage('Days inactive must be at least 30')
], async (req, res) => {
  try {
    const { days_inactive } = req.body;
    
    const cutoffDate = new Date(Date.now() - days_inactive * 24 * 60 * 60 * 1000);
    
    // Find users who haven't logged in for the specified period and have no contributions
    const inactiveUsers = await User.findAll({
      where: {
        last_login: { [Op.lt]: cutoffDate },
        role: 'user', // Don't delete admin/moderator accounts
        is_active: true
      },
      include: [
        {
          model: Contribution,
          as: 'contributions',
          required: false
        }
      ]
    });

    // Filter users with no contributions
    const usersToDeactivate = inactiveUsers.filter(user => 
      !user.contributions || user.contributions.length === 0
    );

    // Deactivate instead of delete
    const deactivatePromises = usersToDeactivate.map(user => 
      user.update({ is_active: false })
    );

    await Promise.all(deactivatePromises);

    res.json({
      message: `${usersToDeactivate.length} inactive users deactivated`,
      deactivated_count: usersToDeactivate.length
    });
  } catch (error) {
    console.error('Cleanup inactive users error:', error);
    res.status(500).json({ error: 'Failed to cleanup inactive users' });
  }
});

// Export data (Admin only)
router.get('/export/:entity', [
  authenticateToken,
  requireAdmin,
  query('format').optional().isIn(['json', 'csv']),
  query('limit').optional().isInt({ min: 1, max: 10000 })
], async (req, res) => {
  try {
    const { entity } = req.params;
    const { format = 'json', limit = 1000 } = req.query;

    let data = [];
    let filename = '';

    switch (entity) {
      case 'users':
        data = await User.findAll({
          attributes: { exclude: ['password'] },
          limit: parseInt(limit),
          raw: true
        });
        filename = 'users_export';
        break;
      case 'players':
        data = await Player.findAll({
          include: [
            {
              model: Club,
              as: 'club',
              attributes: ['name']
            }
          ],
          limit: parseInt(limit),
          raw: true
        });
        filename = 'players_export';
        break;
      case 'clubs':
        data = await Club.findAll({
          include: [
            {
              model: League,
              as: 'league',
              attributes: ['name']
            }
          ],
          limit: parseInt(limit),
          raw: true
        });
        filename = 'clubs_export';
        break;
      case 'transfers':
        data = await Transfer.findAll({
          include: [
            {
              model: Player,
              as: 'player',
              attributes: ['name']
            },
            {
              model: Club,
              as: 'fromClub',
              attributes: ['name']
            },
            {
              model: Club,
              as: 'toClub',
              attributes: ['name']
            }
          ],
          limit: parseInt(limit),
          raw: true
        });
        filename = 'transfers_export';
        break;
      default:
        return res.status(400).json({ error: 'Invalid entity type' });
    }

    if (format === 'csv') {
      // Simple CSV conversion (in production, use a proper CSV library)
      if (data.length === 0) {
        return res.status(404).json({ error: 'No data found' });
      }

      const headers = Object.keys(data[0]).join(',');
      const rows = data.map(row => Object.values(row).join(','));
      const csv = [headers, ...rows].join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
      res.send(csv);
    } else {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}.json"`);
      res.json({ data, count: data.length, exported_at: new Date() });
    }
  } catch (error) {
    console.error('Export data error:', error);
    res.status(500).json({ error: 'Failed to export data' });
  }
});

module.exports = router;