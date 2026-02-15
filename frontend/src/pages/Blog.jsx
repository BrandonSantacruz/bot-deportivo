import React, { useState, useEffect } from 'react'
import { blogApi } from '../services/api'

export default function Blog() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const { data } = await blogApi.getPosts()
        setPosts(data)
      } catch (error) {
        console.error('Error fetching posts:', error)
      } finally {
        setLoading(false)
      }
    }

    // For now, use mock data
    setPosts([
      {
        id: 1,
        slug: 'how-to-bet-smart',
        title: 'How to Bet Smart: Advanced Betting Strategies',
        excerpt: 'Learn proven strategies used by professional bettors to maximize wins and minimize losses.',
        date: '2024-02-10',
        author: 'Alex Turner',
        image: '📊',
        category: 'Strategy'
      },
      {
        id: 2,
        slug: 'ai-predictions-explained',
        title: 'Understanding AI-Powered Predictions',
        excerpt: 'Deep dive into how machine learning models predict sports outcomes with accuracy.',
        date: '2024-02-05',
        author: 'Sarah Johnson',
        image: '🤖',
        category: 'AI'
      },
      {
        id: 3,
        slug: 'football-analysis-101',
        title: 'Football Match Analysis 101',
        excerpt: 'Master the art of analyzing teams, players, and match conditions for better predictions.',
        date: '2024-01-30',
        author: 'Mike Chen',
        image: '⚽',
        category: 'Football'
      },
    ])
    setLoading(false)
  }, [])

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-16">
        <h1 className="text-5xl font-bold mb-4 gradient-text">Blog</h1>
        <p className="text-xl text-gray-400">Betting strategies, AI insights, and sports analysis</p>
      </div>

      {/* Featured Post */}
      {posts.length > 0 && (
        <div className="card mb-16 lg:flex gap-8">
          <div className="text-6xl mb-4 lg:mb-0 flex-shrink-0">{posts[0].image}</div>
          <div>
            <span className="text-primary-400 text-sm font-semibold">{posts[0].category}</span>
            <h2 className="text-3xl font-bold my-2">{posts[0].title}</h2>
            <p className="text-gray-400 mb-4">{posts[0].excerpt}</p>
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-500">
                <span>{posts[0].author}</span>
                <span className="mx-2">•</span>
                <span>{posts[0].date}</span>
              </div>
              <a href={`/blog/${posts[0].slug}`} className="text-primary-400 hover:text-primary-300">
                Read More →
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Posts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {posts.slice(1).map(post => (
          <div key={post.id} className="card hover:bg-gray-750 group cursor-pointer">
            <div className="text-5xl mb-4">{post.image}</div>
            <span className="text-primary-400 text-xs font-semibold">{post.category}</span>
            <h3 className="text-xl font-bold my-3 group-hover:text-primary-400">{post.title}</h3>
            <p className="text-gray-400 mb-4">{post.excerpt}</p>
            <div className="text-sm text-gray-500">
              <span>{post.author}</span>
              <span className="mx-2">•</span>
              <span>{post.date}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Newsletter */}
      <div className="card mt-16 bg-gradient-to-r from-primary-600 to-secondary-600 text-center">
        <h2 className="text-2xl font-bold mb-4">Get Weekly Tips</h2>
        <p className="text-gray-100 mb-6">Subscribe to receive betting strategies and AI insights</p>
        <div className="flex gap-2 max-w-md mx-auto">
          <input
            type="email"
            placeholder="your@email.com"
            className="flex-1 bg-white text-dark-900"
          />
          <button className="bg-white text-dark-900 px-6 py-2 rounded-lg font-semibold hover:bg-gray-100">
            Subscribe
          </button>
        </div>
      </div>
    </div>
  )
}
