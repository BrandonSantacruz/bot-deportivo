/**
 * Data Aggregator Service
 * Combines data from multiple APIs and normalizes to unified format
 */

const apiFootball = require('../integrations/apiFootball');
const oddsApi = require('../integrations/oddsApi');
const footballData = require('../integrations/footballData');
const logger = require('../utils/logger');
const cache = require('../cache/cacheManager');

class DataAggregator {
  constructor() {
    // Reliability scores for each API (can be adjusted based on performance)
    this.apiReliability = {
      'api-football': 0.9,
      'odds-api': 0.85,
      'football-data': 0.8
    };
  }

  /**
   * Aggregate match data from all available sources
   * @param {string} date - Date in YYYY-MM-DD format
   */
  async aggregateMatchData(date) {
    const cacheKey = `aggregated:matches:${date}`;
    
    try {
      // Check cache first
      const cached = await cache.get(cacheKey);
      if (cached) {
        logger.info(`Aggregated cache hit for ${date}`);
        return cached;
      }

      logger.info(`Aggregating match data for ${date}...`);

      // Fetch from all sources in parallel
      const [apiFootballData, footballDataMatches, oddsData] = await Promise.allSettled([
        apiFootball.getFixtures(date).catch(err => {
          logger.warn('API-Football failed:', err.message);
          return [];
        }),
        footballData.getMatches(date, date).catch(err => {
          logger.warn('Football-Data failed:', err.message);
          return [];
        }),
        oddsApi.getSoccerOdds().catch(err => {
          logger.warn('Odds API failed:', err.message);
          return [];
        })
      ]);

      // Extract successful results
      const fixtures = apiFootballData.status === 'fulfilled' ? apiFootballData.value : [];
      const fdMatches = footballDataMatches.status === 'fulfilled' ? footballDataMatches.value : [];
      const odds = oddsData.status === 'fulfilled' ? oddsData.value : [];

      // Merge and normalize data
      const mergedMatches = this.mergeMatchData(fixtures, fdMatches, odds);

      // Cache for 30 minutes
      await cache.set(cacheKey, mergedMatches, 1800);

      logger.success(`Aggregated ${mergedMatches.length} matches from multiple sources`);
      
      return mergedMatches;
    } catch (error) {
      logger.error('Data aggregation error:', error.message);
      throw error;
    }
  }

  /**
   * Merge match data from different sources
   */
  mergeMatchData(apiFootballFixtures, footballDataMatches, oddsData) {
    const matchMap = new Map();

    // Process API-Football data (primary source)
    apiFootballFixtures.forEach(fixture => {
      const key = this.generateMatchKey(fixture.teams.home.name, fixture.teams.away.name, fixture.date);
      matchMap.set(key, {
        ...fixture,
        sources: ['api-football'],
        enrichedData: {}
      });
    });

    // Enrich with Football-Data
    footballDataMatches.forEach(match => {
      const key = this.generateMatchKey(match.teams.home.name, match.teams.away.name, match.date);
      
      if (matchMap.has(key)) {
        const existing = matchMap.get(key);
        existing.sources.push('football-data');
        existing.enrichedData.standings = true;
        existing.enrichedData.matchday = match.matchday;
      } else {
        matchMap.set(key, {
          ...match,
          sources: ['football-data'],
          enrichedData: {}
        });
      }
    });

    // Enrich with odds data
    oddsData.forEach(oddMatch => {
      const matchDate = new Date(oddMatch.date).toISOString().split('T')[0];
      const key = this.generateMatchKey(oddMatch.teams.home, oddMatch.teams.away, matchDate);
      
      if (matchMap.has(key)) {
        const existing = matchMap.get(key);
        existing.sources.push('odds-api');
        existing.enrichedData.odds = oddMatch.averageOdds;
        existing.enrichedData.impliedProbabilities = oddMatch.impliedProbabilities;
        existing.enrichedData.bookmakers = oddMatch.bookmakers.length;
      }
    });

    return Array.from(matchMap.values());
  }

  /**
   * Generate unique key for match identification across APIs
   */
  generateMatchKey(homeTeam, awayTeam, date) {
    const normalizeTeam = (name) => {
      return name
        .toLowerCase()
        .replace(/fc|cf|ac|sc|afc|bfc/g, '')
        .replace(/\s+/g, '')
        .trim();
    };

    const normalizedDate = new Date(date).toISOString().split('T')[0];
    return `${normalizeTeam(homeTeam)}-${normalizeTeam(awayTeam)}-${normalizedDate}`;
  }

  /**
   * Get comprehensive match analysis
   * @param {number} fixtureId - API-Football fixture ID
   */
  async getMatchAnalysis(fixtureId) {
    const cacheKey = `analysis:${fixtureId}`;
    
    try {
      const cached = await cache.get(cacheKey);
      if (cached) return cached;

      logger.info(`Generating comprehensive analysis for fixture ${fixtureId}...`);

      // Fetch all relevant data
      const [predictions, h2h] = await Promise.allSettled([
        apiFootball.getPredictions(fixtureId),
        apiFootball.getH2H(null, null) // Will need team IDs
      ]);

      const analysis = {
        fixtureId,
        predictions: predictions.status === 'fulfilled' ? predictions.value : null,
        h2h: h2h.status === 'fulfilled' ? h2h.value : null,
        confidence: this.calculateConfidence(predictions.value),
        timestamp: new Date().toISOString()
      };

      // Cache for 6 hours
      await cache.set(cacheKey, analysis, 21600);

      return analysis;
    } catch (error) {
      logger.error('Match analysis error:', error.message);
      throw error;
    }
  }

