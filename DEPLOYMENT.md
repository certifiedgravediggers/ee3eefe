# Deployment Guide

This guide covers deploying the encrypted chat application to production.

## Architecture Overview

- **Frontend**: React SPA deployed on Vercel
- **Backend**: Node.js server deployed on Railway/Render/Heroku
- **Database**: PostgreSQL (provided by hosting platform)
- **WebSocket**: Socket.io for real-time communication

## Prerequisites

- GitHub account
- Vercel account (free tier works)
- Railway/Render account (free tier works)
- Domain name (optional)

## Step 1: Prepare Repository

```bash
# Initialize git repository
git init
git add .
git commit -m "Initial commit"

# Create GitHub repository and push
git remote add origin https://github.com/yourusername/encrypted-chat.git
git branch -M main
git push -u origin main
```

## Step 2: Deploy Backend (Railway)

### Option A: Using Railway CLI

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Navigate to server directory
cd server

# Initialize Railway project
railway init

# Add PostgreSQL database
railway add --database postgresql

# Deploy
railway up

# Set environment variables
railway variables set NODE_ENV=production
railway variables set JWT_SECRET=$(openssl rand -base64 32)
railway variables set CLIENT_URL=https://your-app.vercel.app
```

### Option B: Using Railway Dashboard

1. Go to [railway.app](https://railway.app)
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Set root directory to `server`
5. Add PostgreSQL database from "New" menu
6. Configure environment variables:
   - `NODE_ENV`: production
   - `JWT_SECRET`: (generate with `openssl rand -base64 32`)
   - `CLIENT_URL`: https://your-app.vercel.app
   - `DATABASE_URL`: (automatically set by Railway)
   - `PORT`: (automatically set by Railway)

7. Deploy!

Your backend will be available at: `https://your-app.up.railway.app`

## Step 3: Deploy Frontend (Vercel)

### Option A: Using Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Navigate to client directory
cd client

# Deploy
vercel

# For production
vercel --prod
```

### Option B: Using Vercel Dashboard

1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import your GitHub repository
4. Configure:
   - **Framework Preset**: Vite
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

5. Add environment variables:
   - `VITE_API_URL`: https://your-app.up.railway.app
   - `VITE_WS_URL`: https://your-app.up.railway.app

6. Deploy!

Your frontend will be available at: `https://your-app.vercel.app`

## Step 4: Update CORS Settings

After deployment, update your backend's `CLIENT_URL` environment variable to match your Vercel URL:

```bash
# Railway
railway variables set CLIENT_URL=https://your-app.vercel.app

# Or update in dashboard
```

## Step 5: Configure Custom Domain (Optional)

### Vercel (Frontend)

1. Go to Project Settings → Domains
2. Add your custom domain
3. Follow DNS configuration instructions

### Railway (Backend)

1. Go to Project Settings → Domains
2. Add custom domain
3. Configure DNS:
   - Type: CNAME
   - Name: api (or your subdomain)
   - Value: your-app.up.railway.app

## Alternative: Deploy Backend to Render

### Using Render Dashboard

