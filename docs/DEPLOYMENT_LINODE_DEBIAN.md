# Propeller CRM - Linode Deployment Guide with Domain

Complete guide for deploying Propeller CRM on Linode $5/month instance with Debian 12 and custom domain.

## 📋 Prerequisites

- ✅ Linode account
- ✅ Domain registered at name.com (or any registrar)
- ✅ Propeller API credentials (Client ID & Secret)
- ✅ SSH key pair

---

## 🌐 Part 1: DNS Configuration (name.com)

### Step 1: Get Your Linode IP Address

After creating your Linode instance, note the IP address. Example: `192.0.2.10`

### Step 2: Configure DNS Records at name.com

Login to name.com and add the following DNS records:

#### Option A: Subdomain Setup (Recommended for Testing)

```
Type    Name              Value (IP)      TTL
──────────────────────────────────────────────
A       crm               192.0.2.10      300
A       api.crm           192.0.2.10      300
```

**Result**:
- `crm.yourdomain.com` → Frontend
- `api.crm.yourdomain.com` → Backend API

#### Option B: Root Domain Setup

```
Type    Name              Value (IP)      TTL
──────────────────────────────────────────────
A       @                 192.0.2.10      300
A       api               192.0.2.10      300
```

**Result**:
- `yourdomain.com` → Frontend
- `api.yourdomain.com` → Backend API

### Step 3: Verify DNS Propagation

```bash
# Check from your local machine
dig crm.yourdomain.com
nslookup api.crm.yourdomain.com

# Or use online tool
# https://dnschecker.org
```

**Wait time**: Usually 5-30 minutes for propagation.

---

## 🖥️ Part 2: Create Linode Instance

### Step 1: Create Linode

1. **Login** to Linode Cloud Manager
2. **Click** "Create Linode"
3. **Select**:
   - **Distribution**: Debian 12
   - **Region**: Closest to your users
   - **Plan**: Nanode 1GB ($5/month) or Linode 2GB ($10/month - recommended)
   - **Label**: propeller-crm-production
   - **Root Password**: Strong password
   - **SSH Keys**: Add your SSH public key
   - **Backups**: Optional ($2/month)

4. **Click** "Create Linode"

### Step 2: Initial Connection

```bash
# SSH into your server
ssh root@YOUR_LINODE_IP

# Update system
apt update && apt upgrade -y

# Create non-root user
adduser deploy
usermod -aG sudo deploy

# Copy SSH key to new user
mkdir -p /home/deploy/.ssh
cp ~/.ssh/authorized_keys /home/deploy/.ssh/
chown -R deploy:deploy /home/deploy/.ssh
chmod 700 /home/deploy/.ssh
chmod 600 /home/deploy/.ssh/authorized_keys

# Switch to deploy user
su - deploy
```

---

## 🚀 Part 3: Automated Deployment

### Option A: Using Deployment Script (Recommended)

```bash
# 1. Download deployment script
wget https://raw.githubusercontent.com/YOUR_REPO/main/scripts/deploy-linode-debian.sh

# OR if you have the repo cloned
# Copy the script from: /scripts/deploy-linode-debian.sh

# 2. Make executable
chmod +x deploy-linode-debian.sh

# 3. Run deployment script
./deploy-linode-debian.sh
```

**The script will prompt you for**:
- Domain name (e.g., `crm.yourdomain.com`)
- API subdomain (e.g., `api.crm.yourdomain.com`)
- Admin email for SSL
- Database password
- Propeller API credentials
- Git repository URL

