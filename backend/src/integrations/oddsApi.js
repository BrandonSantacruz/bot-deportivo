/**
 * The Odds API Integration
 * Docs: https://the-odds-api.com/liveapi/guides/v4/
 */

const axios = require('axios');
const config = require('../config');
const cache = require('../cache/cacheManager');
const logger = require('../utils/logger');

class OddsApiService {
  constructor() {
    this.baseURL = 'https://api.the-odds-api.com/v4';
    this.apiKey = config.oddsApiKey;
    this.client = axios.create({
      baseURL: this.baseURL
    });
  }

  /**
   * Get sports list
   */
  async getSports() {
    const cacheKey = 'odds-api:sports';
    
    try {
      const cached = await cache.get(cacheKey);
      if (cached) return cached;

      const response = await this.client.get('/sports', {
        params: { apiKey: this.apiKey }
      });

      const sports = response.data;
      
      // Cache for 24 hours
      await cache.set(cacheKey, sports, 86400);
      
      return sports;
    } catch (error) {
      logger.error('Odds API getSports error:', error.message);
      throw new Error(`Odds API: ${error.message}`);
    }
  }

  /**
   * Get odds for a specific sport
   * @param {string} sport - Sport key (e.g., 'soccer_epl', 'soccer_spain_la_liga')
   * @param {string} regions - Comma-separated regions (e.g., 'us,uk,eu')
   * @param {string} markets - Comma-separated markets (e.g., 'h2h,spreads,totals')
   */
  async getOdds(sport = 'soccer_epl', regions = 'us,uk,eu', markets = 'h2h') {
    const cacheKey = `odds-api:odds:${sport}:${regions}:${markets}`;
    
    try {
      const cached = await cache.get(cacheKey);
      if (cached) {
        logger.info(`Cache hit: ${cacheKey}`);
        return cached;
      }

      const response = await this.client.get(`/sports/${sport}/odds`, {
        params: {
          apiKey: this.apiKey,
          regions,
          markets,
          oddsFormat: 'decimal',
          dateFormat: 'iso'
        }
      });

      const data = this.normalizeOdds(response.data);
      
      // Cache for 30 minutes (odds change frequently)
      await cache.set(cacheKey, data, 1800);
      
      // Track remaining requests
      const remaining = response.headers['x-requests-remaining'];
      if (remaining) {
        logger.info(`Odds API requests remaining: ${remaining}`);
      }
      
      logger.info(`Odds API: Fetched odds for ${data.length} matches in ${sport}`);
      return data;
    } catch (error) {
      logger.error('Odds API getOdds error:', error.message);
      throw new Error(`Odds API: ${error.message}`);
    }
  }

  /**
   * Get odds for multiple soccer leagues
   */
  async getSoccerOdds() {
    const leagues = [
      'soccer_epl',           // English Premier League
      'soccer_spain_la_liga', // La Liga
      'soccer_germany_bundesliga',
      'soccer_italy_serie_a',
      'soccer_france_ligue_one',
      'soccer_uefa_champs_league'
    ];

    const allOdds = [];

    for (const league of leagues) {
      try {
        const odds = await this.getOdds(league);
        allOdds.push(...odds);
        
        // Rate limiting: wait 1 second between requests
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        logger.warn(`Failed to fetch odds for ${league}:`, error.message);
        continue;
      }
    }

    return allOdds;
  }

  /**
   * Normalize odds data to standard format
   */
  normalizeOdds(odds) {
    return odds.map(match => {
      const bookmakers = match.bookmakers || [];
      const avgOdds = this.calculateAverageOdds(bookmakers);

      return {
        id: match.id,
        source: 'odds-api',
        sport: match.sport_key,
        date: match.commence_time,
        teams: {
          home: match.home_team,
          away: match.away_team
        },
        bookmakers: bookmakers.map(bm => ({
          key: bm.key,
          title: bm.title,
          markets: bm.markets.map(market => ({
            key: market.key,
            outcomes: market.outcomes.map(outcome => ({
              name: outcome.name,
              price: outcome.price,
              point: outcome.point || null
            }))
          }))
        })),
        averageOdds: avgOdds,
        impliedProbabilities: this.oddsToProb(avgOdds)
      };
    });
  }

  /**
   * Calculate average odds across all bookmakers
   */
  calculateAverageOdds(bookmakers) {
    if (!bookmakers || bookmakers.length === 0) {
      return { home: null, draw: null, away: null };
    }

    let homeSum = 0, drawSum = 0, awaySum = 0;
    let homeCount = 0, drawCount = 0, awayCount = 0;

    bookmakers.forEach(bm => {
      const h2hMarket = bm.markets.find(m => m.key === 'h2h');
      if (!h2hMarket) return;

      h2hMarket.outcomes.forEach(outcome => {
        if (outcome.name === 'Draw') {
          drawSum += outcome.price;
          drawCount++;
        } else if (outcome.name.includes(bookmakers[0].markets[0].outcomes[0].name)) {
          homeSum += outcome.price;
          homeCount++;
        } else {
          awaySum += outcome.price;
          awayCount++;
        }
      });
    });

    return {
      home: homeCount > 0 ? (homeSum / homeCount).toFixed(2) : null,
      draw: drawCount > 0 ? (drawSum / drawCount).toFixed(2) : null,
      away: awayCount > 0 ? (awaySum / awayCount).toFixed(2) : null
    };
  }

  /**
   * Convert decimal odds to implied probabilities
   */
  oddsToProb(odds) {
    const toProb = (odd) => odd ? ((1 / odd) * 100).toFixed(2) : null;

    return {
      home: toProb(odds.home),
      draw: toProb(odds.draw),
      away: toProb(odds.away)
    };
  }

  /**
   * Find best odds for a match
   */
  findBestOdds(bookmakers, outcome) {
    let bestOdds = 0;
    let bestBookmaker = null;

    bookmakers.forEach(bm => {
      const h2hMarket = bm.markets.find(m => m.key === 'h2h');
      if (!h2hMarket) return;

      const targetOutcome = h2hMarket.outcomes.find(o => 
        o.name.toLowerCase().includes(outcome.toLowerCase())
      );

      if (targetOutcome && targetOutcome.price > bestOdds) {
        bestOdds = targetOutcome.price;
        bestBookmaker = bm.title;
      }
    });

    return { odds: bestOdds, bookmaker: bestBookmaker };
  }

  /**
   * Check remaining API requests
   */
  async getUsage() {
    try {
      // Make a lightweight request to check headers
      const response = await this.client.get('/sports', {
        params: { apiKey: this.apiKey }
      });

      return {
        remaining: response.headers['x-requests-remaining'],
        used: response.headers['x-requests-used']
      };
    } catch (error) {
      logger.error('Odds API getUsage error:', error.message);
      return null;
    }
  }
}

module.exports = new OddsApiService();
