# PredictPro - AI Sports Betting Predictions SaaS

A full-stack web application for AI-powered football betting predictions with subscription management, admin panel, and real-time analytics.

## 📋 Project Structure

```
bot1/
├── frontend/                 # React + Tailwind CSS
│   ├── src/
│   │   ├── pages/           # Route pages (Landing, Dashboard, etc)
│   │   ├── components/      # Reusable components
│   │   ├── services/        # API & Supabase services
│   │   ├── context/         # Auth state management
│   │   ├── hooks/           # Custom React hooks
│   │   └── styles/          # CSS modules
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── backend/                  # Node.js + Express
│   ├── src/
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   ├── middleware/      # Auth, error handling
│   │   └── config.js        # Configuration
│   ├── server.js
│   └── package.json
│
├── DATABASE_SCHEMA.sql      # Supabase SQL schema
└── DEPLOYMENT_GUIDE.md      # Step-by-step deployment
```

## 🎨 Features

### 1. **Landing Page**
- Modern, premium dark-mode design
- Hero section with value proposition
- Features showcase
- Testimonials
- Trust elements (user count, win rate)
- CTA buttons to sign up

### 2. **User Authentication**
- Email/password signup and login
- Email verification
- Supabase Auth integration
- JWT token management
- Password reset

### 3. **Dashboard**
- Daily, tomorrow, and weekend predictions
- Filter by league and country
- Real-time statistics
- Win rate tracking
- Confidence and risk indicators
- Match analysis details

### 4. **Predictions Engine**
- AI-powered match predictions
- Team form analysis
- Historical performance data
- Player injury tracking
- Home vs away advantages
- Probability scoring
- Confidence levels
- Risk assessment

### 5. **Subscription System**
- Free plan (3 predictions/day)
- Premium plan ($29/month) - unlimited
- Pro plan ($99/month) - API access
- Stripe integration
- Monthly and yearly billing
- Webhook handlers for status updates

### 6. **User Profiles**
- Account settings
- Subscription management
- Email preferences
- Password management
- Session management

### 7. **Admin Panel**
- Add/edit/delete predictions
- User management
- Revenue tracking
- System metrics
- CSV upload for matches

### 8. **Blog Section**
- Educational content
- Betting strategies
- SEO optimized
- Newsletter signup

### 9. **Security**
- JWT authentication
- Role-based access control
- Supabase RLS (Row Level Security)
- Password hashing
- Secure token handling

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- npm or yarn
- Supabase account
- Stripe account
- GitHub account (for deployment)

### 1. Frontend Setup

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Frontend will be available at `http://localhost:3000`

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Backend will be available at `http://localhost:5000`

### 3. Database Setup

1. Create a Supabase project at https://supabase.com
2. In the SQL editor, run the schema from `DATABASE_SCHEMA.sql`
3. Update your `.env` files with Supabase credentials

### 4. Stripe Setup

1. Create a Stripe account
2. Get your API keys from Dashboard
3. Create subscription prices:
   - Premium Monthly (e.g., $29)
   - Premium Yearly (e.g., $290)
   - Pro Monthly (e.g., $99)
   - Pro Yearly (e.g., $990)
4. Set up webhook endpoint (for local: use ngrok)
5. Update `.env` files with Stripe keys

## 📦 Environment Variables

### Frontend (.env.local)
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_key
VITE_API_URL=http://localhost:5000
```

### Backend (.env)
```
PORT=5000
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your_key
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
JWT_SECRET=your-secret
FRONTEND_URL=http://localhost:3000
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
```

## 🌐 API Routes

### Predictions
- `GET /api/predictions/today` - Today's predictions
- `GET /api/predictions/tomorrow` - Tomorrow's predictions
- `GET /api/predictions/weekend` - Weekend predictions
- `GET /api/predictions/league/:league` - By league
- `POST /api/predictions` (admin only) - Add prediction

### Subscriptions
- `GET /api/subscriptions/plans` - Get all plans
- `GET /api/subscriptions/me` - User subscription
- `POST /api/subscriptions/checkout` - Create checkout session
- `POST /api/subscriptions/cancel` - Cancel subscription
- `POST /api/subscriptions/webhook` - Stripe webhook

### Users
- `GET /api/users/profile` - Get profile
- `PUT /api/users/profile` - Update profile
- `POST /api/users/password` - Change password

### Admin
- `GET /api/admin/users` - All users
- `GET /api/admin/revenue` - Revenue metrics
- `GET /api/admin/metrics` - System metrics
- `POST /api/admin/predictions` - Add prediction
- `PUT /api/admin/predictions/:id` - Update
- `DELETE /api/admin/predictions/:id` - Delete

### Blog
- `GET /api/blog` - All posts
- `GET /api/blog/:slug` - Single post

## 🔐 Authentication

The app uses Supabase Auth with JWT tokens. Protected routes require:

```
Authorization: Bearer <token>
```

Admin routes require email ending with "admin".

## 💳 Stripe Integration

### Setup Flow
1. User selects plan on pricing page
2. Redirected to Stripe Checkout
3. After payment, webhook updates subscription status
4. User granted access to premium features

### Webhook Events
- `customer.subscription.created` - New subscription
- `customer.subscription.updated` - Plan change
- `customer.subscription.deleted` - Cancellation

## 📊 Database Tables

- **users** - User accounts and profiles
- **subscriptions** - Subscription plans and status
- **predictions** - Sports predictions
- **blog_posts** - Blog content
- **user_predictions** - User prediction tracking

## 🎯 AI Prediction Model

Currently using mock data. To integrate real ML model:

1. Replace `predictionService.generatePredictions()` with API call to your ML backend
2. Factors considered:
   - Team form (last 5 matches)
   - Goals scored/conceded
   - Head-to-head history
   - Player injuries
   - Home vs away records
   - Weather conditions

## 📱 Mobile Responsive

- ✅ Mobile-first design
- ✅ Responsive breakpoints (sm, md, lg)
- ✅ Touch-friendly buttons
- ✅ Mobile navigation menu

## ⚡ Performance

- Vite for fast build times
- Code splitting per route
- Tailwind CSS purging
- API response caching
- Optimized images
- Lazy loading

## 🛠️ Development

### Frontend Commands
```bash
npm run dev      # Start dev server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Lint code
npm run format   # Format with Prettier
```

### Backend Commands
```bash
npm run dev      # Start dev server with nodemon
npm run start    # Start production
npm run lint     # Lint code
```

## 📝 Customization

### Add New League
1. Update prediction seed data
2. Add to league filter dropdown
3. Create league-specific analytics

### Custom Predictions
1. Modify `predictionService` in backend
2. Add to admin panel form
3. Update frontend card display

### Email Templates
Edit `emailService` in backend to customize:
- Daily predictions
- Subscription confirmations
- Verification emails

## 🚀 Deployment

See `DEPLOYMENT_GUIDE.md` for complete deployment instructions for:
- Netlify (Frontend)
- Vercel (Backend alternative)
- AWS (Backend alternative)
- DigitalOcean (Backend alternative)

## 📄 License

MIT License

## 🤝 Support

For issues or questions, contact: support@predictpro.app

---

**Version**: 1.0.0
**Last Updated**: February 2024
