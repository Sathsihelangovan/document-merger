# Document Merger - Deployment Guide

## 🚀 Complete Deployment Instructions

### Part 1: Deploy Frontend to Vercel (5 minutes)

#### Step 1: Prepare Frontend
```bash
# In your frontend directory
cd document-merger-frontend

# Install dependencies
npm install

# Build the project
npm run build

# Verify build is successful
ls -la dist/
```

#### Step 2: Create Vercel Account & Deploy
```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy
vercel --prod

# Follow the prompts:
# 1. Link to existing project or create new
# 2. Set project settings
# 3. Deploy
```

#### Step 3: Set Environment Variables in Vercel Dashboard
1. Go to https://vercel.com/dashboard
2. Select your project → Settings → Environment Variables
3. Add:
   ```
   VITE_API_URL=https://your-backend-url.railway.app/api
   ```
4. Redeploy to apply changes

#### Alternative: Deploy to Netlify
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Build
npm run build

# Deploy
netlify deploy --prod --dir=dist
```

---

### Part 2: Deploy Backend to Railway (Free, Recommended)

#### Step 1: Prepare Backend for Deployment
```bash
cd document-merger-backend

# Build TypeScript
npm run build

# Create .railwayignore (optional)
node_modules/
src/
*.ts
```

#### Step 2: Create Railway Account & Deploy
1. Go to https://railway.app
2. Sign up with GitHub (easiest)
3. Click "New Project"
4. Select "Deploy from GitHub repo"
5. Connect your GitHub repository
6. Click "Deploy"

#### Step 3: Configure Environment Variables
1. In Railway dashboard, select your project
2. Go to Variables tab
3. Add these variables:
   ```
   PORT=5000
   NODE_ENV=production
   CORS_ORIGIN=https://your-frontend-url.vercel.app
   UPLOAD_DIR=/tmp/uploads
   TEMPLATES_DIR=/tmp/templates
   ```

#### Step 4: Configure Build & Deploy Settings
1. Go to Settings tab
2. Build Command: `npm install && npm run build`
3. Start Command: `npm start`
4. Deploy

#### Step 5: Get Your Backend URL
1. In Railway, go to "Deployments"
2. Find your domain URL (e.g., `your-project.railway.app`)
3. Copy the URL → Share with frontend

#### Step 6: Update Frontend with Backend URL
1. Go back to Vercel dashboard
2. Update `VITE_API_URL` environment variable
3. Trigger redeploy

---

### Part 3: Alternative Deployment Options

#### Option A: Render.com (Similar to Railway)
```bash
# 1. Create account at render.com
# 2. Create new Web Service
# 3. Connect GitHub repo
# 4. Build command: npm run build
# 5. Start command: npm start
# 6. Add environment variables
# 7. Deploy
```

#### Option B: Self-Hosted on VPS (DigitalOcean, AWS, Linode)
```bash
# SSH into your VPS
ssh root@your-vps-ip

# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 (process manager)
sudo npm install -g pm2

# Clone your repository
git clone https://github.com/your-repo/document-merger.git
cd document-merger/backend

# Install and build
npm install
npm run build

# Start with PM2
pm2 start "npm start" --name "doc-merger"
pm2 startup
pm2 save

# Setup Nginx reverse proxy
sudo apt-get install -y nginx
# Create /etc/nginx/sites-available/default with reverse proxy config
# Point to http://localhost:5000
```

#### Option C: Docker + Docker Hub
```bash
# Build Docker image
docker build -t your-username/doc-merger-backend .

# Push to Docker Hub
docker login
docker push your-username/doc-merger-backend

# Deploy to any Docker-supporting platform:
# - AWS ECS
# - Google Cloud Run
# - DigitalOcean App Platform
# - Heroku (with docker)
```

---

### Part 4: Verify Deployment

#### Test Backend Health
```bash
curl https://your-backend-url.railway.app/api/health

# Should return:
# {"status":"ok","timestamp":"2024-01-15T10:30:00Z"}
```

#### Test Frontend
1. Open https://your-frontend-url.vercel.app
2. Try uploading a template
3. Try creating a merge

#### Check Logs

**Railway:**
```bash
railway logs
```

**Vercel:**
```bash
vercel logs
```

---

### Part 5: Production Checklist

- [ ] Environment variables are set correctly
- [ ] CORS_ORIGIN matches frontend URL
- [ ] Backend health endpoint responds
- [ ] Can upload templates
- [ ] Can merge documents
- [ ] Download functionality works
- [ ] No sensitive data in error messages
- [ ] Files are cleaned up after 24 hours
- [ ] Rate limiting is enabled (optional)
- [ ] HTTPS is enforced (automatic on most platforms)

---

### Part 6: Monitoring & Maintenance

#### Setup Error Monitoring (Free)
```bash
# Install Sentry for error tracking
npm install @sentry/node

