# QUICK START GUIDE

Get PredictPro running in 15 minutes!

## Prerequisites

- Node.js 16+ ([Download](https://nodejs.org))
- A Supabase account (Free tier works)
- A Stripe account (Test mode)
- Git

## 1. Clone & Install (2 min)

```bash
git clone https://github.com/your-username/predictpro.git
cd predictpro
chmod +x setup.sh
./setup.sh
```

## 2. Configure Supabase (3 min)

1. Go to https://supabase.com
2. Create new project
3. Wait for database initialization
4. Go to SQL Editor
5. Open `DATABASE_SCHEMA.sql` and copy contents
6. Paste in SQL Editor and run

Get your credentials:
- URL: Settings → API → URL
- Anon Key: Settings → API → anon key
- Service Key: Settings → API → service_role key

## 3. Configure Environment (2 min)

### Frontend (.env.local)
```bash
cd frontend
cp .env.example .env.local
```

Edit with your Supabase URL and Anon Key:
```
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyxx...
VITE_API_URL=http://localhost:5000
```

### Backend (.env)
```bash
cd ../backend
cp .env.example .env
```

Edit with your keys:
```
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_SERVICE_KEY=eyJh...
STRIPE_SECRET_KEY=sk_test_...
JWT_SECRET=your-random-secret-123
```

## 4. Start Servers (2 min)

### Terminal 1 - Backend
```bash
cd backend
npm run dev
# Backend running at http://localhost:5000
```

### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
# Frontend running at http://localhost:3000
```

## 5. Test the App (1 min)

1. Open http://localhost:3000
2. Click "Sign Up"
3. Create account with any email
4. Check email for verification link (Supabase dev mode)
5. You're in! 🎉

## 6. Add Sample Predictions (5 min)

Login with your admin email (add "admin" to email):
- Email: `admin@example.com`
- Password: anything

Go to `/admin` to:
- Add predictions
- View metrics
- Manage users

## What You Get

✅ Landing page with hero & pricing
✅ User authentication
✅ Dashboard with predictions
✅ Admin panel
✅ Subscription management (test with Stripe test cards)
✅ Blog section
✅ Mobile responsive
✅ Dark mode design

## Test Card Numbers (Stripe)

- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`
- 3D Secure: `4000 0025 0000 3155`

Expiry: Any future date
CVC: Any 3 digits

## Useful URLs

| Page | URL |
|------|-----|
| Homepage | http://localhost:3000 |
| Pricing | http://localhost:3000/pricing |
| Dashboard | http://localhost:3000/dashboard |
| Admin | http://localhost:3000/admin |
| API Docs | http://localhost:5000 |

## Troubleshooting

### "Cannot find module"
```bash
cd frontend && npm install
cd ../backend && npm install
```

### "Supabase connection error"
- Check URL and keys in `.env` files
- Verify project is active in Supabase console
- Check network connectivity

### "Port already in use"
```bash
# Change port in vite.config.js (frontend) or server.js (backend)
```

### CORS error
- Make sure backend is running on :5000
- Check FRONTEND_URL in backend .env

## Next Steps

1. **Customize**:
   - Change brand colors in `frontend/tailwind.config.js`
   - Update app name in `frontend/index.html`
   - Modify predictions in `backend/services/prediction.js`

2. **Add Real Data**:
   - Connect to sports API (e.g., ESPN)
   - Integrate ML model
   - Setup email service

3. **Deploy**:
   - Follow `DEPLOYMENT_GUIDE.md`
   - Deploy frontend to Netlify
   - Deploy backend to Vercel/Railway

4. **Go Live**:
   - Setup custom domain
   - Switch to Stripe live keys
   - Configure production Supabase project
   - Prepare for scale

## Get Help

- 📖 See `README.md` for full docs
- 🚀 See `DEPLOYMENT_GUIDE.md` for deployment
- 🐛 Check GitHub Issues
- 💬 Ask on Discord/Twitter

---

**Congrats! You're ready to build.** 🚀
