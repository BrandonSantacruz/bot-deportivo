/**
 * Sports Data Routes
 * Endpoints for accessing aggregated sports data from multiple APIs
 */

const express = require('express');
const router = express.Router();
const dataAggregator = require('../services/dataAggregator');
const predictionService = require('../services/prediction');
const { authMiddleware, premiumMiddleware } = require('../middleware/auth');
const logger = require('../utils/logger');

/**
 * GET /api/sports/matches/:date
 * Get all matches for a specific date from all sources
 */
router.get('/matches/:date', authMiddleware, async (req, res) => {
  try {
    const { date } = req.params;
    
    // Validate date format (YYYY-MM-DD)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD' });
    }

    const matches = await dataAggregator.aggregateMatchData(date);
    
    res.json({
      success: true,
      date,
      count: matches.length,
      matches
    });
  } catch (error) {
    logger.error('Get matches error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/sports/recommendations/:date
 * Get top betting recommendations for a date (Premium only)
 */
router.get('/recommendations/:date', authMiddleware, premiumMiddleware, async (req, res) => {
  try {
    const { date } = req.params;
    
    const recommendations = await dataAggregator.getMatchRecommendations(date);
    
    res.json({
      success: true,
      date,
      count: recommendations.length,
      recommendations
    });
  } catch (error) {
    logger.error('Get recommendations error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/sports/predictions/:date
 * Get AI predictions for all matches on a date
 */
router.get('/predictions/:date', authMiddleware, async (req, res) => {
  try {
    const { date } = req.params;
    
    const predictions = await predictionService.getDailyPredictions(date);
    
    res.json({
      success: true,
      date,
      count: predictions.length,
      predictions
    });
  } catch (error) {
    logger.error('Get predictions error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/sports/predictions/generate
 * Generate predictions for a specific date (Premium only)
 */
router.post('/predictions/generate', authMiddleware, premiumMiddleware, async (req, res) => {
  try {
    const { date } = req.body;
    
    if (!date) {
      return res.status(400).json({ error: 'Date is required' });
    }

    const predictions = await predictionService.generateDailyPredictions(date);
    
    res.json({
      success: true,
      message: `Generated ${predictions.length} predictions`,
      predictions
    });
  } catch (error) {
    logger.error('Generate predictions error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/sports/analysis/:fixtureId
 * Get comprehensive analysis for a specific match (Premium only)
 */
router.get('/analysis/:fixtureId', authMiddleware, premiumMiddleware, async (req, res) => {
  try {
    const { fixtureId } = req.params;
    
    const analysis = await dataAggregator.getMatchAnalysis(parseInt(fixtureId));
    
    res.json({
      success: true,
      analysis
    });
  } catch (error) {
    logger.error('Get analysis error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/sports/status
 * Get API health and usage status
 */
router.get('/status', authMiddleware, async (req, res) => {
  try {
    const status = await dataAggregator.getApiStatus();
    
    res.json({
      success: true,
      apis: status
    });
  } catch (error) {
    logger.error('Get API status error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/sports/team/:teamId/stats
 * Get aggregated team statistics (Premium only)
 */
router.get('/team/:teamId/stats', authMiddleware, premiumMiddleware, async (req, res) => {
  try {
    const { teamId } = req.params;
    const { season, league } = req.query;
    
    if (!season || !league) {
      return res.status(400).json({ error: 'Season and league are required' });
    }

    const stats = await dataAggregator.getTeamAggregatedStats(
      parseInt(teamId),
      parseInt(season),
      parseInt(league)
    );
    
    res.json({
      success: true,
      stats
    });
  } catch (error) {
    logger.error('Get team stats error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
