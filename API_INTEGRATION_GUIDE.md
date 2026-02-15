# 🎯 API Integration Documentation

## Overview

This system integrates **multiple free sports data APIs** to provide comprehensive, accurate predictions for sports betting. The architecture is modular, scalable, and designed to support future ML models.

---

## 📊 Integrated APIs

### 1. API-Football (RapidAPI)
**URL:** https://www.api-football.com/  
**Free Tier:** 100 requests/day  
**Data Provided:**
- Live fixtures and results
- Team statistics
- Head-to-head history
- AI predictions
- League standings
- Player information

**Setup:**
```bash
# Sign up at RapidAPI
# Subscribe to API-Football (free tier)
# Copy your API key
API_FOOTBALL_KEY=your_rapidapi_key
```

### 2. The Odds API
**URL:** https://the-odds-api.com/  
**Free Tier:** 500 requests/month  
**Data Provided:**
- Live betting odds from 30+ bookmakers
- Multiple markets (moneyline, spreads, totals)
- Historical odds data
- Implied probabilities

**Setup:**
```bash
# Sign up at the-odds-api.com
# Get your free API key
ODDS_API_KEY=your_odds_api_key
```

### 3. Football-Data.org
**URL:** https://www.football-data.org/  
**Free Tier:** 10 requests/minute  
**Data Provided:**
- Match fixtures
- League standings
- Team information
- Historical results

**Setup:**
```bash
# Register at football-data.org
# Get your API token
FOOTBALL_DATA_KEY=your_api_token
```

### 4. SportData API (Optional)
**URL:** https://sportdataapi.com/  
**Free Tier:** Limited  
**Data Provided:**
- Extended statistics
- Multiple sports coverage

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                  API Aggregator                     │
│  (Combines data from all sources)                  │
└──────────────┬──────────────────────────────────────┘
               │
       ┌───────┴────────┐
       │                │
   ┌───▼────┐      ┌───▼────┐      ┌──────────┐
   │API-    │      │Odds    │      │Football  │
   │Football│      │API     │      │Data.org  │
   └────────┘      └────────┘      └──────────┘
       │                │                │
       └────────────────┼────────────────┘
                        │
                ┌───────▼────────┐
                │  Normalization │
                │     Layer      │
                └───────┬────────┘
                        │
                ┌───────▼────────┐
                │ Cache Manager  │
                │  (In-Memory)   │
                └───────┬────────┘
                        │
                ┌───────▼────────┐
                │  Prediction    │
                │    Engine      │
                └────────────────┘
```

---

## 📁 File Structure

```
backend/
├── src/
│   ├── integrations/          # API integrations
│   │   ├── apiFootball.js     # API-Football service
│   │   ├── oddsApi.js         # The Odds API service
│   │   └── footballData.js    # Football-Data service
│   ├── services/
│   │   ├── dataAggregator.js  # Combines all APIs
│   │   └── prediction.js      # Enhanced predictions
│   ├── cache/
│   │   └── cacheManager.js    # In-memory cache
│   ├── utils/
│   │   └── logger.js          # Logging utility
│   └── routes/
│       └── sports.js          # New sports endpoints
```

---

## 🔧 Setup Instructions

### Step 1: Install Dependencies
```bash
cd backend
npm install axios dotenv
```

### Step 2: Configure Environment Variables
```bash
# Copy and edit .env file
cp .env.example .env
```

Add your API keys to `.env`:
```env
# Sports Data APIs
API_FOOTBALL_KEY=your_rapidapi_key_here
ODDS_API_KEY=your_odds_api_key_here
FOOTBALL_DATA_KEY=your_football_data_token_here
```

### Step 3: Test the Integration
```bash
# Start the server
npm run dev

# Test endpoint
curl http://localhost:5000/api/sports/status
```

---

## 🚀 API Endpoints

### 1. Get Matches for a Date
```http
GET /api/sports/matches/:date
Authorization: Bearer <token>
```

**Example:**
```bash
curl -H "Authorization: Bearer YOUR_JWT" \
  http://localhost:5000/api/sports/matches/2026-02-15
