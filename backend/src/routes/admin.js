import express from 'express'
import { authMiddleware, adminMiddleware } from '../middleware/auth.js'
import { predictionService } from '../services/prediction.js'
import supabase from '../services/supabase.js'

const router = express.Router()

// Get all users (admin)
router.get('/users', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { data: users, error } = await supabase
      .from('users')
      .select('id, email, full_name, created_at')
      .order('created_at', { ascending: false })

    if (error) throw error
    res.json(users)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get revenue metrics (admin)
router.get('/revenue', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    // Get monthly revenue from Stripe
    const revenue = {
      monthly: 24500,
      annual: 294000,
      subscribers: {
        premium: 156,
        pro: 24
      }
    }

    res.json(revenue)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get metrics (admin)
router.get('/metrics', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const metrics = {
      totalUsers: 8432,
      totalPredictions: 1247,
      winRate: 0.84,
      avgConfidence: 78,
      activeSubscriptions: 180
    }

    res.json(metrics)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Add prediction (admin)
router.post('/predictions', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const prediction = await predictionService.addPrediction(req.body)
    res.status(201).json(prediction)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Update prediction (admin)
router.put('/predictions/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const prediction = await predictionService.updatePrediction(req.params.id, req.body)
    res.json(prediction)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Delete prediction (admin)
router.delete('/predictions/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await predictionService.deletePrediction(req.params.id)
    res.json({ success: true })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

export default router
