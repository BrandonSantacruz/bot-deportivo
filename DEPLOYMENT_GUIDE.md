# PredictPro Deployment Guide

Complete step-by-step guide to deploy the SaaS sports betting prediction app to production.

## 📋 Deployment Architecture

```
Frontend (Netlify)  →  Backend API (Serverless)  →  Supabase (Database)
                              ↓
                         Stripe Webhooks
```

## 🌐 Frontend Deployment (Netlify)

### Step 1: Prepare Frontend for Production

```bash
cd frontend
npm run build
```

This creates an optimized `dist/` folder.

### Step 2: Connect to Netlify

#### Option A: Via Git (Recommended)
1. Push your code to GitHub
2. Go to https://netlify.com
3. Click "New site from Git"
4. Choose GitHub and select your repository
5. Configure build settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`

#### Option B: Manual Deploy
```bash
npm install -g netlify-cli
npm run build
netlify deploy --prod --dir=dist
```

### Step 3: Configure Environment Variables

In Netlify Dashboard:
1. Go to Site settings → Build & deploy → Environment
2. Add these variables:
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
VITE_API_URL=https://your-api.com
```

### Step 4: Set Custom Domain

1. Go to Domain settings
2. Add your custom domain (e.g., predictpro.app)
3. Update DNS records at your domain registrar
4. Enable HTTPS (automatic with Netlify)

### Step 5: Set Redirect Rules

Create `frontend/netlify.toml`:
```toml
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

This ensures React Router works correctly.

## 🔧 Backend Deployment

### Option 1: Vercel (Node.js)

#### Step 1: Prepare for Vercel

Update `backend/package.json`:
```json
{
  "scripts": {
    "build": "echo 'No build step'",
    "start": "node src/server.js"
  }
}
```

#### Step 2: Deploy

```bash
npm install -g vercel
cd backend
vercel
```

#### Step 3: Environment Variables

In Vercel Dashboard → Settings → Environment Variables:
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your_key
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
FRONTEND_URL=https://predictpro.app
JWT_SECRET=your-secure-random-string
```

#### Step 4: Update Stripe Webhook

1. In Stripe Dashboard: Developers → Webhooks
2. Add endpoint: `https://your-api.vercel.app/api/subscriptions/webhook`
3. Select events:
   - customer.subscription.created
   - customer.subscription.updated
   - customer.subscription.deleted
4. Copy signing secret to `STRIPE_WEBHOOK_SECRET`

---

### Option 2: Railway (Recommended)

Railway is simpler for Node.js apps.

#### Step 1: Create Account

Go to https://railway.app and sign up.

#### Step 2: Deploy

```bash
npm install -g @railway/cli
cd backend
railway login
railway init
railway up
```

#### Step 3: Add Environment Variables

In Railway Dashboard:
1. Select your service
2. Variables tab
3. Add all env vars from `.env` template

#### Step 4: Get Deployment URL

Railway provides: `https://your-service.railway.app`

Use this as `FRONTEND_URL` in frontend env vars.

#### Step 5: Configure Stripe Webhook

Stripe → Webhooks → Add endpoint:
`https://your-service.railway.app/api/subscriptions/webhook`

---

### Option 3: DigitalOcean App Platform

#### Step 1: Create App

1. Go to DigitalOcean Console
2. Create → Apps
3. Connect GitHub repository

#### Step 2: Configure

```yaml
name: predictpro-api
services:
- name: api
  github:
    repo: your-username/bot1
    branch: main
  build_command: npm install
  run_command: node src/server.js
  http_port: 5000
  envs:
  - key: SUPABASE_URL
    scope: RUN_AND_BUILD_TIME
    value: ${DB_SUPABASE_URL}
  # ... add other env vars
```

#### Step 3: Add Database

DigitalOcean → Managed Databases → PostgreSQL
Connect to Supabase via connection string.

---

### Option 4: AWS Lambda + API Gateway (Serverless)

#### Step 1: Install Serverless Framework