**What the script does**:
1. ✅ Installs Node.js 20
2. ✅ Installs PostgreSQL 15
3. ✅ Installs Redis
4. ✅ Installs Nginx
5. ✅ Configures firewall (UFW)
6. ✅ Sets up database
7. ✅ Optimizes for 1GB RAM
8. ✅ Creates 2GB swap space
9. ✅ Clones your repository
10. ✅ Builds backend & frontend
11. ✅ Configures PM2
12. ✅ Sets up Nginx reverse proxy
13. ✅ Installs SSL certificates (Let's Encrypt)
14. ✅ Configures auto-renewal
15. ✅ Hardens security

---

## 🔐 Part 4: SSL Certificate Setup

The deployment script automatically sets up SSL using Let's Encrypt.

### Manual SSL Setup (if needed)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Get certificates for both domains
sudo certbot --nginx \
  -d crm.yourdomain.com \
  -d api.crm.yourdomain.com \
  --email your@email.com \
  --agree-tos \
  --redirect

# Test auto-renewal
sudo certbot renew --dry-run
```

**Certificate auto-renewal** is configured automatically via systemd timer.

---

## 📊 Part 5: Verify Deployment

### Check Services

```bash
# Check PM2 apps
pm2 status
pm2 logs

# Check Nginx
sudo systemctl status nginx
sudo nginx -t

# Check PostgreSQL
sudo systemctl status postgresql

# Check Redis
sudo systemctl status redis

# View resource usage
htop
free -h
```

### Test Endpoints

```bash
# Test backend health
curl https://api.crm.yourdomain.com/health

# Test backend API info
curl https://api.crm.yourdomain.com/api

# Test frontend (from browser)
# Open: https://crm.yourdomain.com
```

### Check SSL Certificate

```bash
# Check certificate details
sudo certbot certificates

# Test SSL rating
# Visit: https://www.ssllabs.com/ssltest/analyze.html?d=crm.yourdomain.com
```

---

## 🎛️ Part 6: Management Commands

### PM2 Application Management

```bash
# View all applications
pm2 status

# View logs (all apps)
pm2 logs

# View logs (specific app)
pm2 logs propeller-backend
pm2 logs propeller-frontend

# Restart all
pm2 restart all

# Restart specific app
pm2 restart propeller-backend

# Stop all
pm2 stop all

# Monitor resources
pm2 monit

# Save current process list
pm2 save
```

### Nginx Management

```bash
# Test configuration
sudo nginx -t

# Reload configuration (no downtime)
sudo systemctl reload nginx

# Restart Nginx
sudo systemctl restart nginx

# View error logs
sudo tail -f /var/log/nginx/error.log

# View access logs
sudo tail -f /var/log/nginx/access.log
```

### Database Management

```bash
# Connect to PostgreSQL
sudo -u postgres psql propeller_crm

# Run migrations
cd /var/www/propeller-crm/backend
npx prisma migrate deploy

# Open Prisma Studio (development only)
npx prisma studio

# Backup database
sudo -u postgres pg_dump propeller_crm > backup_$(date +%Y%m%d).sql

# Restore database
sudo -u postgres psql propeller_crm < backup_20250112.sql
```

### System Monitoring

```bash
# Check memory usage
free -h

# Check disk usage
df -h

# Monitor processes
htop

# Check firewall status
sudo ufw status

# View system logs
sudo journalctl -xe

# Check failed login attempts
sudo tail /var/log/auth.log
```

---

## 🔧 Part 7: Troubleshooting

### Issue: Site Not Accessible

```bash
# 1. Check DNS resolution
dig crm.yourdomain.com

# 2. Check firewall
sudo ufw status

# 3. Check Nginx is running
sudo systemctl status nginx

# 4. Check Nginx error logs
sudo tail -50 /var/log/nginx/error.log

# 5. Check if apps are running
pm2 status
```

### Issue: SSL Certificate Error

```bash
# 1. Check certificate
sudo certbot certificates

# 2. Renew manually
sudo certbot renew

# 3. Check Nginx SSL config
sudo nginx -t
```

### Issue: Out of Memory

```bash
# 1. Check memory usage
free -h

# 2. Check swap
swapon --show

# 3. Restart apps with lower memory
pm2 restart all

# 4. Check for memory leaks
pm2 monit
```

### Issue: Database Connection Failed

```bash
# 1. Check PostgreSQL is running
sudo systemctl status postgresql

# 2. Check connection string in .env
cat /var/www/propeller-crm/.env | grep DATABASE_URL

# 3. Test connection
sudo -u postgres psql propeller_crm

# 4. Check PostgreSQL logs
sudo tail -50 /var/log/postgresql/postgresql-15-main.log
```

---

## 📈 Part 8: Performance Optimization

### For $5 Instance (1GB RAM)

```bash
# 1. Reduce PM2 instances (already set to 1)
# 2. Increase swap if needed
sudo fallocate -l 3G /swapfile2
sudo chmod 600 /swapfile2
sudo mkswap /swapfile2
sudo swapon /swapfile2

# 3. Optimize PostgreSQL (already optimized in script)
# 4. Monitor memory usage regularly
pm2 monit
```

### Enable Gzip Compression in Nginx

```bash
sudo nano /etc/nginx/nginx.conf
```

Add inside `http` block:
```nginx
# Gzip compression
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/json;
```

```bash
sudo nginx -t
sudo systemctl reload nginx
```

---

## 🔒 Part 9: Security Checklist

- [x] Firewall enabled (UFW)
- [x] SSH root login disabled
- [x] SSH password auth disabled (key-only)
- [x] Fail2Ban installed
- [x] SSL/TLS certificates installed
- [x] Automatic security updates enabled
- [x] Strong database password
- [x] Strong JWT secret
- [x] CORS properly configured
- [ ] Set up backup strategy
- [ ] Configure log rotation
- [ ] Set up monitoring alerts

### Additional Security Steps

```bash
# 1. Set up log rotation
sudo nano /etc/logrotate.d/propeller-crm
```

Add:
```
/var/www/propeller-crm/logs/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 deploy deploy
    sharedscripts
}
```

```bash
# 2. Limit SSH access by IP (optional)
sudo ufw allow from YOUR_IP to any port 22
sudo ufw delete allow OpenSSH
```

---

## 💾 Part 10: Backup Strategy

### Automated Daily Backups

```bash
# Create backup script
sudo nano /usr/local/bin/backup-propeller.sh
```

```bash
#!/bin/bash
BACKUP_DIR="/var/backups/propeller"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR

