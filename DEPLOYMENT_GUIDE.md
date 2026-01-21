# Content Africa - Deployment Guide

This guide covers deploying Content Africa to a VPS or dedicated server (like Namecheap VPS).

## Prerequisites

- Node.js 20+ installed
- PostgreSQL database (can use Neon, Supabase, or self-hosted)
- Domain name with SSL certificate
- PM2 process manager (optional but recommended)

## Server Requirements

- **OS**: Ubuntu 20.04+ or similar Linux distribution
- **RAM**: Minimum 1GB (2GB recommended)
- **Storage**: 10GB minimum
- **CPU**: 1+ cores

---

## Step 1: Server Setup

### Install Node.js

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### Install PM2 (Process Manager)

```bash
sudo npm install -g pm2
```

### Install Nginx (Reverse Proxy)

```bash
sudo apt-get install -y nginx
```

---

## Step 2: Upload Your Code

### Option A: Download from Replit and Upload via SFTP

1. In Replit, click the three dots menu → "Download as ZIP"
2. Upload to your server using SFTP (FileZilla, WinSCP, etc.)
3. Extract to your desired location (e.g., `/var/www/content-africa`)

### Option B: Use Git

```bash
cd /var/www
git clone <your-repository-url> content-africa
cd content-africa
```

---

## Step 3: Install Dependencies

```bash
cd /var/www/content-africa
npm install
```

---

## Step 4: Configure Environment Variables

Create a `.env` file in the project root:

```bash
nano .env
```

Add the following variables:

```env
# Required - Application
NODE_ENV=production
PORT=5000
APP_URL=https://yourdomain.com
SESSION_SECRET=your-super-secret-session-key-min-32-chars

# Required - Database
DATABASE_URL=postgresql://username:password@host:5432/database_name
PGHOST=your-database-host
PGPORT=5432
PGUSER=your-database-user
PGPASSWORD=your-database-password
PGDATABASE=your-database-name

# Required - Email (SendGrid)
SENDGRID_API_KEY=SG.your-sendgrid-api-key
SENDGRID_FROM_EMAIL=noreply@yourdomain.com

# Required - Google OAuth
GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-oauth-client-secret

# Required - Payments (Paystack)
PAYSTACK_SECRET_KEY=sk_live_your-paystack-secret-key

# Optional - Admin
ADMIN_SECRET_CODE=your-admin-registration-code

# Optional - AI Features (Google Gemini)
GEMINI_API_KEY=your-gemini-api-key

# Optional - Social Media Verification (Phyllo)
PHYLLO_API_KEY=your-phyllo-api-key
PHYLLO_CLIENT_SECRET=your-phyllo-client-secret
```

### Environment Variable Details

| Variable | Description | Required |
|----------|-------------|----------|
| `NODE_ENV` | Set to `production` | Yes |
| `PORT` | Server port (default: 5000) | Yes |
| `APP_URL` | Your full domain URL with https | Yes |
| `SESSION_SECRET` | Random string for session encryption (32+ chars) | Yes |
| `DATABASE_URL` | Full PostgreSQL connection string | Yes |
| `SENDGRID_API_KEY` | SendGrid API key for emails | Yes |
| `SENDGRID_FROM_EMAIL` | Email address to send from | Yes |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | Yes |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | Yes |
| `PAYSTACK_SECRET_KEY` | Paystack secret key for payments | Yes |
| `ADMIN_SECRET_CODE` | Code to register as admin | No |
| `GEMINI_API_KEY` | Google Gemini API key for AI features | No |
| `PHYLLO_API_KEY` | Phyllo API key for social verification | No |
| `PHYLLO_CLIENT_SECRET` | Phyllo client secret | No |

---

## Step 5: Setup Database

### Option A: Use Neon (Recommended - Serverless)