```bash
npm install -g serverless
serverless plugin install -n serverless-offline
```

#### Step 2: Create serverless.yml

```yaml
service: predictpro-api

provider:
  name: aws
  runtime: nodejs18.x
  region: us-east-1
  environment:
    SUPABASE_URL: ${ssm:/predictpro/supabase-url}
    SUPABASE_SERVICE_KEY: ${ssm:/predictpro/supabase-key}
    STRIPE_SECRET_KEY: ${ssm:/predictpro/stripe-key}

functions:
  api:
    handler: src/server.handler
    events:
      - http:
          path: api/{proxy+}
          method: ANY
```

#### Step 3: Deploy

```bash
serverless deploy --region us-east-1
```

---

## 📦 Supabase Database Deployment

### Step 1: Create Supabase Project

1. Go to https://supabase.com
2. Create new project
3. Wait for database initialization
4. Copy credentials to `.env` files

### Step 2: Run Database Schema

1. Go to SQL Editor
2. Paste contents of `DATABASE_SCHEMA.sql`
3. Run query
4. Verify tables created

### Step 3: Configure Authentication

1. Go to Authentication → Providers
2. Enable Email/Password
3. Go to Settings → Email Templates
4. Customize confirmation email

### Step 4: Set RLS Policies

Already included in `DATABASE_SCHEMA.sql`, but verify:
1. Authentication → Policies
2. Check all policies are active

### Step 5: Create Storage Buckets (Optional)

For user avatars, match photos, etc:
1. Storage → New Bucket
2. Name: "avatars", "match-photos"
3. Make public if needed

---

## 💳 Stripe Production Setup

### Step 1: Switch to Live Keys

1. Stripe Dashboard → Settings → Keys
2. Copy Live Secret Key (starts with `sk_live_`)
3. Update in backend env vars

### Step 2: Create Products & Prices

In Stripe Dashboard → Products:

```
Product: PredictPro Premium
├── Price: $29/month (Monthly)
└── Price: $290/year (Yearly - saved 17%)

Product: PredictPro Pro
├── Price: $99/month (Monthly)
└── Price: $990/year (Yearly)
```

Get Price IDs and add to `.env`:
```
STRIPE_PREMIUM_MONTHLY=price_xxx
STRIPE_PREMIUM_YEARLY=price_xxx
STRIPE_PRO_MONTHLY=price_xxx
STRIPE_PRO_YEARLY=price_xxx
```

### Step 3: Setup Webhooks

1. Stripe → Developers → Webhooks
2. Add endpoint (your backend URL + `/api/subscriptions/webhook`)
3. Select events:
   - customer.subscription.created
   - customer.subscription.updated
   - customer.subscription.deleted
4. Copy Signing Secret to env

### Step 4: Enable Payment Methods

Stripe → Settings → Payment Methods
Enable desired payment options (cards, Apple Pay, Google Pay, etc.)

### Step 5: Configure Emails

Stripe → Settings → Email notifications
- Enable subscription confirmation emails
- Customize email templates

---

## 🔐 Domain & SSL Setup

### Step 1: Buy Domain

Options:
- Namecheap.com
- GoDaddy.com
- Google Domains
- Cloudflare.com (recommended)

### Step 2: Configure DNS

For Netlify (Frontend):
1. Get Netlify's nameservers from Domain settings
2. Update domain registrar DNS to use Netlify's NS

For API Backend (varies by provider):
- Vercel: Add CNAME record
- Railway: Add CNAME record
- AWS: Add NS records

### Step 3: SSL Certificate

