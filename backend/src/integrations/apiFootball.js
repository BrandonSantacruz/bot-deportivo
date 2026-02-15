/**
 * API-Football Integration (RapidAPI)
 * Docs: https://www.api-football.com/documentation-v3
 */

const axios = require('axios');
const config = require('../config');
const cache = require('../cache/cacheManager');
const logger = require('../utils/logger');

class ApiFootballService {
  constructor() {
    this.baseURL = 'https://v3.football.api-sports.io';
    this.apiKey = config.apiFootballKey;
    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'x-rapidapi-key': this.apiKey,
        'x-rapidapi-host': 'v3.football.api-sports.io'
      }
    });
  }

  /**
   * Get fixtures for a specific date
   * @param {string} date - Format: YYYY-MM-DD
   * @param {number} league - League ID (optional)
   */
  async getFixtures(date, league = null) {
    const cacheKey = `api-football:fixtures:${date}:${league || 'all'}`;
    
    try {
      // Check cache first
      const cached = await cache.get(cacheKey);
      if (cached) {
        logger.info(`Cache hit: ${cacheKey}`);
        return cached;
      }

      const params = { date };
      if (league) params.league = league;

      const response = await this.client.get('/fixtures', { params });
      
      const data = this.normalizeFixtures(response.data.response);
      
      // Cache for 1 hour
      await cache.set(cacheKey, data, 3600);
      
      logger.info(`API-Football: Fetched ${data.length} fixtures for ${date}`);
      return data;
    } catch (error) {
      logger.error('API-Football getFixtures error:', error.message);
      throw new Error(`API-Football: ${error.message}`);
    }
  }

  /**
   * Get team statistics
   * @param {number} teamId - Team ID
   * @param {number} season - Season year
   * @param {number} league - League ID
   */
  async getTeamStats(teamId, season, league) {
    const cacheKey = `api-football:team-stats:${teamId}:${season}:${league}`;
    
    try {
      const cached = await cache.get(cacheKey);
      if (cached) return cached;

      const response = await this.client.get('/teams/statistics', {
        params: { team: teamId, season, league }
      });

      const data = this.normalizeTeamStats(response.data.response);
      
      // Cache for 6 hours
      await cache.set(cacheKey, data, 21600);
      
      return data;
    } catch (error) {
      logger.error('API-Football getTeamStats error:', error.message);
      throw new Error(`API-Football: ${error.message}`);
    }
  }

  /**
   * Get head-to-head between two teams
   * @param {number} team1 - Team 1 ID
   * @param {number} team2 - Team 2 ID
   */
  async getH2H(team1, team2) {
    const cacheKey = `api-football:h2h:${team1}-${team2}`;
    
    try {
      const cached = await cache.get(cacheKey);
      if (cached) return cached;

      const response = await this.client.get('/fixtures/headtohead', {
        params: { h2h: `${team1}-${team2}` }
      });

      const data = this.normalizeH2H(response.data.response);
      
      // Cache for 24 hours
      await cache.set(cacheKey, data, 86400);
      
      return data;
    } catch (error) {
      logger.error('API-Football getH2H error:', error.message);
      return null; // H2H is optional, don't break the flow
    }
  }

  /**
   * Get predictions for a fixture
   * @param {number} fixtureId - Fixture ID
   */
  async getPredictions(fixtureId) {
    const cacheKey = `api-football:predictions:${fixtureId}`;
    
    try {
      const cached = await cache.get(cacheKey);
      if (cached) return cached;

      const response = await this.client.get('/predictions', {
        params: { fixture: fixtureId }
      });

      const data = this.normalizePredictions(response.data.response);
      
      // Cache for 12 hours
      await cache.set(cacheKey, data, 43200);
      
      return data;
    } catch (error) {
      logger.error('API-Football getPredictions error:', error.message);
      return null;
    }
  }

  /**
   * Normalize fixtures data to standard format
   */
  normalizeFixtures(fixtures) {
    return fixtures.map(fixture => ({
      id: fixture.fixture.id,
      source: 'api-football',
      date: fixture.fixture.date,
      timestamp: fixture.fixture.timestamp,
      league: {
        id: fixture.league.id,
        name: fixture.league.name,
        country: fixture.league.country,
        logo: fixture.league.logo,
        season: fixture.league.season
      },
      teams: {
        home: {
          id: fixture.teams.home.id,
          name: fixture.teams.home.name,
          logo: fixture.teams.home.logo
        },
        away: {
          id: fixture.teams.away.id,
          name: fixture.teams.away.name,
          logo: fixture.teams.away.logo
        }
      },
      venue: fixture.fixture.venue?.name || 'Unknown',
      status: fixture.fixture.status.short,
      score: {
        home: fixture.goals.home,
        away: fixture.goals.away
      }
    }));
  }

  /**
   * Normalize team statistics
   */
  normalizeTeamStats(stats) {
    return {
      source: 'api-football',
      form: stats.form,
      fixtures: {
        played: stats.fixtures.played.total,
        wins: stats.fixtures.wins.total,
        draws: stats.fixtures.draws.total,
        losses: stats.fixtures.loses.total
      },
      goals: {
        for: {
          total: stats.goals.for.total.total,
          average: stats.goals.for.average.total
        },
        against: {
          total: stats.goals.against.total.total,
          average: stats.goals.against.average.total
        }
      },
      cleanSheets: {
        home: stats.clean_sheet.home,
        away: stats.clean_sheet.away,
        total: stats.clean_sheet.total
      },
      failedToScore: {
        home: stats.failed_to_score.home,
        away: stats.failed_to_score.away,
        total: stats.failed_to_score.total
      }
    };
  }

  /**
   * Normalize H2H data
   */
  normalizeH2H(matches) {
    return matches.map(match => ({
      date: match.fixture.date,
      winner: match.teams.home.winner ? 'home' : 
              match.teams.away.winner ? 'away' : 'draw',
      score: {
        home: match.goals.home,
        away: match.goals.away
      }
    }));
  }

  /**
   * Normalize predictions
   */
  normalizePredictions(predictions) {
    if (!predictions || predictions.length === 0) return null;
    
    const pred = predictions[0];
    return {
      source: 'api-football',
      winnerProbability: {
        home: parseFloat(pred.predictions.percent.home),
        draw: parseFloat(pred.predictions.percent.draw),
        away: parseFloat(pred.predictions.percent.away)
      },
      advice: pred.predictions.advice,
      goalsHome: pred.predictions.goals.home,
      goalsAway: pred.predictions.goals.away
    };
  }

  /**
   * Check API status and remaining requests
   */
  async getStatus() {
    try {
      const response = await this.client.get('/status');
      return {
        requests: {
          current: response.data.response.requests.current,
          limit: response.data.response.requests.limit_day
        }
      };
    } catch (error) {
      logger.error('API-Football getStatus error:', error.message);
      return null;
    }
  }
}

module.exports = new ApiFootballService();
