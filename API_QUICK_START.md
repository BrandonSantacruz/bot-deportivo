# 🎯 Multi-API Sports Data Integration - Quick Start

## ✨ What's New

Your sports betting app now integrates with **3 free sports data APIs** to provide:
- ✅ Real match data from multiple sources
- ✅ Live betting odds from 30+ bookmakers
- ✅ Team statistics and form analysis
- ✅ Head-to-head history
- ✅ AI-powered predictions with real data
- ✅ Intelligent caching system
- ✅ Automatic data aggregation and normalization

---

## 🚀 5-Minute Setup

### Step 1: Get Your Free API Keys (10 minutes)

#### 1.1 API-Football (RapidAPI)
```
1. Visit: https://rapidapi.com/api-sports/api/api-football
2. Click "Subscribe to Test"
3. Choose "Basic" plan (FREE - 100 requests/day)
4. Copy your "X-RapidAPI-Key"
```

#### 1.2 The Odds API
```
1. Visit: https://the-odds-api.com/
2. Click "Get Free API Key"
3. Enter your email
4. Copy your API key (500 requests/month free)
```

#### 1.3 Football-Data.org
```
1. Visit: https://www.football-data.org/client/register
2. Register for free account
3. Check your email for API token
4. Copy the token
```

### Step 2: Add API Keys to .env (1 minute)

```bash
cd backend
nano .env  # or use any text editor
```

Add these lines:
```env
# Sports Data APIs
API_FOOTBALL_KEY=your_rapidapi_key_here
ODDS_API_KEY=your_odds_api_key_here
FOOTBALL_DATA_KEY=your_football_data_token_here
```

### Step 3: Install Dependencies (1 minute)

```bash
cd backend
npm install
```

### Step 4: Start the Server (30 seconds)

```bash
npm run dev
```

You should see:
```
✅ [SUCCESS] Server running on port 5000
ℹ [INFO] Environment: development
ℹ [INFO] Frontend URL: http://localhost:3000
```

### Step 5: Test It! (2 minutes)

#### Test 1: Check API Status
```bash
# Get a JWT token first (login to your app)
# Then test:

curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:5000/api/sports/status
```

**Expected Response:**
```json
{
  "success": true,
  "apis": {
    "api-football": {
      "requests": { "current": 0, "limit": 100 }
    },
    "odds-api": {
      "remaining": 500, "used": 0
    }
  }
}
```

#### Test 2: Get Today's Matches
```bash
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:5000/api/sports/matches/2026-02-15
```

**Expected Response:**
```json
{
  "success": true,
  "date": "2026-02-15",
  "count": 25,
  "matches": [...]
}
```

---

## 📊 New API Endpoints

### Public Endpoints (Require Auth)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/sports/matches/:date` | GET | All matches for a date |
| `/api/sports/predictions/:date` | GET | AI predictions for matches |
| `/api/sports/status` | GET | API health & usage stats |

### Premium Endpoints (Require Premium Subscription)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/sports/recommendations/:date` | GET | Top value bets |
| `/api/sports/predictions/generate` | POST | Generate new predictions |
| `/api/sports/analysis/:fixtureId` | GET | Deep match analysis |
| `/api/sports/team/:teamId/stats` | GET | Team statistics |

---

## 🎯 How It Works

### Before (Mock Data)
```javascript
// Old prediction.js
generatePredictions: () => {
  return {
    probability: Math.random() * 40 + 50,  // Random!
    analysis: 'Mock analysis'
  }
}
```

### After (Real Data)
```javascript
// New prediction.js
async generatePredictions(matchData) {
  // 1. Fetch from API-Football
  const apiPredictions = await apiFootball.getPredictions(fixtureId);
  
  // 2. Get odds from Odds API
  const odds = await oddsApi.getOdds('soccer_epl');
  
  // 3. Get team stats
  const teamStats = await apiFootball.getTeamStats(teamId);
  
  // 4. Combine data with weighted algorithm
  const prediction = calculatePrediction(apiPredictions, odds, teamStats);
  
  return prediction; // Real, data-driven prediction!
}
```

### Data Flow Diagram
```
User Request → Cache Check → APIs (parallel) → Normalize → Merge → Cache → Response
                    ↓                                                       ↑
                  Cache Hit ──────────────────────────────────────────────┘
```

---

## 💡 Usage Examples

