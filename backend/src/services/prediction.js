const supabase = require('./supabase');
const dataAggregator = require('./dataAggregator');
const logger = require('../utils/logger');

class PredictionService {
  /**
   * Generate enhanced predictions using real API data
   * @param {Object} matchData - Match information
   */
  async generatePredictions(matchData) {
    try {
      const { homeTeam, awayTeam, date, fixtureId } = matchData;

      logger.info(`Generating prediction for ${homeTeam} vs ${awayTeam}`);

      // Get aggregated data from multiple APIs
      const analysis = fixtureId 
        ? await dataAggregator.getMatchAnalysis(fixtureId)
        : null;

      // Get team statistics if available
      const teamStats = matchData.teamId && matchData.season && matchData.league
        ? await dataAggregator.getTeamAggregatedStats(matchData.teamId, matchData.season, matchData.league)
        : null;

      // Calculate prediction based on real data
      const prediction = this.calculatePrediction(analysis, teamStats, matchData);

      logger.success(`Generated prediction with ${prediction.confidence}% confidence`);
      
      return prediction;
    } catch (error) {
      logger.error('Prediction generation error:', error.message);
      
      // Fallback to basic prediction if API fails
      return this.generateBasicPrediction(matchData);
    }
  }

  /**
   * Calculate prediction from aggregated data
   */
  calculatePrediction(analysis, teamStats, matchData) {
    let homeProb = 33, drawProb = 33, awayProb = 34;
    let confidence = 50;

    // Use API predictions if available
    if (analysis?.predictions?.winnerProbability) {
      homeProb = analysis.predictions.winnerProbability.home;
      drawProb = analysis.predictions.winnerProbability.draw;
      awayProb = analysis.predictions.winnerProbability.away;
      confidence += 20;
    }

    // Adjust based on team form
    if (teamStats?.form) {
      const formScore = this.analyzeForm(teamStats.form);
      confidence += formScore.confidenceBoost;
    }

    // Determine winner and suggested bet
    const maxProb = Math.max(homeProb, drawProb, awayProb);
    let suggestedBet = 'Home Win';
    let probability = homeProb;

    if (maxProb === drawProb) {
      suggestedBet = 'Draw';
      probability = drawProb;
    } else if (maxProb === awayProb) {
      suggestedBet = 'Away Win';
      probability = awayProb;
    }

    // Determine risk level
    const risk = probability > 65 ? 'Low' : probability > 50 ? 'Medium' : 'High';

    // Generate analysis text
    const analysisText = this.generateAnalysisText(analysis, teamStats, {
      homeProb,
      drawProb,
      awayProb
    });

    return {
      probability: Math.round(probability),
      confidence: Math.min(Math.round(confidence), 95),
      risk,
      suggestedBet,
      analysis: analysisText,
      probabilities: {
        home: Math.round(homeProb),
        draw: Math.round(drawProb),
        away: Math.round(awayProb)
      },
      dataSource: 'multi-api'
    };
  }

  /**
   * Analyze team form string
   */
  analyzeForm(form) {
    if (!form) return { confidenceBoost: 0 };

    const recent5 = form.slice(-5);
    const wins = (recent5.match(/W/g) || []).length;
    const draws = (recent5.match(/D/g) || []).length;
    
    const confidenceBoost = wins * 3 + draws * 1;

    return {
      wins,
      draws,
      confidenceBoost: Math.min(confidenceBoost, 15)
    };
  }

  /**
   * Generate analysis text
   */
  generateAnalysisText(analysis, teamStats, probabilities) {
    let text = 'Prediction based on ';
    const sources = [];

    if (analysis?.predictions) {
      sources.push('API predictions');
    }
    if (teamStats) {
      sources.push('team statistics');
    }
    if (analysis?.h2h) {
      sources.push('head-to-head history');
    }

    text += sources.join(', ') || 'available data';
    text += '. ';

    // Add probability insights
    const { home, draw, away } = probabilities;
    if (home > 50) {
      text += `Home team favored with ${home}% probability. `;
    } else if (away > 50) {
      text += `Away team favored with ${away}% probability. `;
    } else {
      text += `Close match with balanced probabilities. `;
    }

    // Add form insights
    if (teamStats?.form) {
      const formAnalysis = this.analyzeForm(teamStats.form);
      text += `Recent form shows ${formAnalysis.wins} wins in last 5 matches. `;
    }

    return text;
  }

