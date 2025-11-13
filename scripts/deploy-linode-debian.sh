#!/bin/bash

#############################################
# Propeller CRM - Debian 12 Deployment Script
# For Linode $5/month instance with domain
#############################################

set -e

echo "================================================"
echo "Propeller CRM Deployment on Debian 12"
echo "================================================"
echo ""

# Configuration
read -p "Enter your domain (e.g., crm.yourdomain.com): " DOMAIN
read -p "Enter API subdomain (e.g., api.crm.yourdomain.com): " API_DOMAIN
read -p "Enter admin email for SSL certificate: " ADMIN_EMAIL
read -p "Enter PostgreSQL password: " -s DB_PASSWORD
echo ""
read -p "Enter Propeller Client ID: " PROPELLER_CLIENT_ID
read -p "Enter Propeller Client Secret: " -s PROPELLER_CLIENT_SECRET
echo ""

JWT_SECRET=$(openssl rand -base64 32)

echo ""
echo "Configuration:"
echo "  Domain: $DOMAIN"
echo "  API Domain: $API_DOMAIN"
echo "  Email: $ADMIN_EMAIL"
echo ""
read -p "Continue with installation? (y/n) " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    exit 1
fi

echo ""
echo "Step 1: System Update"
echo "================================================"
sudo apt update && sudo apt upgrade -y

echo ""
echo "Step 2: Installing Dependencies"
echo "================================================"

# Install basic dependencies
sudo apt install -y curl wget git ufw fail2ban htop

# Install Node.js 20
echo "Installing Node.js 20..."
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo bash -
sudo apt install -y nodejs

# Install PostgreSQL
echo "Installing PostgreSQL..."
sudo apt install -y postgresql postgresql-contrib

# Install Redis
echo "Installing Redis..."
sudo apt install -y redis-server

# Install Nginx
echo "Installing Nginx..."
sudo apt install -y nginx

# Install Certbot for SSL
echo "Installing Certbot..."
sudo apt install -y certbot python3-certbot-nginx

# Install PM2
echo "Installing PM2..."
sudo npm install -g pm2

echo ""
echo "Step 3: Configuring Firewall"
echo "================================================"
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw --force enable

echo ""
echo "Step 4: Setting up PostgreSQL"
echo "================================================"
sudo -u postgres psql <<EOF
CREATE DATABASE propeller_crm;
CREATE USER propeller_user WITH PASSWORD '$DB_PASSWORD';
GRANT ALL PRIVILEGES ON DATABASE propeller_crm TO propeller_user;
\q
EOF

# Optimize PostgreSQL for 1GB RAM
sudo tee -a /etc/postgresql/15/main/postgresql.conf > /dev/null <<EOF

# Optimizations for 1GB RAM
shared_buffers = 128MB
effective_cache_size = 256MB
work_mem = 4MB
maintenance_work_mem = 64MB
max_connections = 20
EOF

sudo systemctl restart postgresql

echo ""
echo "Step 5: Configuring Redis"
echo "================================================"
sudo tee -a /etc/redis/redis.conf > /dev/null <<EOF

# Memory limit
maxmemory 100mb
maxmemory-policy allkeys-lru
EOF

sudo systemctl restart redis

echo ""
echo "Step 6: Creating Swap Space (2GB)"
echo "================================================"
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab

echo ""
echo "Step 7: Cloning Repository"
echo "================================================"
cd /var/www
sudo mkdir -p propeller-crm
sudo chown -R $USER:$USER propeller-crm
cd propeller-crm

# Clone your repository
read -p "Enter Git repository URL (e.g., https://github.com/tawseo/TAW.git): " REPO_URL
read -p "Enter branch name (press Enter for 'main'): " BRANCH_NAME
BRANCH_NAME=${BRANCH_NAME:-main}

echo "Cloning from $REPO_URL (branch: $BRANCH_NAME)..."
git clone -b $BRANCH_NAME $REPO_URL .

echo ""
echo "Step 8: Creating Environment File"
echo "================================================"
cat > .env <<EOF
# Database Configuration
POSTGRES_USER=propeller_user
POSTGRES_PASSWORD=$DB_PASSWORD
POSTGRES_DB=propeller_crm
DATABASE_URL=postgresql://propeller_user:$DB_PASSWORD@localhost:5432/propeller_crm

# Backend Configuration
BACKEND_PORT=4000
NODE_ENV=production

# Frontend Configuration
FRONTEND_PORT=3000
NEXT_PUBLIC_API_URL=https://$API_DOMAIN

