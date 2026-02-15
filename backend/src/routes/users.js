import express from 'express'
import { authMiddleware } from '../middleware/auth.js'
import supabase from '../services/supabase.js'

const router = express.Router()

// Get user profile
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', req.user.id)
      .single()

    if (error || !user) {
      return res.status(404).json({ error: 'User not found' })
    }

    res.json(user)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Update user profile
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { fullName, preferences } = req.body

    const { data: user, error } = await supabase
      .from('users')
      .update({
        full_name: fullName,
        preferences,
        updated_at: new Date()
      })
      .eq('id', req.user.id)
      .select()
      .single()

    if (error) throw error

    res.json(user)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Update password
router.post('/password', authMiddleware, async (req, res) => {
  try {
    const { password } = req.body

    const { error } = await supabase.auth.updateUser({
      password
    })

    if (error) throw error

    res.json({ success: true })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

export default router
