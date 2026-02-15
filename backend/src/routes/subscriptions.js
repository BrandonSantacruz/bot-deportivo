import express from 'express'
import Stripe from 'stripe'
import { authMiddleware, adminMiddleware } from '../middleware/auth.js'
import { subscriptionService } from '../services/stripe.js'
import config from '../config.js'
import supabase from '../services/supabase.js'

const router = express.Router()
const stripe = new Stripe(config.STRIPE_SECRET_KEY)

// Get all plans
router.get('/plans', async (req, res) => {
  try {
    const plans = [
      { id: 'free', name: 'Free', monthlyPrice: 0, yearlyPrice: 0 },
      { id: 'premium', name: 'Premium', monthlyPrice: 29, yearlyPrice: 290 },
      { id: 'pro', name: 'Pro', monthlyPrice: 99, yearlyPrice: 990 },
    ]
    res.json(plans)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get user subscription
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const { data: subscription, error } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', req.user.id)
      .single()

    if (error || !subscription) {
      return res.json({ plan: 'free', status: 'active' })
    }

    res.json(subscription)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Create checkout session
router.post('/checkout', authMiddleware, async (req, res) => {
  try {
    const { planId } = req.body
    const priceId = process.env[`STRIPE_${planId.toUpperCase()}_MONTHLY`]

    if (!priceId) {
      return res.status(400).json({ error: 'Invalid plan' })
    }

    const session = await subscriptionService.createCheckoutSession(
      req.user.id,
      priceId,
      req.user.email
    )

    res.json({ checkoutUrl: session.url })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Cancel subscription
router.post('/cancel', authMiddleware, async (req, res) => {
  try {
    await subscriptionService.cancelSubscription(req.user.id)
    res.json({ success: true })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Webhook for Stripe events
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature']
  let event

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, config.STRIPE_WEBHOOK_SECRET)
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`)
  }

  try {
    switch (event.type) {
      case 'customer.subscription.updated':
      case 'customer.subscription.created':
        await subscriptionService.handleSubscriptionUpdate(
          event.data.object.customer,
          event.data.object.status,
          event.data.object.items.data[0].price.id
        )
        break
      case 'customer.subscription.deleted':
        await subscriptionService.handleSubscriptionUpdate(
          event.data.object.customer,
          'cancelled',
          null
        )
        break
    }

    res.json({ received: true })
  } catch (error) {
    console.error('Webhook error:', error)
    res.status(500).json({ error: error.message })
  }
})

export default router