- Netlify: Automatic (Let's Encrypt)
- Vercel: Automatic
- Railway: Automatic
- AWS: Use ACM (AWS Certificate Manager)

### Step 4: Update Environment Variables

Frontend `.env`:
```
VITE_API_URL=https://api.predictpro.app
```

Backend `.env`:
```
FRONTEND_URL=https://predictpro.app
```

---

## 📊 Monitoring & Analytics

### Step 1: Setup Error Tracking (Sentry)

```bash
# Install Sentry
npm install @sentry/react @sentry/node
```

Frontend: Add to `src/main.jsx`
```javascript
import * as Sentry from "@sentry/react"

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.MODE,
})
```

Backend: Add to `src/server.js`
```javascript
import * as Sentry from "@sentry/node"

Sentry.init({
  dsn: process.env.SENTRY_DSN,
})

app.use(Sentry.Handlers.errorHandler())
```

### Step 2: Add Google Analytics

Frontend: Update `index.html`
```html
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_ID"></script>
<script>
  window.dataLayer = window.dataLayer || []
  gtag('config', 'GA_ID')
</script>
```

### Step 3: Setup Logging

Use services like:
- LogRocket (frontend)
- Papertrail (backend)
- DataDog (both)

---

## 🔄 CI/CD Pipeline

### GitHub Actions Setup

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Build Frontend
        working-directory: frontend
        run: |
          npm install
          npm run build
      
      - name: Deploy Frontend
        uses: nwtgck/actions-netlify@v1.2
        with:
          publish-dir: './frontend/dist'
          production-deploy: true
        env:
          NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
          NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}
      
      - name: Deploy Backend
        run: |
          cd backend
          npm install
          # Add deployment command for your chosen platform
```

---

## ✅ Pre-Launch Checklist

- [ ] Frontend deployed to Netlify with custom domain
- [ ] Backend deployed and accessible
- [ ] Database schema created and running
- [ ] Stripe integration configured with live keys
- [ ] Email service configured
- [ ] Environment variables set on all platforms
- [ ] SSL certificates installed
- [ ] DNS records configured
- [ ] Error tracking (Sentry) enabled
- [ ] Analytics (Google Analytics) enabled
- [ ] Contact/support email working
- [ ] Privacy policy & ToS pages created
- [ ] GDPR compliance reviewed
- [ ] Rate limiting configured
- [ ] Backup strategy documented
- [ ] Security headers configured
- [ ] Load testing completed
- [ ] User acceptance testing done

---

## 🚨 Post-Launch Monitoring

### Daily Checks
- [ ] No critical errors in logs
- [ ] Database performance normal
- [ ] API response times < 500ms
- [ ] Stripe webhooks processing
- [ ] Email delivery working

### Weekly Checks
- [ ] Check user growth metrics
- [ ] Review payment failures
- [ ] Check competitor activity
- [ ] Monitor support emails

### Monthly Checks
- [ ] Review analytics
- [ ] Update security patches
- [ ] Backup verification
- [ ] Cost analysis

---

## 🔧 Troubleshooting

### CORS Errors
Backend `server.js`:
```javascript
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))
```

### Authentication Failing
Check:
- Supabase URL is correct
- Supabase anon key is correct
- CORS allows frontend origin
- JWT secret matches

### Stripe Webhooks Not Working
```bash
# Test locally with
stripe listen --forward-to localhost:5000/api/subscriptions/webhook
```

### Database Connection Issues
- Verify Supabase URL and key
- Check network/firewall rules
- Ensure tables exist
- Verify RLS policies

---

## 📈 Scaling Strategy

As you grow:

1. **Database**: Upgrade Supabase tier
2. **Backend**: Add caching layer (Redis)
3. **Frontend**: Use CDN for assets
4. **API**: Add rate limiting and throttling
5. **Jobs**: Use background workers for emails

---

## 💰 Cost Estimation (Monthly)

- **Netlify**: $0-20 (free tier available)
- **Backend (Vercel/Railway)**: $5-50
- **Supabase**: $10-100 depending on usage
- **Stripe**: 2.9% + $0.30 per transaction
- **Domain**: $10-15/year
- **Email (if not Supabase)**: $0-50
- **Total**: ~$30-250/month starting out

---

## 📞 Support

For deployment issues:
- Check respective platform docs
- Review error logs carefully
- Test in staging first
- Ask on community forums

---

**Last Updated**: February 2024