1. Create account at [neon.tech](https://neon.tech)
2. Create a new project
3. Copy the connection string to `DATABASE_URL`

### Option B: Use Supabase

1. Create account at [supabase.com](https://supabase.com)
2. Create a new project
3. Go to Settings → Database → Connection string
4. Copy to `DATABASE_URL`

### Option C: Self-hosted PostgreSQL

```bash
sudo apt-get install -y postgresql
sudo -u postgres createuser --interactive
sudo -u postgres createdb content_africa
```

### Push Database Schema

```bash
npm run db:push
```

---

## Step 6: Build for Production

```bash
npm run build
```

This creates the `dist/` folder with optimized frontend files.

---

## Step 7: Start the Application

### Using PM2 (Recommended)

```bash
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup  # Follow the instructions to enable auto-start
```

### Manual Start

```bash
npm run start
```

---

## Step 8: Configure Nginx

Create an Nginx configuration:

```bash
sudo nano /etc/nginx/sites-available/content-africa
```

Add this configuration:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable the site and restart Nginx:

```bash
sudo ln -s /etc/nginx/sites-available/content-africa /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

## Step 9: Setup SSL (HTTPS)

Using Let's Encrypt (free):

```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

Follow the prompts to complete SSL setup.

---

## Step 10: Configure Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Navigate to APIs & Services → Credentials
3. Select your OAuth 2.0 Client ID
4. Add your new domain to:
   - **Authorized JavaScript origins**: `https://yourdomain.com`
   - **Authorized redirect URIs**: `https://yourdomain.com/api/auth/google-callback`
5. Save changes

---

## Step 11: Configure Paystack

1. Log in to [Paystack Dashboard](https://dashboard.paystack.com)
2. Go to Settings → API Keys & Webhooks
3. Add your new domain to the webhook URL if needed
4. Update `PAYSTACK_SECRET_KEY` with your live key for production

---

## Useful Commands

### View Logs

```bash
pm2 logs content-africa
```

### Restart Application

```bash
pm2 restart content-africa
```

### Stop Application

```bash
pm2 stop content-africa
```

### Check Status

```bash
pm2 status
```

### Update Code

```bash
cd /var/www/content-africa
git pull  # If using git
npm install
npm run build
pm2 restart content-africa
```

---

## Troubleshooting

### Application won't start

1. Check logs: `pm2 logs content-africa`
2. Verify environment variables are set: `cat .env`
3. Ensure database is accessible: `npm run db:push`

### 502 Bad Gateway

1. Check if app is running: `pm2 status`
2. Check Nginx config: `sudo nginx -t`
3. Restart both services:
   ```bash
   pm2 restart content-africa
   sudo systemctl restart nginx
   ```

### Database connection errors

1. Verify `DATABASE_URL` is correct
2. Check if database server is accessible from your VPS
3. For Neon: Ensure your IP is not blocked

### Emails not sending

1. Verify `SENDGRID_API_KEY` is valid
2. Check SendGrid dashboard for any errors
3. Verify `SENDGRID_FROM_EMAIL` is a verified sender

### Google OAuth not working

1. Verify `GOOGLE_CLIENT_ID` matches your OAuth client
2. Check that your domain is in authorized origins
3. Ensure redirect URI includes `/api/auth/google-callback`

---

## Security Recommendations

1. **Firewall**: Only allow ports 22 (SSH), 80 (HTTP), and 443 (HTTPS)
   ```bash
   sudo ufw allow 22
   sudo ufw allow 80
   sudo ufw allow 443
   sudo ufw enable
   ```

2. **Keep system updated**:
   ```bash
   sudo apt-get update && sudo apt-get upgrade -y
   ```

3. **Use strong passwords** for all services

4. **Regular backups**: Set up automated database backups

5. **Monitor logs**: Check PM2 and Nginx logs regularly

---

## File Structure

After deployment, your server should have:

```
/var/www/content-africa/
├── dist/                  # Production frontend build
├── server/                # Backend TypeScript files
├── components/            # React components
├── shared/                # Shared types and schemas
├── attached_assets/       # Uploaded images and assets
├── .env                   # Environment variables (create this)
├── ecosystem.config.cjs   # PM2 configuration
├── package.json           # Dependencies
└── ...
```

---

## Support

For issues specific to the platform:
- Check the troubleshooting section above
- Review PM2 logs for error details
- Ensure all environment variables are correctly set
