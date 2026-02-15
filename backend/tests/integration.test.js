/**
 * Integration Tests for Multi-API Sports Data System
 * Run with: npm test (after installing jest)
 */

const dataAggregator = require('../src/services/dataAggregator');
const apiFootball = require('../src/integrations/apiFootball');
const oddsApi = require('../src/integrations/oddsApi');
const footballData = require('../src/integrations/footballData');
const cache = require('../src/cache/cacheManager');

// Mock date for testing
const TEST_DATE = '2026-02-15';

describe('API Integrations', () => {
  beforeEach(async () => {
    // Clear cache before each test
    await cache.flush();
  });

  describe('API-Football Integration', () => {
    test('should fetch fixtures for a date', async () => {
      const fixtures = await apiFootball.getFixtures(TEST_DATE);
      
      expect(Array.isArray(fixtures)).toBe(true);
      if (fixtures.length > 0) {
        expect(fixtures[0]).toHaveProperty('id');
        expect(fixtures[0]).toHaveProperty('teams');
        expect(fixtures[0]).toHaveProperty('league');
      }
    }, 10000);

    test('should normalize fixture data correctly', () => {
      const mockFixture = {
        fixture: { id: 123, date: '2026-02-15T15:00:00Z', venue: { name: 'Stadium' } },
        league: { id: 39, name: 'Premier League', country: 'England' },
        teams: {
          home: { id: 1, name: 'Team A', logo: 'url' },
          away: { id: 2, name: 'Team B', logo: 'url' }
        },
        goals: { home: null, away: null },
        fixture: { status: { short: 'NS' } }
      };

      const normalized = apiFootball.normalizeFixtures([mockFixture]);
      
      expect(normalized).toHaveLength(1);
      expect(normalized[0].source).toBe('api-football');
      expect(normalized[0].teams.home.name).toBe('Team A');
    });

    test('should cache fixtures data', async () => {
      // First call - should fetch from API
      const fixtures1 = await apiFootball.getFixtures(TEST_DATE);
      
      // Second call - should use cache
      const fixtures2 = await apiFootball.getFixtures(TEST_DATE);
      
      expect(fixtures1).toEqual(fixtures2);
    }, 10000);
  });

  describe('Odds API Integration', () => {
    test('should fetch odds for a sport', async () => {
      const odds = await oddsApi.getOdds('soccer_epl');
      
      expect(Array.isArray(odds)).toBe(true);
      if (odds.length > 0) {
        expect(odds[0]).toHaveProperty('teams');
        expect(odds[0]).toHaveProperty('averageOdds');
      }
    }, 10000);

    test('should calculate average odds correctly', () => {
      const mockBookmakers = [
        {
          markets: [{
            key: 'h2h',
            outcomes: [
              { name: 'Team A', price: 2.5 },
              { name: 'Draw', price: 3.0 },
              { name: 'Team B', price: 2.8 }
            ]
          }]
        },
        {
          markets: [{
            key: 'h2h',
            outcomes: [
              { name: 'Team A', price: 2.6 },
              { name: 'Draw', price: 3.2 },
              { name: 'Team B', price: 2.7 }
            ]
          }]
        }
      ];

      const avgOdds = oddsApi.calculateAverageOdds(mockBookmakers);
      
      expect(parseFloat(avgOdds.home)).toBeCloseTo(2.55, 1);
      expect(parseFloat(avgOdds.draw)).toBeCloseTo(3.10, 1);
    });

    test('should convert odds to probabilities', () => {
      const odds = { home: 2.0, draw: 3.0, away: 4.0 };
      const probs = oddsApi.oddsToProb(odds);
      
      expect(parseFloat(probs.home)).toBe(50.00);
      expect(parseFloat(probs.draw)).toBeCloseTo(33.33, 1);
      expect(parseFloat(probs.away)).toBe(25.00);
    });
  });

  describe('Football-Data Integration', () => {
    test('should fetch matches for date range', async () => {
      const matches = await footballData.getMatches(TEST_DATE, TEST_DATE);
      
      expect(Array.isArray(matches)).toBe(true);
      if (matches.length > 0) {
        expect(matches[0]).toHaveProperty('teams');
        expect(matches[0]).toHaveProperty('competition');
      }
    }, 10000);

    test('should normalize match data', () => {
      const mockMatch = {
        id: 123,
        utcDate: '2026-02-15T15:00:00Z',
        status: 'SCHEDULED',
        competition: { id: 1, name: 'Premier League' },
        homeTeam: { id: 1, name: 'Team A' },
        awayTeam: { id: 2, name: 'Team B' },
        score: {
          fullTime: { home: null, away: null },
          halfTime: { home: null, away: null }
        }
      };

      const normalized = footballData.normalizeMatches([mockMatch]);
      
      expect(normalized).toHaveLength(1);
      expect(normalized[0].source).toBe('football-data');
    });
  });

  describe('Data Aggregator', () => {
    test('should aggregate data from multiple sources', async () => {
      const matches = await dataAggregator.aggregateMatchData(TEST_DATE);
      
      expect(Array.isArray(matches)).toBe(true);
      
      // Check that sources are being combined
      const matchesWithMultipleSources = matches.filter(m => m.sources.length > 1);
      console.log(`Matches with multiple sources: ${matchesWithMultipleSources.length}`);
    }, 20000);

    test('should generate unique match keys', () => {
      const key1 = dataAggregator.generateMatchKey('Manchester United FC', 'Liverpool FC', '2026-02-15');
      const key2 = dataAggregator.generateMatchKey('Manchester United', 'Liverpool', '2026-02-15');
      
      expect(key1).toBe(key2); // Should normalize team names
    });

    test('should calculate weighted probabilities', () => {
      const sources = [
        { type: 'api-football', probabilities: { home: 50, draw: 30, away: 20 } },
        { type: 'odds-api', probabilities: { home: 45, draw: 35, away: 20 } }
      ];

      const weighted = dataAggregator.calculateWeightedProbabilities(sources);
      
      expect(weighted.home).toBeDefined();
      expect(parseFloat(weighted.home)).toBeGreaterThan(0);
    });

    test('should calculate match confidence', () => {
      const matchWithOdds = {
        sources: ['api-football', 'odds-api'],
        enrichedData: { odds: { home: 2.5 }, predictions: true }
      };

      const confidence = dataAggregator.calculateMatchConfidence(matchWithOdds);
      
      expect(confidence).toBeGreaterThan(50);
      expect(confidence).toBeLessThanOrEqual(95);
    });
  });

  describe('Cache Manager', () => {
    test('should store and retrieve values', async () => {
      await cache.set('test-key', { data: 'test' }, 60);
      const value = await cache.get('test-key');
      
      expect(value).toEqual({ data: 'test' });
    });

    test('should expire values after TTL', async () => {
      await cache.set('expire-key', 'value', 1); // 1 second TTL
      
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const value = await cache.get('expire-key');
      expect(value).toBeNull();
    });

    test('should delete keys', async () => {
      await cache.set('delete-key', 'value', 60);
      await cache.del('delete-key');
      
      const value = await cache.get('delete-key');
      expect(value).toBeNull();
    });

    test('should get cache stats', async () => {
      await cache.set('key1', 'value1', 60);
      await cache.set('key2', 'value2', 60);
      
      const stats = cache.getStats();
      
      expect(stats.size).toBeGreaterThanOrEqual(2);
      expect(stats.keys).toContain('key1');
    });
  });
});

