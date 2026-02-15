/**
 * Football-Data.org Integration
 * Docs: https://www.football-data.org/documentation/quickstart
 */

const axios = require('axios');
const config = require('../config');
const cache = require('../cache/cacheManager');
const logger = require('../utils/logger');

class FootballDataService {
  constructor() {
    this.baseURL = 'https://api.football-data.org/v4';
    this.apiKey = config.footballDataKey;
    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'X-Auth-Token': this.apiKey
      }
    });
  }

  /**
   * Get matches for a specific date range
   * @param {string} dateFrom - Format: YYYY-MM-DD
   * @param {string} dateTo - Format: YYYY-MM-DD
   */
  async getMatches(dateFrom, dateTo) {
    const cacheKey = `football-data:matches:${dateFrom}:${dateTo}`;
    
    try {
      const cached = await cache.get(cacheKey);
      if (cached) {
        logger.info(`Cache hit: ${cacheKey}`);
        return cached;
      }

      const response = await this.client.get('/matches', {
        params: { dateFrom, dateTo }
      });

      const data = this.normalizeMatches(response.data.matches);
      
      // Cache for 1 hour
      await cache.set(cacheKey, data, 3600);
      
      logger.info(`Football-Data: Fetched ${data.length} matches`);
      return data;
    } catch (error) {
      logger.error('Football-Data getMatches error:', error.message);
      throw new Error(`Football-Data: ${error.message}`);
    }
  }

  /**
   * Get standings for a specific competition
   * @param {number} competitionId - Competition ID
   */
  async getStandings(competitionId) {
    const cacheKey = `football-data:standings:${competitionId}`;
    
    try {
      const cached = await cache.get(cacheKey);
      if (cached) return cached;

      const response = await this.client.get(`/competitions/${competitionId}/standings`);

      const data = this.normalizeStandings(response.data.standings);
      
      // Cache for 6 hours
      await cache.set(cacheKey, data, 21600);
      
      return data;
    } catch (error) {
      logger.error('Football-Data getStandings error:', error.message);
      throw new Error(`Football-Data: ${error.message}`);
    }
  }

  /**
   * Get team information
   * @param {number} teamId - Team ID
   */
  async getTeam(teamId) {
    const cacheKey = `football-data:team:${teamId}`;
    
    try {
      const cached = await cache.get(cacheKey);
      if (cached) return cached;

      const response = await this.client.get(`/teams/${teamId}`);

      const data = this.normalizeTeam(response.data);
      
      // Cache for 24 hours
      await cache.set(cacheKey, data, 86400);
      
      return data;
    } catch (error) {
      logger.error('Football-Data getTeam error:', error.message);
      return null;
    }
  }

  /**
   * Get head-to-head matches
   * @param {number} matchId - Match ID
   */
  async getH2H(matchId) {
    const cacheKey = `football-data:h2h:${matchId}`;
    
    try {
      const cached = await cache.get(cacheKey);
      if (cached) return cached;

      const response = await this.client.get(`/matches/${matchId}/head2head`, {
        params: { limit: 10 }
      });

      const data = this.normalizeH2H(response.data.matches);
      
      // Cache for 24 hours
      await cache.set(cacheKey, data, 86400);
      
      return data;
    } catch (error) {
      logger.error('Football-Data getH2H error:', error.message);
      return null;
    }
  }

  /**
   * Normalize matches data
   */
  normalizeMatches(matches) {
    return matches.map(match => ({
      id: match.id,
      source: 'football-data',
      date: match.utcDate,
      status: match.status,
      matchday: match.matchday,
      stage: match.stage,
      competition: {
        id: match.competition.id,
        name: match.competition.name,
        emblem: match.competition.emblem
      },
      teams: {
        home: {
          id: match.homeTeam.id,
          name: match.homeTeam.name,
          crest: match.homeTeam.crest
        },
        away: {
          id: match.awayTeam.id,
          name: match.awayTeam.name,
          crest: match.awayTeam.crest
        }
      },
      score: {
        home: match.score.fullTime.home,
        away: match.score.fullTime.away,
        halfTime: {
          home: match.score.halfTime.home,
          away: match.score.halfTime.away
        }
      },
      venue: match.venue || 'Unknown'
    }));
  }

  /**
   * Normalize standings data
   */
  normalizeStandings(standings) {
    if (!standings || standings.length === 0) return null;

    const table = standings[0].table;
    
    return table.map(team => ({
      position: team.position,
      team: {
        id: team.team.id,
        name: team.team.name,
        crest: team.team.crest
      },
      playedGames: team.playedGames,
      form: team.form,
      won: team.won,
      draw: team.draw,
      lost: team.lost,
      points: team.points,
      goalsFor: team.goalsFor,
      goalsAgainst: team.goalsAgainst,
      goalDifference: team.goalDifference
    }));
  }

  /**
   * Normalize team data
   */
  normalizeTeam(team) {
    return {
      id: team.id,
      name: team.name,
      shortName: team.shortName,
      tla: team.tla,
      crest: team.crest,
      address: team.address,
      website: team.website,
      founded: team.founded,
      clubColors: team.clubColors,
      venue: team.venue,
      squad: team.squad?.map(player => ({
        id: player.id,
        name: player.name,
        position: player.position,
        nationality: player.nationality
      }))
    };
  }

  /**
   * Normalize H2H data
   */
  normalizeH2H(matches) {
    return matches.map(match => ({
      date: match.utcDate,
      homeTeam: match.homeTeam.name,
      awayTeam: match.awayTeam.name,
      score: {
        home: match.score.fullTime.home,
        away: match.score.fullTime.away
      },
      winner: match.score.winner
    }));
  }

  /**
   * Get popular competitions
   */
  async getCompetitions() {
    const cacheKey = 'football-data:competitions';
    
    try {
      const cached = await cache.get(cacheKey);
      if (cached) return cached;

      const response = await this.client.get('/competitions');

      const competitions = response.data.competitions.map(comp => ({
        id: comp.id,
        name: comp.name,
        code: comp.code,
        type: comp.type,
        emblem: comp.emblem
      }));
      
      // Cache for 7 days
      await cache.set(cacheKey, competitions, 604800);
      
      return competitions;
    } catch (error) {
      logger.error('Football-Data getCompetitions error:', error.message);
      throw new Error(`Football-Data: ${error.message}`);
    }
  }
}

module.exports = new FootballDataService();