### Example 1: Get Matches with Odds
```javascript
// Frontend
const response = await fetch('/api/sports/matches/2026-02-15', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

const { matches } = await response.json();

matches.forEach(match => {
  console.log(`${match.teams.home.name} vs ${match.teams.away.name}`);
  console.log(`Odds: Home ${match.enrichedData.odds.home}`);
  console.log(`Sources: ${match.sources.join(', ')}`);
});
```

### Example 2: Get Premium Recommendations
```javascript
// Only for premium users
const response = await fetch('/api/sports/recommendations/2026-02-15', {
  headers: {
    'Authorization': `Bearer ${premiumToken}`
  }
});

const { recommendations } = await response.json();

// Top 10 value bets sorted by expected value
recommendations.forEach(rec => {
  console.log(`${rec.match}`);
  console.log(`Recommendation: ${rec.recommendation}`);
  console.log(`Value: ${rec.value}x`);
  console.log(`Confidence: ${rec.confidence}%`);
});
```

---

## 🔧 Troubleshooting

### Issue: "API-Football failed: 401 Unauthorized"
**Solution:** Check your API key in `.env`
```bash
# Make sure it's the X-RapidAPI-Key, not the app ID
API_FOOTBALL_KEY=abc123your-real-key-here
```

### Issue: "Odds API: Rate limit exceeded"
**Solution:** You've used 500 requests this month
```bash
# Check remaining requests
curl http://localhost:5000/api/sports/status

# Wait until next month or upgrade plan
```

### Issue: "No matches returned"
**Solution:** Date might not have matches
```bash
# Try a future date with known matches
curl /api/sports/matches/2026-03-01
```

### Issue: "Cache not working"
**Check:** Server logs should show cache hits
```
ℹ [INFO] Cache hit: api-football:fixtures:2026-02-15
```

---

## 📈 Understanding Cache

### Cache Hit Example
```
1st Request (5:00 PM):  API call → Cache save → Response (500ms)
2nd Request (5:05 PM):  Cache hit → Response (5ms) ⚡
3rd Request (6:05 PM):  Cache expired → API call → Cache save (500ms)
```

### Cache TTL Summary
- Matches: 1 hour
- Odds: 30 minutes
- Team stats: 6 hours
- Standings: 6 hours
- H2H: 24 hours

### Clear Cache
```javascript
// In development, restart server to clear cache
npm run dev

// Or implement endpoint:
GET /api/admin/cache/clear
```

---

## 🎓 Next Steps

### 1. Integrate Frontend (1 hour)
Update `Dashboard.jsx` to use real data:
```javascript
// Before
const predictions = mockPredictions;

// After
const response = await api.get('/sports/predictions/2026-02-15');
const predictions = response.data.predictions;
```

### 2. Add Redis Cache (Production)
```bash
npm install redis

# Update cacheManager.js to use Redis instead of in-memory
```

### 3. Add More Sports (Future)
```javascript
// Currently: Soccer/Football
// Easy to add: Basketball, Tennis, Baseball, etc.

const nbaOdds = await oddsApi.getOdds('basketball_nba');
```

### 4. Implement ML Model (Phase 2)
Replace weighted algorithm with trained model:
```python
# Train model on historical data
# Deploy as API endpoint
# Call from prediction.js
```

---

## 📊 Monitoring

### Check API Usage
```bash
# Daily check
curl http://localhost:5000/api/sports/status

# API-Football: 100 requests/day
# Odds API: 500 requests/month
# Football-Data: 10 requests/minute
```

### View Logs
Server logs show:
- ✅ **Green:** Success messages
- ℹ **Cyan:** Info (cache hits, API calls)
- ⚠ **Yellow:** Warnings (API failures, fallbacks)
- ❌ **Red:** Errors

---

## 🔐 Security Checklist

- ✅ API keys in `.env`, not in code
- ✅ `.env` added to `.gitignore`
- ✅ Premium endpoints require subscription check
- ✅ All endpoints require authentication
- ✅ Rate limiting implemented
- ✅ Error messages don't expose API keys
- ✅ CORS configured for frontend only

---

## 🎉 You're Ready!

Your app now has:
- ✅ Real match data
- ✅ Live betting odds
- ✅ Intelligent caching
- ✅ Multi-source aggregation
- ✅ Data-driven predictions

### Test Everything:
```bash
# 1. Server running?
curl http://localhost:5000/health

# 2. APIs working?
curl http://localhost:5000/api/sports/status

# 3. Get matches
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:5000/api/sports/matches/2026-02-15

# All working? 🎉 You're live!
```

---

**Questions?** Check `API_INTEGRATION_GUIDE.md` for detailed docs!

**Last Updated:** February 14, 2026