# JWT Configuration
JWT_SECRET=$JWT_SECRET
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Propeller API Configuration
PROPELLER_API_URL=https://secure.propellerpowered.co.uk/Admin
PROPELLER_CLIENT_ID=$PROPELLER_CLIENT_ID
PROPELLER_CLIENT_SECRET=$PROPELLER_CLIENT_SECRET
PROPELLER_OAUTH_TOKEN_URL=https://secure.propellerpowered.co.uk/Admin/oauth/token

# Redis Configuration
REDIS_URL=redis://localhost:6379

# CORS Configuration
CORS_ORIGIN=https://$DOMAIN

# Application
APP_NAME=Propeller CRM
APP_URL=https://$DOMAIN
EOF

echo ""
echo "Step 9: Building Backend"
echo "================================================"
cd /var/www/propeller-crm/backend
npm install --production
npx prisma generate
npx prisma migrate deploy
npm run build

echo ""
echo "Step 10: Building Frontend"
echo "================================================"
cd /var/www/propeller-crm/frontend
npm install --production
npm run build

echo ""
echo "Step 11: Setting up PM2"
echo "================================================"
cd /var/www/propeller-crm

cat > ecosystem.config.js <<EOF
module.exports = {
  apps: [
    {
      name: 'propeller-backend',
      cwd: './backend',
      script: 'dist/index.js',
      instances: 1,
      exec_mode: 'fork',
      max_memory_restart: '300M',
      env: {
        NODE_ENV: 'production',
        PORT: 4000,
      },
    },
    {
      name: 'propeller-frontend',
      cwd: './frontend',
      script: 'node_modules/next/dist/bin/next',
      args: 'start',
      instances: 1,
      exec_mode: 'fork',
      max_memory_restart: '400M',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
    },
  ],
};
EOF

# Start applications
pm2 start ecosystem.config.js
pm2 save
pm2 startup systemd -u $USER --hp /home/$USER

echo ""
echo "Step 12: Configuring Nginx"
echo "================================================"

# Frontend configuration
sudo tee /etc/nginx/sites-available/propeller-frontend > /dev/null <<EOF
server {
    listen 80;
    server_name $DOMAIN;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }
}
EOF

# Backend API configuration
sudo tee /etc/nginx/sites-available/propeller-backend > /dev/null <<EOF
server {
    listen 80;
    server_name $API_DOMAIN;

    location / {
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;

        # CORS headers
        add_header 'Access-Control-Allow-Origin' 'https://$DOMAIN' always;
        add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, OPTIONS' always;
        add_header 'Access-Control-Allow-Headers' 'Authorization, Content-Type' always;
        add_header 'Access-Control-Allow-Credentials' 'true' always;
    }
}
EOF

# Enable sites
sudo ln -sf /etc/nginx/sites-available/propeller-frontend /etc/nginx/sites-enabled/
sudo ln -sf /etc/nginx/sites-available/propeller-backend /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default

# Test and reload
sudo nginx -t
sudo systemctl reload nginx

echo ""
echo "Step 13: Setting up SSL with Let's Encrypt"
echo "================================================"
echo "Waiting 10 seconds for DNS propagation..."
sleep 10

# Get SSL certificates
sudo certbot --nginx -d $DOMAIN -d $API_DOMAIN --non-interactive --agree-tos --email $ADMIN_EMAIL --redirect

# Set up auto-renewal
sudo systemctl enable certbot.timer

echo ""
echo "Step 14: Security Hardening"
echo "================================================"

# Configure Fail2Ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban

# Disable root login via SSH
sudo sed -i 's/PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config
sudo sed -i 's/#PasswordAuthentication yes/PasswordAuthentication no/' /etc/ssh/sshd_config
sudo systemctl restart sshd

# Set up automatic security updates
sudo apt install -y unattended-upgrades
sudo dpkg-reconfigure --priority=low unattended-upgrades

echo ""
echo "================================================"
echo "✅ Deployment Complete!"
echo "================================================"
echo ""
echo "Your Propeller CRM is now running at:"
echo "  Frontend: https://$DOMAIN"
echo "  Backend API: https://$API_DOMAIN"
echo ""
echo "Important Information:"
echo "  - Database: propeller_crm"
echo "  - DB User: propeller_user"
echo "  - DB Password: [saved in .env]"
echo ""
echo "Management Commands:"
echo "  - View logs: pm2 logs"
echo "  - Restart apps: pm2 restart all"
echo "  - Monitor: pm2 monit"
echo "  - Nginx logs: sudo tail -f /var/log/nginx/error.log"
echo ""
echo "Next Steps:"
echo "  1. Verify DNS is pointing to this server IP"
echo "  2. Test: https://$DOMAIN"
echo "  3. Login with Propeller credentials"
echo ""
echo "SSL Certificate Auto-Renewal:"
echo "  - Certificates will auto-renew via certbot"
echo "  - Check renewal: sudo certbot renew --dry-run"
echo ""
