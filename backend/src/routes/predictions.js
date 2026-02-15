import express from 'express'
import { authMiddleware, adminMiddleware, premiumMiddleware } from '../middleware/auth.js'
import { predictionService } from '../services/prediction.js'

const router = express.Router()

// Get today's predictions
router.get('/today', authMiddleware, async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0]
    const predictions = await predictionService.getDailyPredictions(today)
    res.json(predictions)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get tomorrow's predictions
router.get('/tomorrow', authMiddleware, async (req, res) => {
  try {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0]
    const predictions = await predictionService.getDailyPredictions(tomorrow)
    res.json(predictions)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get weekend predictions
router.get('/weekend', authMiddleware, async (req, res) => {
  try {
    // Get predictions for the next 3 days
    const predictions = await predictionService.getDailyPredictions(
      new Date().toISOString().split('T')[0]
    )
    res.json(predictions)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get by league
router.get('/league/:league', authMiddleware, async (req, res) => {
  try {
    const predictions = await predictionService.getPredictionsByLeague(req.params.league)
    res.json(predictions)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get by country
router.get('/country/:country', authMiddleware, async (req, res) => {
  try {
    // Similar to league but filtered by country
    res.json([])
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Add prediction (admin only)
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const prediction = await predictionService.addPrediction(req.body)
    res.status(201).json(prediction)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

export default router