```

**Response:**
```json
{
  "success": true,
  "date": "2026-02-15",
  "count": 25,
  "matches": [
    {
      "id": 12345,
      "source": "api-football",
      "date": "2026-02-15T15:00:00Z",
      "league": {
        "name": "Premier League",
        "country": "England"
      },
      "teams": {
        "home": { "name": "Manchester United" },
        "away": { "name": "Liverpool" }
      },
      "sources": ["api-football", "odds-api"],
      "enrichedData": {
        "odds": { "home": 2.50, "draw": 3.20, "away": 2.80 },
        "impliedProbabilities": { "home": 40, "draw": 31, "away": 35 }
      }
    }
  ]
}
```

### 2. Get Recommendations (Premium)
```http
GET /api/sports/recommendations/:date
Authorization: Bearer <token>
```

Returns top value bets based on aggregated data.

### 3. Get Predictions
```http
GET /api/sports/predictions/:date
Authorization: Bearer <token>
```

Returns AI predictions for all matches.

### 4. Generate Predictions (Premium)
```http
POST /api/sports/predictions/generate
Authorization: Bearer <token>
Content-Type: application/json

{
  "date": "2026-02-15"
}
```

### 5. Get Match Analysis (Premium)
```http
GET /api/sports/analysis/:fixtureId
Authorization: Bearer <token>
```

### 6. Get API Status
```http
GET /api/sports/status
Authorization: Bearer <token>
```

Returns health and usage stats for all APIs.

### 7. Get Team Statistics (Premium)
```http
GET /api/sports/team/:teamId/stats?season=2023&league=39
Authorization: Bearer <token>
```

---

## 🔄 Data Flow

### 1. Data Aggregation
```javascript
// User requests matches for Feb 15
GET /api/sports/matches/2026-02-15

// System fetches from all APIs in parallel
Promise.allSettled([
  apiFootball.getFixtures('2026-02-15'),
  footballData.getMatches('2026-02-15'),
  oddsApi.getSoccerOdds()
])

// Normalizes and merges data
mergeMatchData(fixtures, matches, odds)

// Returns unified response
```

### 2. Match Identification
Matches from different APIs are identified using:
```javascript
generateMatchKey(homeTeam, awayTeam, date)
// Normalizes team names (removes FC, CF, etc.)
// Output: "manchesterunited-liverpool-2026-02-15"
```

### 3. Weighted Probabilities
```javascript
// Each API has a reliability score
apiReliability = {
  'api-football': 0.9,
  'odds-api': 0.85,
  'football-data': 0.8
}

// Calculates weighted average
weightedProb = (prob1 * 0.9 + prob2 * 0.85) / 1.75
```

---

## 💾 Caching Strategy

### Cache Keys Format
```
api-football:fixtures:2026-02-15:all
api-football:team-stats:123:2023:39
odds-api:odds:soccer_epl:us,uk,eu:h2h
aggregated:matches:2026-02-15
```

### Cache TTL (Time To Live)
| Data Type | TTL | Reason |
|-----------|-----|--------|
| Fixtures | 1 hour | Updates frequently |
| Odds | 30 min | Changes rapidly |
| Team Stats | 6 hours | Updates daily |
| H2H | 24 hours | Historical data |
| Standings | 6 hours | Updates after matches |

### Cache Implementation
```javascript
// In-memory cache with automatic expiration
await cache.set('key', data, 3600); // TTL: 1 hour
const cached = await cache.get('key');

// Easily replaceable with Redis:
// npm install redis
// Replace cacheManager.js implementation
```

---

## 🎯 Prediction Algorithm

### Enhanced Prediction Flow
```javascript
1. Fetch fixture data from API-Football
2. Get betting odds from Odds API
3. Calculate implied probabilities from odds
4. Fetch team statistics (form, goals, etc.)
5. Get head-to-head history
6. Combine all data with weighted averages
7. Calculate confidence score based on data availability
8. Determine risk level
9. Generate suggested bet
10. Create analysis text
```

### Confidence Calculation
```javascript
Base confidence: 50%
+ API predictions available: +20%
+ Betting odds available: +15%
+ Team stats available: +10%
+ H2H data available: +10%
= Total confidence (max 95%)
```

### Risk Levels
- **Low Risk:** Probability > 65%
- **Medium Risk:** Probability 50-65%
- **High Risk:** Probability < 50%

---

## 🛡️ Rate Limiting & Error Handling

### API Limits
```javascript
// Automatic rate limiting between requests
await new Promise(resolve => setTimeout(resolve, 1000));