1. Go to [render.com](https://render.com)
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   - **Name**: encrypted-chat-api
   - **Root Directory**: `server`
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free

5. Add PostgreSQL database:
   - Click "New +" → "PostgreSQL"
   - Connect to your web service

6. Environment variables:
   - `NODE_ENV`: production
   - `JWT_SECRET`: (generate secure key)
   - `CLIENT_URL`: https://your-app.vercel.app
   - `DATABASE_URL`: (automatically set by Render)

## Alternative: Deploy Backend to Heroku

```bash
# Install Heroku CLI
npm install -g heroku

# Login
heroku login

# Create app
cd server
heroku create your-app-name

# Add PostgreSQL
heroku addons:create heroku-postgresql:mini

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=$(openssl rand -base64 32)
heroku config:set CLIENT_URL=https://your-app.vercel.app

# Deploy
git subtree push --prefix server heroku main

# Or if using separate repo
git push heroku main
```

## Environment Variables Reference

### Backend (Server)

| Variable | Description | Example |
|----------|-------------|---------|
| `NODE_ENV` | Environment | `production` |
| `PORT` | Server port | `3001` (auto-set by host) |
| `DATABASE_URL` | PostgreSQL connection | Auto-set by hosting |
| `JWT_SECRET` | JWT signing key | Generate with `openssl rand -base64 32` |
| `CLIENT_URL` | Frontend URL | `https://your-app.vercel.app` |
| `STUN_SERVER` | STUN server for WebRTC | `stun:stun.l.google.com:19302` |

### Frontend (Client)

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | `https://your-app.up.railway.app` |
| `VITE_WS_URL` | WebSocket URL | `https://your-app.up.railway.app` |

## Post-Deployment Checklist

- [ ] Backend is accessible and returns 200 on `/health`
- [ ] Frontend loads without errors
- [ ] User registration works
- [ ] User login works
- [ ] Real-time messaging works
- [ ] Voice calling works (test with 2 users)
- [ ] CORS is properly configured
- [ ] SSL/HTTPS is enabled on both frontend and backend
- [ ] Environment variables are set correctly
- [ ] Database migrations ran successfully

## Monitoring and Logs

### Railway

```bash
# View logs
railway logs

# Or in dashboard: Project → Deployments → View Logs
```

### Render

- Dashboard → Service → Logs tab

### Heroku

```bash
# View logs
heroku logs --tail

# Or in dashboard: App → More → View logs
```

### Vercel

- Dashboard → Project → Deployments → View Function Logs

## Troubleshooting

### WebSocket Connection Issues

If WebSocket connections fail:

1. Ensure backend URL uses `https://` (not `http://`)
2. Check CORS settings include WebSocket upgrade headers
3. Verify hosting platform supports WebSocket connections
4. Check browser console for connection errors

### Database Connection Issues

1. Verify `DATABASE_URL` is set correctly
2. Check database is running and accessible
3. Ensure SSL is enabled for production databases
4. Review server logs for connection errors

### CORS Errors

1. Verify `CLIENT_URL` matches your Vercel deployment URL
2. Ensure no trailing slashes in URLs
3. Check CORS middleware configuration
4. Clear browser cache and try again

### Build Failures

**Frontend:**
- Check all dependencies are in `package.json`
- Verify build command is correct
- Review build logs for specific errors

**Backend:**
- Ensure all environment variables are set
- Check Node.js version compatibility
- Review deployment logs

## Scaling Considerations

### Database

- Upgrade to paid PostgreSQL plan for better performance
- Enable connection pooling
- Add database indexes for frequently queried fields
- Consider read replicas for high traffic

### Backend

- Enable auto-scaling on hosting platform
- Add Redis for session management
- Implement rate limiting
- Use CDN for static assets

### WebRTC

- Deploy TURN server for better NAT traversal
- Use services like Twilio or Agora for production WebRTC
- Implement connection quality monitoring

## Security Hardening

- [ ] Enable rate limiting on API endpoints
- [ ] Implement request validation and sanitization
- [ ] Add security headers (helmet.js)
- [ ] Enable HTTPS only (HSTS)
- [ ] Regular dependency updates
- [ ] Monitor for security vulnerabilities
- [ ] Implement logging and alerting
- [ ] Regular security audits
- [ ] Backup database regularly

## Cost Estimates

### Free Tier (Hobby Projects)

- **Vercel**: Free (100GB bandwidth, unlimited requests)
- **Railway**: $5/month credit (enough for small apps)
- **Render**: Free (750 hours/month)
- **Total**: $0-5/month

### Production (Small Scale)

- **Vercel Pro**: $20/month
- **Railway**: $10-20/month (with database)
- **Total**: $30-40/month

### Production (Medium Scale)

- **Vercel Pro**: $20/month
- **Railway/Render**: $50-100/month
- **TURN Server**: $10-50/month
- **Total**: $80-170/month

## Support

For deployment issues:
- Railway: [docs.railway.app](https://docs.railway.app)
- Render: [render.com/docs](https://render.com/docs)
- Vercel: [vercel.com/docs](https://vercel.com/docs)
- Heroku: [devcenter.heroku.com](https://devcenter.heroku.com)
