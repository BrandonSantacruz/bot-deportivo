import React from 'react'
import { Link } from 'react-router-dom'

export default function Landing() {
  return (
    <div>
      {/* Hero Section */}
      <section className="min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl sm:text-7xl font-bold mb-6 gradient-text">
            AI-Powered Sports Predictions
          </h1>
          <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
            Get daily AI predictions for football matches with confidence levels, probability analysis, and risk assessment. Make smarter betting decisions.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/signup" className="btn-primary text-lg px-8 py-3">
              Start Free Trial
            </Link>
            <Link to="/pricing" className="btn-secondary text-lg px-8 py-3">
              View Pricing
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-800 bg-opacity-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16 gradient-text">Why Choose PredictPro?</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="card text-center">
              <div className="text-4xl mb-4">🤖</div>
              <h3 className="text-xl font-semibold mb-4">Advanced AI</h3>
              <p className="text-gray-400">Machine learning models trained on historical match data, team form, and player statistics.</p>
            </div>

            <div className="card text-center">
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-xl font-semibold mb-4">Real-Time Updates</h3>
              <p className="text-gray-400">Daily predictions updated before each match with latest team news and injuries.</p>
            </div>

            <div className="card text-center">
              <div className="text-4xl mb-4">🎯</div>
              <h3 className="text-xl font-semibold mb-4">Accuracy Focused</h3>
              <p className="text-gray-400">Transparent win rates and detailed analysis for every prediction we make.</p>
            </div>

            <div className="card text-center">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-semibold mb-4">Detailed Analytics</h3>
              <p className="text-gray-400">Probability percentages, confidence levels, and risk assessments for informed decisions.</p>
            </div>

            <div className="card text-center">
              <div className="text-4xl mb-4">🌍</div>
              <h3 className="text-xl font-semibold mb-4">Global Coverage</h3>
              <p className="text-gray-400">Predictions from major leagues worldwide including Premier League, La Liga, and more.</p>
            </div>

            <div className="card text-center">
              <div className="text-4xl mb-4">🔔</div>
              <h3 className="text-xl font-semibold mb-4">Smart Alerts</h3>
              <p className="text-gray-400">Email notifications for high-confidence predictions and important match updates.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16 gradient-text">What Users Say</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: 'Alex Turner', role: 'Professional Bettor', text: 'PredictPro has increased my win rate significantly. The AI insights are incredibly accurate.' },
              { name: 'Sarah Johnson', role: 'Sports Enthusiast', text: 'Finally, a platform that makes sense of complex match data. Highly recommend!' },
              { name: 'Mike Chen', role: 'Casual Gambler', text: 'The confidence levels help me manage risk better. Great service!' },
            ].map((testimonial, i) => (
              <div key={i} className="card">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, j) => <span key={j}>⭐</span>)}
                </div>
                <p className="text-gray-300 mb-4 italic">"{testimonial.text}"</p>
                <p className="font-semibold">{testimonial.name}</p>
                <p className="text-sm text-gray-400">{testimonial.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-800 bg-opacity-50">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-8">Trusted by Thousands</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <div className="text-3xl font-bold text-primary-400">10K+</div>
              <p className="text-gray-400">Active Users</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary-400">85%</div>
              <p className="text-gray-400">Win Rate</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary-400">500+</div>
              <p className="text-gray-400">Matches/Week</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary-400">24/7</div>
              <p className="text-gray-400">Support</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center card bg-gradient-to-r from-primary-600 to-secondary-600">
          <h2 className="text-3xl font-bold mb-4">Ready to Transform Your Betting?</h2>
          <p className="text-lg mb-8 text-gray-100">Join thousands of users getting AI-powered predictions</p>
          <Link to="/signup" className="inline-block bg-white text-dark-900 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100">
            Start Your Free Trial Today
          </Link>
        </div>
      </section>
    </div>
  )
}