  /**
   * Calculate weighted average probabilities from multiple sources
   */
  calculateWeightedProbabilities(sources) {
    const weights = {
      'api-football': 0.4,
      'odds-api': 0.35,
      'football-data': 0.25
    };

    let homeProb = 0, drawProb = 0, awayProb = 0;
    let totalWeight = 0;

    sources.forEach(source => {
      const weight = weights[source.type] || 0.33;
      homeProb += (source.probabilities?.home || 0) * weight;
      drawProb += (source.probabilities?.draw || 0) * weight;
      awayProb += (source.probabilities?.away || 0) * weight;
      totalWeight += weight;
    });

    return {
      home: (homeProb / totalWeight).toFixed(2),
      draw: (drawProb / totalWeight).toFixed(2),
      away: (awayProb / totalWeight).toFixed(2)
    };
  }

  /**
   * Calculate confidence score based on data availability
   */
  calculateConfidence(predictionData) {
    if (!predictionData) return 0;

    let confidence = 50; // Base confidence

    // Increase confidence based on available data
    if (predictionData.winnerProbability) confidence += 20;
    if (predictionData.advice) confidence += 15;
    if (predictionData.goalsHome && predictionData.goalsAway) confidence += 15;

    return Math.min(confidence, 95); // Cap at 95%
  }

  /**
   * Get aggregated statistics for a team
   */
  async getTeamAggregatedStats(teamId, season, league) {
    const cacheKey = `team-stats:${teamId}:${season}:${league}`;
    
    try {
      const cached = await cache.get(cacheKey);
      if (cached) return cached;

      // Fetch from API-Football (primary source for team stats)
      const stats = await apiFootball.getTeamStats(teamId, season, league);

      // Could enrich with data from other sources here

      // Cache for 12 hours
      await cache.set(cacheKey, stats, 43200);

      return stats;
    } catch (error) {
      logger.error('Team stats aggregation error:', error.message);
      throw error;
    }
  }

  /**
   * Get match recommendations based on aggregated data
   */
  async getMatchRecommendations(date) {
    try {
      const matches = await this.aggregateMatchData(date);

      const recommendations = matches
        .filter(match => match.enrichedData.odds) // Only matches with odds
        .map(match => {
          const odds = match.enrichedData.odds;
          const probabilities = match.enrichedData.impliedProbabilities;

          // Calculate value bets (simplified)
          const homeValue = this.calculateValue(odds.home, probabilities.home);
          const drawValue = this.calculateValue(odds.draw, probabilities.draw);
          const awayValue = this.calculateValue(odds.away, probabilities.away);

          const bestValue = Math.max(homeValue, drawValue, awayValue);
          let recommendation = 'home';
          if (bestValue === drawValue) recommendation = 'draw';
          if (bestValue === awayValue) recommendation = 'away';

          return {
            match: `${match.teams.home.name} vs ${match.teams.away.name}`,
            date: match.date,
            league: match.league?.name || match.competition?.name,
            recommendation,
            value: bestValue.toFixed(2),
            odds: odds[recommendation],
            confidence: this.calculateMatchConfidence(match),
            sources: match.sources
          };
        })
        .filter(rec => rec.value > 1.1) // Only positive value bets
        .sort((a, b) => b.value - a.value)
        .slice(0, 10); // Top 10 recommendations

      return recommendations;
    } catch (error) {
      logger.error('Get recommendations error:', error.message);
      throw error;
    }
  }

  /**
   * Calculate value of a bet
   */
  calculateValue(odds, impliedProb) {
    if (!odds || !impliedProb) return 0;
    const trueProb = parseFloat(impliedProb) / 100;
    return (parseFloat(odds) * trueProb);
  }

  /**
   * Calculate match confidence based on data sources
   */
  calculateMatchConfidence(match) {
    let confidence = 30; // Base

    // More sources = more confidence
    confidence += match.sources.length * 15;

    // Has odds data
    if (match.enrichedData.odds) confidence += 20;

    // Has predictions
    if (match.enrichedData.predictions) confidence += 15;

    return Math.min(confidence, 95);
  }

  /**
   * Get API health status
   */
  async getApiStatus() {
    const [apiFootballStatus, oddsApiStatus] = await Promise.allSettled([
      apiFootball.getStatus(),
      oddsApi.getUsage()
    ]);

    return {
      'api-football': apiFootballStatus.status === 'fulfilled' ? apiFootballStatus.value : { error: true },
      'odds-api': oddsApiStatus.status === 'fulfilled' ? oddsApiStatus.value : { error: true },
      'football-data': { status: 'ok' } // No usage endpoint
    };
  }
}

module.exports = new DataAggregator();