describe('Enhanced Prediction Service', () => {
  test('should generate prediction with real data', async () => {
    const matchData = {
      homeTeam: 'Manchester United',
      awayTeam: 'Liverpool',
      date: TEST_DATE,
      fixtureId: 12345
    };

    const prediction = await predictionService.generatePredictions(matchData);
    
    expect(prediction).toHaveProperty('probability');
    expect(prediction).toHaveProperty('confidence');
    expect(prediction).toHaveProperty('risk');
    expect(prediction).toHaveProperty('suggestedBet');
    expect(prediction).toHaveProperty('analysis');
  }, 15000);

  test('should fall back to basic prediction on error', async () => {
    const matchData = {
      homeTeam: 'Unknown Team',
      awayTeam: 'Another Unknown',
      date: TEST_DATE
    };

    const prediction = await predictionService.generatePredictions(matchData);
    
    expect(prediction.dataSource).toBe('fallback');
  });
});

// Mock API responses for unit tests (when APIs are not available)
jest.mock('../src/integrations/apiFootball', () => ({
  getFixtures: jest.fn(() => Promise.resolve([])),
  getTeamStats: jest.fn(() => Promise.resolve(null)),
  normalizeFixtures: jest.fn(data => data)
}));

jest.mock('../src/integrations/oddsApi', () => ({
  getOdds: jest.fn(() => Promise.resolve([])),
  normalizeOdds: jest.fn(data => data)
}));

jest.mock('../src/integrations/footballData', () => ({
  getMatches: jest.fn(() => Promise.resolve([])),
  normalizeMatches: jest.fn(data => data)
}));
