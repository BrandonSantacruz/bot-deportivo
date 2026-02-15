# Architecture Overview

## System Design

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                      │
│  React + Zustand + Tailwind CSS + React Router               │
└────────────────┬────────────────────────────────────────────┘
                 │ HTTPS
                 ▼
┌─────────────────────────────────────────────────────────────┐
│                    CDN / Frontend Hosting                    │
│                        (Netlify)                             │
│  - Static Site Generation                                    │
│  - Global Edge Caching                                       │
│  - Auto SSL/TLS                                              │
└────────────────┬────────────────────────────────────────────┘
                 │ REST API Calls
                 ▼
┌─────────────────────────────────────────────────────────────┐
│                    API Backend Layer                         │
│              Node.js + Express (Serverless)                  │
│                                                               │
│  ┌──────────────────┐  ┌──────────────────┐                 │
│  │  Auth Middleware │  │ Admin Middleware │                 │
│  └──────────────────┘  └──────────────────┘                 │
│                                                               │
│  Routes:                                                      │
│  ├── /api/predictions   (Get daily picks)                    │
│  ├── /api/subscriptions (Stripe checkout & webhooks)         │
│  ├── /api/users         (Profile management)                 │
│  ├── /api/admin         (Admin operations)                   │
│  └── /api/blog          (Content delivery)                   │
│                                                               │
│  Services:                                                    │
│  ├── Prediction Engine (AI/ML interface)                     │
│  ├── Stripe Integration (Subscriptions)                      │
│  ├── Email Service (Notifications)                           │
│  └── Auth Service (JWT + Supabase)                           │
└────────────────┬────────────────────────────────────────────┘
                 │
        ┌────────┴────────┬──────────────┬────────────┐
        │                 │              │            │
        ▼                 ▼              ▼            ▼
   ┌────────┐      ┌──────────┐   ┌──────────┐  ┌────────┐
   │Supabase│      │  Stripe  │   │  Email   │  │  S3    │
   │Database│      │  Payments│   │  Service │  │ Storage│
   │(PgSQL) │      │          │   │          │  │        │
   └────────┘      └──────────┘   └──────────┘  └────────┘
```

## Data Flow

### 1. User Authentication
```
Browser
  ↓
Frontend: User enters email/password
  ↓
Supabase Auth: Creates user account
  ↓
Frontend stores JWT token in localStorage
  ↓
Authenticated requests include: Authorization: Bearer <token>
```

### 2. Getting Predictions
```
Frontend Dashboard Component
  ↓
API Call: GET /api/predictions/today
  ↓
Backend Route Handler
  ↓
Auth Middleware: Validates JWT token
  ↓
Prediction Service: Queries Supabase
  ↓
Supabase Database
  ↓
Returns prediction array to Frontend
  ↓
Display in React component with Tailwind styling
```

### 3. Subscription Flow
```
Frontend: User clicks "Subscribe"
  ↓
API: POST /api/subscriptions/checkout
  ↓
Backend: Creates Stripe Checkout Session
  ↓
Redirects to Stripe Checkout
  ↓
User enters payment info
  ↓
Stripe processes payment
  ↓
Sends webhook: customer.subscription.created
  ↓
Backend: Updates subscription in database
  ↓
