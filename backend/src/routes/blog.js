import express from 'express'

const router = express.Router()

// Get blog posts
router.get('/', async (req, res) => {
  try {
    const limit = req.query.limit || 10
    const offset = req.query.offset || 0

    // Mock blog posts
    const posts = [
      {
        id: 1,
        slug: 'how-to-bet-smart',
        title: 'How to Bet Smart: Advanced Betting Strategies',
        excerpt: 'Learn proven strategies used by professional bettors.',
        content: 'Full content here...',
        date: '2024-02-10',
        author: 'Alex Turner',
        category: 'Strategy'
      },
      {
        id: 2,
        slug: 'ai-predictions-explained',
        title: 'Understanding AI-Powered Predictions',
        excerpt: 'Deep dive into how machine learning predicts outcomes.',
        content: 'Full content here...',
        date: '2024-02-05',
        author: 'Sarah Johnson',
        category: 'AI'
      },
    ]

    res.json(posts.slice(offset, offset + limit))
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get single blog post
router.get('/:slug', async (req, res) => {
  try {
    const post = {
      slug: req.params.slug,
      title: 'Blog Post Title',
      content: 'Full blog post content...',
      date: '2024-02-10',
      author: 'Alex Turner'
    }

    res.json(post)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

export default router
