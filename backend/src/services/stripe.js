import Stripe from 'stripe'
import config from '../config.js'
import supabase from './supabase.js'

const stripe = new Stripe(config.STRIPE_SECRET_KEY)

export const subscriptionService = {
  // Create a Stripe customer
  createCustomer: async (userId, email) => {
    const customer = await stripe.customers.create({
      email,
      metadata: { userId }
    })

    await supabase
      .from('users')
      .update({ stripe_customer_id: customer.id })
      .eq('id', userId)

    return customer
  },

  // Create checkout session
  createCheckoutSession: async (userId, priceId, email) => {
    let customer = await stripe.customers.list({ email, limit: 1 })

    if (customer.data.length === 0) {
      customer = await stripe.customers.create({
        email,
        metadata: { userId }
      })
    } else {
      customer = customer.data[0]
    }

    const session = await stripe.checkout.sessions.create({
      customer: customer.id,
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${config.FRONTEND_URL}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${config.FRONTEND_URL}/pricing`,
    })

    return session
  },

  // Handle subscription update
  handleSubscriptionUpdate: async (customerId, status, priceId) => {
    const { data: user } = await supabase
      .from('users')
      .select()
      .eq('stripe_customer_id', customerId)
      .single()

    if (!user) return

    const plan = getPlanFromPrice(priceId)

    await supabase
      .from('subscriptions')
      .update({
        plan,
        status,
        updated_at: new Date()
      })
      .eq('user_id', user.id)
  },

  // Cancel subscription
  cancelSubscription: async (userId) => {
    const { data: user } = await supabase
      .from('users')
      .select('stripe_customer_id')
      .eq('id', userId)
      .single()

    if (!user?.stripe_customer_id) return

    const subscriptions = await stripe.subscriptions.list({
      customer: user.stripe_customer_id,
      limit: 1
    })

    if (subscriptions.data.length > 0) {
      await stripe.subscriptions.cancel(subscriptions.data[0].id)

      await supabase
        .from('subscriptions')
        .update({
          plan: 'free',
          status: 'cancelled'
        })
        .eq('user_id', userId)
    }
  }
}

function getPlanFromPrice(priceId) {
  // Map Stripe price IDs to plan names
  const priceMap = {
    [process.env.STRIPE_PREMIUM_MONTHLY]: 'premium',
    [process.env.STRIPE_PREMIUM_YEARLY]: 'premium',
    [process.env.STRIPE_PRO_MONTHLY]: 'pro',
    [process.env.STRIPE_PRO_YEARLY]: 'pro',
  }
  return priceMap[priceId] || 'free'
}