Frontend: User now has premium access
```

## Component Architecture

### Frontend Components

```
App (Root)
├── Router
├── Navbar (Navigation)
├── Routes
│   ├── Landing
│   │   ├── HeroSection
│   │   ├── FeaturesSection
│   │   ├── TestimonialsSection
│   │   └── CTASection
│   ├── Dashboard
│   │   ├── StatCards
│   │   ├── TabNavigation (Today/Tomorrow/Weekend)
│   │   ├── Filters (League/Country)
│   │   └── PredictionGrid
│   │       └── PredictionCard[] (Reusable)
│   ├── Pricing
│   │   ├── BillingToggle
│   │   └── PricingCard[] (Reusable)
│   ├── Login/Signup
│   ├── Profile
│   │   ├── ProfileTab
│   │   ├── SubscriptionTab
│   │   ├── PreferencesTab
│   │   └── SecurityTab
│   ├── AdminPanel
│   │   ├── PredictionsTab
│   │   ├── UsersTab
│   │   ├── RevenueTab
│   │   └── MatchesTab
│   └── Blog
└── Footer
```

### State Management (Zustand)

```
useAuthStore
├── user (current authenticated user)
├── subscription (subscription details)
├── loading (request state)
├── error (error messages)
└── Actions: setUser, logout, etc.
```

## API Endpoints

### Public Routes
```
GET  /health                          Health check
POST /api/subscriptions/plans         Get pricing plans
GET  /api/blog                        Get blog posts
```

### Authenticated Routes (Require JWT)
```
GET  /api/predictions/today           Today's predictions
GET  /api/predictions/tomorrow        Tomorrow's predictions
GET  /api/predictions/weekend         Weekend predictions
GET  /api/predictions/league/:league  Filter by league
GET  /api/users/profile               Get profile
PUT  /api/users/profile               Update profile
GET  /api/subscriptions/me            Get user subscription
POST /api/subscriptions/checkout      Create checkout session
POST /api/subscriptions/cancel        Cancel subscription
```

### Admin Routes (Require admin email)
```
GET    /api/admin/users               All users
GET    /api/admin/revenue             Revenue metrics
GET    /api/admin/metrics             System metrics
POST   /api/admin/predictions         Add prediction
PUT    /api/admin/predictions/:id     Update prediction
DELETE /api/admin/predictions/:id     Delete prediction
```

### Webhook Routes
```
POST /api/subscriptions/webhook       Stripe webhook handler
```

## Database Schema

```
users (1)
├── id (UUID)
├── email
├── full_name
├── stripe_customer_id
└── created_at

subscriptions (many-to-one with users)
├── id
├── user_id (FK)
├── plan (free/premium/pro)
├── status (active/cancelled)
└── updated_at

predictions (many-to-many with users via user_predictions)
├── id
├── home_team
├── away_team
├── league
├── country
├── date
├── probability
├── confidence
├── risk
└── analysis

blog_posts
├── id
├── slug
├── title
├── content
├── author
└── category

user_predictions (junction table)
├── user_id (FK)
├── prediction_id (FK)
└── result (win/loss/draw)
```

## Security Layers

### 1. Authentication
- Supabase Auth handles user credentials
- JWT tokens for session management
- Tokens stored in localStorage (frontend)
- Tokens validated on every API request

### 2. Authorization
- Role-based access control (RBAC)
- Admin: email contains "admin"
- Premium: subscription.plan !== "free"
- User: owns their own data

### 3. Database Security
- Row Level Security (RLS) policies
- Users can only read own data
- Predictions readable by all authenticated users
- Only admins can modify predictions

### 4. API Security
- CORS enabled for frontend domain only
- Request validation with middleware
- SQL injection prevention (ORM/Parameterized queries)
- Rate limiting (can be added)
- Input sanitization

### 5. Payment Security
- Stripe handles all payment data
- Backend never sees credit card numbers
- Webhook signature verification
- Idempotency keys for requests

## Scalability Considerations

### Horizontal Scaling
- Serverless backend auto-scales
- Supabase handles database scaling
- Frontend served via CDN globally

### Caching Strategy
- Frontend: Browser cache + React state
- Backend: API response caching
- Database: Query result caching
- Consider Redis for session caching

### Performance Optimization
- Code splitting per route
- Image optimization
- Database query optimization with indexes
- API request batching

### Monitoring
- Error tracking (Sentry)
- Performance monitoring (APM)
- Logs aggregation
- Uptime monitoring

## Deployment Pipeline

```
Git Push to main
  ↓
GitHub Actions
  ├── Lint & Test
  ├── Build Frontend → Netlify
  └── Deploy Backend → Vercel/Railway
  ↓
Automated Deployment
  ├── Frontend on Netlify edge
  └── Backend in serverless environment
  ↓
Production Live ✓
```

---

For implementation details, see respective service files in the codebase.