# In your backend:
import * as Sentry from "@sentry/node";
Sentry.init({ dsn: "YOUR_SENTRY_DSN" });
```

#### Setup Uptime Monitoring
- Use https://uptimerobot.com (free)
- Monitor: https://your-backend-url/api/health

#### Log Aggregation
- Railway: Built-in logging
- Vercel: Built-in logging
- Custom: Use LogRocket, Papertrail, or ELK stack

---

## 🔧 Common Issues & Fixes

### Issue 1: CORS Errors
**Error**: `Access to XMLHttpRequest blocked by CORS`

**Fix**:
```javascript
// Make sure backend CORS_ORIGIN matches your frontend URL
// In Railway environment variables:
CORS_ORIGIN=https://your-project.vercel.app
```

### Issue 2: Files Not Persisting
**Problem**: Uploaded files disappear after a while

**Solution**: Use cloud storage
```bash
# Option 1: AWS S3
npm install aws-sdk

# Option 2: Supabase Storage
npm install @supabase/supabase-js

# Option 3: Cloudinary
npm install cloudinary
```

### Issue 3: Large PDFs Timeout
**Problem**: Merging large PDFs causes timeout

**Solution**:
```javascript
// Increase timeout in Railway
// Settings → Environment Variables → ADD
TIMEOUT=600000 // 10 minutes

// Or compress PDFs before merging
// Use ghostscript or imagemagick
```

### Issue 4: Memory Issues
**Problem**: Process crashes with "Out of memory"

**Solution**: Stream processing instead of loading entire PDF
```javascript
// Use streaming approach for large files
// Or upgrade to a larger plan (paid)
```

---

## 📊 Cost Breakdown (Monthly)

### Free Tier Option
- **Vercel**: Free (up to 100GB bandwidth)
- **Railway**: Free ($5 monthly credit)
- **Total**: ~$0/month

### Recommended (Small Scale)
- **Vercel Pro**: $20/month
- **Railway**: Pay as you go (~$5/month)
- **Database** (if added): +$10-20/month
- **Total**: ~$35/month

### Production (Medium Scale)
- **AWS Lambda + S3**: ~$50-100/month
- **DigitalOcean App Platform**: $12/month
- **Database**: PostgreSQL on Supabase: Free-$25/month
- **Total**: ~$50-150/month

---

## 🔐 Security for Production

### 1. Enable HTTPS (Automatic on all platforms)
✅ Vercel: Automatic
✅ Railway: Automatic
✅ Render: Automatic

### 2. Add Rate Limiting
```javascript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});

app.use('/api/', limiter);
```

### 3. Add Input Validation
```javascript
import { body, validationResult } from 'express-validator';

app.post('/api/merge', [
  body('templateId').isUUID(),
  body('formData').isObject(),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  // Continue...
});
```

### 4. Add Security Headers
```javascript
import helmet from 'helmet';
app.use(helmet());
```

### 5. Scan Uploaded Files (Optional)
```bash
npm install clamdjs

// Scan files for viruses
const ClamScan = require('clamdjs');
const clamscan = new ClamScan().init();
await clamscan.scanFile(filepath);
```

---

## 📈 Scaling Strategy

### When to Upgrade
1. **Traffic > 1000 requests/day** → Upgrade to Vercel Pro
2. **File uploads > 1GB/day** → Add S3 storage
3. **Database needed** → Add Supabase PostgreSQL
4. **Multiple regions** → Use Vercel Edge Network

### Optimization Tips
1. Compress PDFs before storing
2. Cache template metadata
3. Use CDN for static assets
4. Implement queueing for large merges
5. Add database for merge history

---

## 🎯 Next Steps

1. **Deploy frontend** to Vercel
2. **Deploy backend** to Railway
3. **Test full workflow**
4. **Set up monitoring**
5. **Configure backups** (if using database)
6. **Document for team**
7. **Plan scaling strategy**

---

## 📚 Resources

- **Railway Docs**: https://docs.railway.app
- **Vercel Docs**: https://vercel.com/docs
- **Express.js**: https://expressjs.com
- **PDF-lib**: https://pdf-lib.js.org
- **Troubleshooting**: https://github.com/your-repo/issues

