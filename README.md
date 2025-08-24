# Football Database & Transfer Site MVP

A comprehensive football database and transfer tracking system built with Node.js, Express, PostgreSQL, and React.

## Features

### Phase 1 - Core Database ✅
- **Player Profiles**: Complete player information including stats, transfer history, and market values
- **Club Profiles**: Club details, squad management, and league participation
- **Match Results**: Fixture management, results tracking, and match events
- **Transfer System**: Transfer tracking with different types (permanent, loan, free)
- **League Management**: Multi-league support with standings calculation

### Phase 2 - User & Community
- **User Authentication**: Registration, login, and role-based access control
- **Contribution System**: Community-driven data updates and moderation
- **Admin Dashboard**: Comprehensive admin tools for data management

### Phase 3 - Growth (Planned)
- Market value estimation system
- Transfer rumors and discussions
- Advanced statistics and analytics

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL with Sequelize ORM
- **Authentication**: JWT tokens with bcrypt password hashing
- **Validation**: express-validator
- **Security**: Helmet, CORS, rate limiting

## Project Structure

```
├── config/
│   └── database.js          # Database configuration
├── models/
│   ├── index.js            # Model associations and DB sync
│   ├── User.js             # User model
│   ├── League.js           # League model
│   ├── Club.js             # Club model
│   ├── Player.js           # Player model
│   ├── Match.js            # Match model
│   ├── MatchEvent.js       # Match events model
│   ├── Transfer.js         # Transfer model
│   └── Contribution.js     # User contributions model
├── routes/
│   ├── auth.js             # Authentication routes
│   ├── leagues.js          # League management
│   ├── clubs.js            # Club management
│   ├── players.js          # Player management
│   ├── matches.js          # Match management
│   ├── transfers.js        # Transfer management
│   ├── contributions.js    # Contribution system
│   └── admin.js            # Admin dashboard
├── middleware/
│   └── auth.js             # Authentication middleware
├── .env.example            # Environment variables template
├── package.json            # Dependencies and scripts
└── server.js               # Main application entry point
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### 1. Clone and Install Dependencies
```bash
git clone <repository-url>
cd football-database-mvp
npm install
```

### 2. Database Setup
```bash
# Create PostgreSQL database
psql -U postgres
CREATE DATABASE football_db;
\q
```

### 3. Environment Configuration
```bash
# Copy environment template
cp .env.example .env

# Edit .env with your database credentials
DB_HOST=localhost
DB_PORT=5432
DB_NAME=football_db
DB_USER=your_username
DB_PASSWORD=your_password
JWT_SECRET=your_jwt_secret_key
```

### 4. Start the Application
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3000`

## API Documentation

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `POST /api/auth/change-password` - Change password

### Leagues
- `GET /api/leagues` - Get all leagues
- `GET /api/leagues/:id` - Get league by ID
- `GET /api/leagues/:id/standings` - Get league standings
- `POST /api/leagues` - Create league (Admin/Moderator)
- `PUT /api/leagues/:id` - Update league (Admin/Moderator)
- `DELETE /api/leagues/:id` - Delete league (Admin)

### Clubs
- `GET /api/clubs` - Get all clubs
- `GET /api/clubs/:id` - Get club by ID
- `GET /api/clubs/:id/squad` - Get club squad
- `GET /api/clubs/:id/transfers` - Get club transfers
- `POST /api/clubs` - Create club (Admin/Moderator)
- `PUT /api/clubs/:id` - Update club (Admin/Moderator)
- `DELETE /api/clubs/:id` - Delete club (Admin)

### Players
- `GET /api/players` - Get all players
- `GET /api/players/:id` - Get player by ID
- `GET /api/players/:id/stats` - Get player statistics
- `GET /api/players/search` - Search players
- `POST /api/players` - Create player (Admin/Moderator)
- `PUT /api/players/:id` - Update player (Admin/Moderator)
- `DELETE /api/players/:id` - Delete player (Admin)

### Matches
- `GET /api/matches` - Get all matches
- `GET /api/matches/:id` - Get match by ID
- `GET /api/matches/upcoming/fixtures` - Get upcoming matches
- `GET /api/matches/recent/results` - Get recent results
- `POST /api/matches` - Create match (Admin/Moderator)
- `PUT /api/matches/:id` - Update match (Admin/Moderator)
- `POST /api/matches/:id/events` - Add match event (Admin/Moderator)
- `DELETE /api/matches/:id` - Delete match (Admin)

### Transfers
- `GET /api/transfers` - Get all transfers
- `GET /api/transfers/:id` - Get transfer by ID
- `GET /api/transfers/recent/completed` - Get recent transfers
- `GET /api/transfers/rumors/latest` - Get transfer rumors
- `GET /api/transfers/stats/summary` - Get transfer statistics
- `POST /api/transfers` - Create transfer (Admin/Moderator)
- `PUT /api/transfers/:id` - Update transfer (Admin/Moderator)
- `DELETE /api/transfers/:id` - Delete transfer (Admin)

### Contributions
- `GET /api/contributions` - Get contributions
- `GET /api/contributions/:id` - Get contribution by ID
- `GET /api/contributions/moderation/pending` - Get pending contributions (Moderator)
- `GET /api/contributions/user/:userId/stats` - Get user contribution stats
- `POST /api/contributions` - Create contribution (Authenticated)
- `PUT /api/contributions/:id/review` - Review contribution (Moderator)
- `DELETE /api/contributions/:id` - Delete contribution

### Admin
- `GET /api/admin/dashboard/stats` - Get dashboard statistics (Moderator)
- `GET /api/admin/users` - Get all users (Admin)
- `PUT /api/admin/users/:id/role` - Update user role (Admin)
- `PUT /api/admin/users/:id/toggle-active` - Toggle user status (Admin)
- `GET /api/admin/logs/activity` - Get activity logs (Admin)
- `POST /api/admin/contributions/bulk-review` - Bulk review contributions (Moderator)
- `POST /api/admin/cleanup/inactive-users` - Cleanup inactive users (Admin)
- `GET /api/admin/export/:entity` - Export data (Admin)

## User Roles

### User (Default)
- View all public data
- Create contributions
- Manage own profile

### Moderator
- All user permissions
- Review and approve contributions
- Create/update players, clubs, matches, transfers
- Access moderation dashboard

### Admin
- All moderator permissions
- User management
- System administration
- Data export and cleanup
- Delete any content

## Data Models

### Core Entities
- **Users**: Authentication and user management
- **Leagues**: Competition organization
- **Clubs**: Team information and league participation
- **Players**: Player profiles and statistics
- **Matches**: Fixtures, results, and events
- **Transfers**: Player movement tracking
- **Contributions**: Community-driven updates

### Key Relationships
- Players belong to Clubs
- Clubs participate in Leagues
- Matches involve two Clubs in a League
- Transfers move Players between Clubs
- Users can contribute updates for moderation

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Rate limiting
- Input validation and sanitization
- CORS protection
- Security headers with Helmet

## Development

### Available Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run tests (to be implemented)

### Environment Variables
See `.env.example` for all required environment variables.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Roadmap

### Immediate (Month 1)
- ✅ Backend API development
- 🔄 React frontend development
- 🔄 Admin dashboard implementation

### Short-term (Month 2)
- User authentication frontend
- Player and club profile pages
- Match results and standings
- Transfer tracking interface

### Medium-term (Month 3)
- Community contribution system
- Market value voting
- Transfer rumors section
- Mobile responsiveness

### Long-term
- Multiple league support
- Advanced statistics
- API rate limiting tiers
- Mobile app development

## Support

For questions or issues, please create an issue in the repository or contact the development team.