# Backup database
sudo -u postgres pg_dump propeller_crm | gzip > $BACKUP_DIR/db_$DATE.sql.gz

# Backup uploads (if any)
tar -czf $BACKUP_DIR/uploads_$DATE.tar.gz /var/www/propeller-crm/uploads 2>/dev/null || true

# Keep only last 7 days
find $BACKUP_DIR -name "*.gz" -mtime +7 -delete

echo "Backup completed: $DATE"
```

```bash
# Make executable
sudo chmod +x /usr/local/bin/backup-propeller.sh

# Add to crontab (daily at 2 AM)
sudo crontab -e
```

Add:
```
0 2 * * * /usr/local/bin/backup-propeller.sh >> /var/log/propeller-backup.log 2>&1
```

---

## 📱 Part 11: Monitoring & Alerts

### Install Netdata (Optional)

```bash
# Install Netdata for real-time monitoring
bash <(curl -Ss https://my-netdata.io/kickstart.sh)

# Access at: http://YOUR_IP:19999
# Configure firewall
sudo ufw allow 19999/tcp
```

---

## 🎯 Quick Reference

### Important Files & Locations

| Item | Location |
|------|----------|
| Application | `/var/www/propeller-crm` |
| Environment | `/var/www/propeller-crm/.env` |
| PM2 Config | `/var/www/propeller-crm/ecosystem.config.js` |
| Nginx Config (Frontend) | `/etc/nginx/sites-available/propeller-frontend` |
| Nginx Config (Backend) | `/etc/nginx/sites-available/propeller-backend` |
| SSL Certificates | `/etc/letsencrypt/live/` |
| Application Logs | `pm2 logs` |
| Nginx Logs | `/var/log/nginx/` |
| PostgreSQL Logs | `/var/log/postgresql/` |
| Backups | `/var/backups/propeller/` |

### Important Commands

```bash
# Application
pm2 status              # Check app status
pm2 restart all         # Restart apps
pm2 logs                # View logs

# Nginx
sudo systemctl reload nginx   # Reload config
sudo nginx -t                 # Test config

# Database
sudo -u postgres psql propeller_crm   # Access DB

# SSL
sudo certbot renew --dry-run          # Test renewal

# Monitoring
htop                    # System resources
pm2 monit              # App resources
free -h                # Memory usage
df -h                  # Disk usage
```

---

## ✅ Post-Deployment Checklist

- [ ] DNS records configured at name.com
- [ ] Linode instance created with Debian 12
- [ ] Deployment script executed successfully
- [ ] SSL certificates installed and working
- [ ] Frontend accessible at https://crm.yourdomain.com
- [ ] Backend API accessible at https://api.crm.yourdomain.com
- [ ] Can login with Propeller credentials
- [ ] Database migrations applied
- [ ] PM2 applications running
- [ ] Firewall configured
- [ ] Fail2Ban active
- [ ] Backup script configured
- [ ] Monitoring set up

---

## 📞 Support & Resources

- **Linode Documentation**: https://www.linode.com/docs/
- **Debian Documentation**: https://www.debian.org/doc/
- **Let's Encrypt**: https://letsencrypt.org/docs/
- **PM2 Documentation**: https://pm2.keymetrics.io/docs/
- **Nginx Documentation**: https://nginx.org/en/docs/

---

**Created**: 2025-11-12
**For**: Propeller CRM v0.2.0
**Platform**: Linode with Debian 12
