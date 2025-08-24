# Football Tracker MVP - Deployment Guide

This guide provides comprehensive instructions for deploying the Football Tracker MVP in various environments.

## 🚀 Quick Start with Docker

### Prerequisites

- Docker (v20.10+)
- Docker Compose (v2.0+)
- Git

### Local Deployment

1. **Clone and Setup**
   ```bash
   git clone <repository-url>
   cd football-tracker
   ```

2. **Configure Environment**
   ```bash
   cp .env.production .env
   # Edit .env with your configuration
   ```

3. **Deploy with Docker Compose**
   ```bash
   chmod +x deploy.sh
   ./deploy.sh
   ```

4. **Access Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001/api
   - Database: localhost:5432

## 🌐 Production Deployment Options

### Option 1: VPS/Cloud Server (Recommended)

#### Requirements
- Ubuntu 20.04+ or similar Linux distribution
- 2GB+ RAM
- 20GB+ storage
- Docker and Docker Compose installed

#### Steps

1. **Server Setup**
   ```bash
   # Update system
   sudo apt update && sudo apt upgrade -y
   
   # Install Docker
   curl -fsSL https://get.docker.com -o get-docker.sh
   sudo sh get-docker.sh
   
   # Install Docker Compose
   sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
   sudo chmod +x /usr/local/bin/docker-compose
   ```

2. **Deploy Application**
   ```bash
   git clone <repository-url>
   cd football-tracker
   
   # Configure production environment
   cp .env.production .env
   nano .env  # Update with production values
   
   # Deploy
   ./deploy.sh
   ```

3. **Setup Reverse Proxy (Nginx)**
   ```bash
   # Install Nginx
   sudo apt install nginx -y
   
   # Configure domain
   sudo nano /etc/nginx/sites-available/football-tracker
   ```

   Example Nginx configuration:
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }
       
       location /api {
           proxy_pass http://localhost:3001;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }
   }
   ```

4. **Enable SSL with Let's Encrypt**
   ```bash
   sudo apt install certbot python3-certbot-nginx -y
   sudo certbot --nginx -d yourdomain.com
   ```

### Option 2: Heroku Deployment

1. **Prepare for Heroku**
   ```bash
   # Install Heroku CLI
   npm install -g heroku
   
   # Login to Heroku
   heroku login
   ```

2. **Create Heroku Apps**
   ```bash
   # Create backend app
   heroku create football-tracker-api
   
   # Create frontend app
   heroku create football-tracker-web
   ```

3. **Add PostgreSQL**
   ```bash
   heroku addons:create heroku-postgresql:hobby-dev --app football-tracker-api
   ```

4. **Configure Environment Variables**
   ```bash
   heroku config:set NODE_ENV=production --app football-tracker-api
   heroku config:set JWT_SECRET=your-secret --app football-tracker-api
   # Add other environment variables
   ```

5. **Deploy**
   ```bash
   # Deploy backend
   git subtree push --prefix=. heroku main
   
   # Deploy frontend
   cd frontend
   heroku create football-tracker-frontend
   heroku buildpacks:set mars/create-react-app
   git push heroku main
   ```

### Option 3: AWS/DigitalOcean/Linode

Similar to VPS deployment but with cloud-specific configurations:

1. **Create VM instance**
2. **Configure security groups/firewall**
3. **Follow VPS deployment steps**
4. **Setup load balancer (optional)**
5. **Configure auto-scaling (optional)**

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `DB_HOST` | Database host | localhost | Yes |
| `DB_PORT` | Database port | 5432 | Yes |
| `DB_NAME` | Database name | football_tracker | Yes |
| `DB_USER` | Database user | postgres | Yes |
| `DB_PASSWORD` | Database password | - | Yes |
| `JWT_SECRET` | JWT signing secret | - | Yes |
| `NODE_ENV` | Environment | development | Yes |
| `PORT` | Server port | 3000 | No |
| `CORS_ORIGIN` | Allowed origins | * | No |

### Database Setup

The application will automatically create tables on first run. For production:

1. **Create database**
   ```sql
   CREATE DATABASE football_tracker;
   CREATE USER football_user WITH PASSWORD 'secure_password';
   GRANT ALL PRIVILEGES ON DATABASE football_tracker TO football_user;
   ```

2. **Run migrations** (if applicable)
   ```bash
   npm run migrate
   ```

## 📊 Monitoring and Maintenance

### Health Checks

- Backend: `GET /api/health`
- Frontend: `GET /health`
- Database: Connection test via backend

### Logging

```bash
# View application logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Backup

```bash
# Database backup
docker-compose exec db pg_dump -U postgres football_tracker > backup.sql

# Restore database
docker-compose exec -T db psql -U postgres football_tracker < backup.sql
```

### Updates

```bash
# Pull latest changes
git pull origin main

# Rebuild and restart
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

## 🔒 Security Considerations

1. **Environment Variables**
   - Never commit `.env` files
   - Use strong passwords and secrets
   - Rotate JWT secrets regularly

2. **Database Security**
   - Use strong database passwords
   - Limit database access to application only
   - Enable SSL for database connections

3. **Application Security**
   - Keep dependencies updated
   - Use HTTPS in production
   - Implement rate limiting
   - Regular security audits

4. **Server Security**
   - Keep OS updated
   - Configure firewall
   - Use SSH keys instead of passwords
   - Regular backups

## 🚨 Troubleshooting

### Common Issues

1. **Port conflicts**
   ```bash
   # Check what's using the port
   sudo lsof -i :3000
   
   # Kill process if needed
   sudo kill -9 <PID>
   ```

2. **Database connection issues**
   ```bash
   # Check database logs
   docker-compose logs db
   
   # Test connection
   docker-compose exec db psql -U postgres -d football_tracker
   ```

3. **Memory issues**
   ```bash
   # Check memory usage
   docker stats
   
   # Increase Docker memory limit
   # Docker Desktop > Settings > Resources > Memory
   ```

### Performance Optimization

1. **Database**
   - Add indexes for frequently queried fields
   - Use connection pooling
   - Regular VACUUM and ANALYZE

2. **Application**
   - Enable gzip compression
   - Use CDN for static assets
   - Implement caching (Redis)

3. **Frontend**
   - Code splitting
   - Image optimization
   - Bundle analysis

## 📞 Support

For deployment issues:
1. Check logs first
2. Verify environment configuration
3. Test individual services
4. Check network connectivity
5. Review security settings

---

**Note**: This is an MVP deployment guide. For production use, consider additional security measures, monitoring solutions, and scalability planning.