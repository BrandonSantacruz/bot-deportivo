import supabase from '../services/supabase.js'

export const authMiddleware = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '')

    if (!token) {
      return res.status(401).json({ error: 'No token provided' })
    }

    const { data: { user }, error } = await supabase.auth.getUser(token)

    if (error || !user) {
      return res.status(401).json({ error: 'Invalid token' })
    }

    req.user = user
    next()
  } catch (error) {
    res.status(401).json({ error: 'Authentication failed' })
  }
}

export const adminMiddleware = async (req, res, next) => {
  if (!req.user?.email?.includes('admin')) {
    return res.status(403).json({ error: 'Admin access required' })
  }
  next()
}

export const premiumMiddleware = async (req, res, next) => {
  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('plan')
    .eq('user_id', req.user.id)
    .single()

  if (!subscription || subscription.plan === 'free') {
    return res.status(403).json({ error: 'Premium plan required' })
  }

  next()
}