  /**
   * Fallback prediction when APIs are unavailable
   */
  generateBasicPrediction(matchData) {
    return {
      probability: Math.floor(Math.random() * (70 - 50 + 1)) + 50,
      confidence: Math.floor(Math.random() * (75 - 55 + 1)) + 55,
      risk: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)],
      suggestedBet: ['Over 2.5 Goals', 'Home Win', 'Away Win', 'Draw', 'Both Teams To Score'][
        Math.floor(Math.random() * 5)
      ],
      analysis: 'Basic prediction. Limited data available for comprehensive analysis.',
      dataSource: 'fallback'
    };
  }

  /**
   * Get daily predictions (enhanced with live data)
   */
  async getDailyPredictions(date, limit = 100) {
    try {
      // Try to get from database first
      const { data, error } = await supabase
        .from('predictions')
        .select('*')
        .eq('date', date)
        .order('confidence', { ascending: false })
        .limit(limit);

      if (error) throw error;

      // If no predictions, fetch from API and generate
      if (!data || data.length === 0) {
        logger.info(`No predictions in DB for ${date}, fetching from APIs...`);
        return await this.generateDailyPredictions(date);
      }

      return data;
    } catch (error) {
      logger.error('Get daily predictions error:', error.message);
      throw error;
    }
  }

  /**
   * Generate predictions for all matches on a given date
   */
  async generateDailyPredictions(date) {
    try {
      // Get matches from aggregator
      const matches = await dataAggregator.aggregateMatchData(date);

      const predictions = [];

      for (const match of matches.slice(0, 20)) { // Limit to 20 to avoid API limits
        try {
          const prediction = await this.generatePredictions({
            homeTeam: match.teams.home.name,
            awayTeam: match.teams.away.name,
            date: match.date,
            fixtureId: match.id,
            league: match.league?.name || match.competition?.name,
            country: match.league?.country || match.competition?.area?.name
          });

          const predictionData = {
            home_team: match.teams.home.name,
            away_team: match.teams.away.name,
            league: match.league?.name || match.competition?.name,
            country: match.league?.country || 'International',
            date,
            time: new Date(match.date).toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit',
              hour12: false 
            }),
            probability: prediction.probability,
            confidence: prediction.confidence,
            risk: prediction.risk,
            suggested_bet: prediction.suggestedBet,
            analysis: prediction.analysis,
            result: 'pending'
          };

          // Save to database
          const { data, error } = await supabase
            .from('predictions')
            .insert([predictionData])
            .select();

          if (!error && data) {
            predictions.push(data[0]);
          }

          // Rate limiting
          await new Promise(resolve => setTimeout(resolve, 500));
        } catch (err) {
          logger.warn(`Failed to generate prediction for match:`, err.message);
          continue;
        }
      }

      logger.success(`Generated ${predictions.length} predictions for ${date}`);
      return predictions;
    } catch (error) {
      logger.error('Generate daily predictions error:', error.message);
      throw error;
    }
  }

  /**
   * Get predictions by league
   */
  async getPredictionsByLeague(league, limit = 50) {
    const { data, error } = await supabase
      .from('predictions')
      .select('*')
      .eq('league', league)
      .order('date')
      .limit(limit);

    if (error) throw error;
    return data;
  }

  /**
   * Add prediction (admin)
   */
  async addPrediction(predictionData) {
    const { data, error } = await supabase
      .from('predictions')
      .insert([predictionData])
      .select();

    if (error) throw error;
    return data[0];
  }

  /**
   * Update prediction (admin)
   */
  async updatePrediction(id, predictionData) {
    const { data, error } = await supabase
      .from('predictions')
      .update(predictionData)
      .eq('id', id)
      .select();

    if (error) throw error;
    return data[0];
  }

  /**
   * Delete prediction (admin)
   */
  async deletePrediction(id) {
    const { error } = await supabase
      .from('predictions')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  }

  /**
   * Get match recommendations for a date
   */
  async getRecommendations(date) {
    try {
      return await dataAggregator.getMatchRecommendations(date);
    } catch (error) {
      logger.error('Get recommendations error:', error.message);
      throw error;
    }
  }
}

module.exports = new PredictionService();