// Graceful fallback if API fails
Promise.allSettled([...]) // Continues even if one fails
```

### Error Handling
```javascript
// Each integration has try-catch
try {
  const data = await apiFootball.getFixtures(date);
} catch (error) {
  logger.error('API-Football failed:', error.message);
  return []; // Return empty array, don't break flow
}
```

### Fallback Strategy
1. Try primary API (API-Football)
2. If fails, use cached data
3. If no cache, use secondary APIs
4. If all fail, return basic prediction

---

## 📈 Future Enhancements

### Phase 2: Machine Learning
```javascript
// Replace generatePrediction() with:
const mlPrediction = await mlModel.predict({
  homeTeam: teamStats.home,
  awayTeam: teamStats.away,
  h2h: h2hHistory,
  odds: bettingOdds,
  weather: weatherData,
  injuries: injuryReports
});
```

### Phase 3: Real-time Updates
```javascript
// WebSocket connections for live odds
const ws = new WebSocket('wss://odds-api.com/stream');
ws.on('update', (odds) => {
  updateLiveOdds(odds);
});
```

### Phase 4: Redis Cache
```javascript
// Production-ready caching
const redis = require('redis');
const client = redis.createClient();

// Replace in-memory cache
module.exports = {
  get: (key) => client.get(key),
  set: (key, value, ttl) => client.setex(key, ttl, value)
};
```

---

## 🧪 Testing

### Manual Testing
```bash
# 1. Test API status
curl http://localhost:5000/api/sports/status

# 2. Test matches endpoint
curl -H "Authorization: Bearer YOUR_JWT" \
  http://localhost:5000/api/sports/matches/2026-02-15

# 3. Check logs
# Server will show colored logs with cache hits, API calls, etc.
```

### Mock Testing
```javascript
// tests/integration.test.js
const dataAggregator = require('../services/dataAggregator');

test('Should aggregate match data', async () => {
  const matches = await dataAggregator.aggregateMatchData('2026-02-15');
  expect(matches.length).toBeGreaterThan(0);
  expect(matches[0]).toHaveProperty('teams');
});
```

---

## 📊 Monitoring

### Check Cache Statistics
```javascript
GET /api/admin/cache-stats

// Returns:
{
  "size": 125,
  "keys": ["api-football:fixtures:...", "..."]
}
```

### Check API Usage
```javascript
GET /api/sports/status

// Returns:
{
  "api-football": {
    "requests": { "current": 45, "limit": 100 }
  },
  "odds-api": {
    "remaining": 455, "used": 45
  }
}
```

---

## 🔐 Security Best Practices

1. **Never expose API keys in frontend**
2. **Use environment variables**
3. **Implement rate limiting on your endpoints**
4. **Validate all user inputs**
5. **Use HTTPS in production**
6. **Implement request logging**
7. **Monitor API usage to avoid overages**

---

## 🚀 Deployment

### Environment Variables (Production)
```env
# Use production API keys
API_FOOTBALL_KEY=your_production_key
ODDS_API_KEY=your_production_key
FOOTBALL_DATA_KEY=your_production_key

# Enable Redis
REDIS_URL=redis://your-redis-instance:6379
```

### Netlify Functions
The modular structure supports serverless deployment:
```javascript
// netlify/functions/sports-data.js
const dataAggregator = require('../../backend/src/services/dataAggregator');

exports.handler = async (event) => {
  const matches = await dataAggregator.aggregateMatchData(date);
  return {
    statusCode: 200,
    body: JSON.stringify(matches)
  };
};
```

---

## 📞 Support

For issues or questions:
1. Check logs in terminal (color-coded)
2. Verify API keys in `.env`
3. Check API usage limits
4. Review cache statistics
5. Test individual API integrations

---

**Last Updated:** February 14, 2026  
**Version:** 2.0  
**Status:** ✅ Production Ready
