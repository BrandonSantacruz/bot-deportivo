import React, { useState } from 'react'
import { adminApi } from '../services/api'

export default function AdminPanel() {
  const [tab, setTab] = useState('predictions')
  const [formData, setFormData] = useState({
    homeTeam: '',
    awayTeam: '',
    league: '',
    country: '',
    date: '',
    time: '',
    probability: 50,
    confidence: 50,
    risk: 'Medium',
    suggestedBet: '',
  })

  const handleAddPrediction = async (e) => {
    e.preventDefault()
    try {
      await adminApi.addPrediction(formData)
      alert('Prediction added successfully')
      setFormData({
        homeTeam: '',
        awayTeam: '',
        league: '',
        country: '',
        date: '',
        time: '',
        probability: 50,
        confidence: 50,
        risk: 'Medium',
        suggestedBet: '',
      })
    } catch (error) {
      alert('Error adding prediction')
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold mb-8">Admin Panel</h1>

      {/* Tabs */}
      <div className="flex gap-4 mb-8 border-b border-gray-700">
        {['predictions', 'users', 'revenue', 'matches'].map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 border-b-2 font-medium ${
              tab === t
                ? 'border-primary-500 text-primary-400'
                : 'border-transparent text-gray-400'
            }`}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* Predictions Tab */}
      {tab === 'predictions' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="card">
              <h2 className="text-2xl font-bold mb-6">Predictions</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-gray-700">
                    <tr>
                      <th className="pb-3">Match</th>
                      <th>Probability</th>
                      <th>Confidence</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* Mock data */}
                    {[1, 2, 3].map(i => (
                      <tr key={i} className="border-b border-gray-700">
                        <td className="py-3">Man City vs Arsenal</td>
                        <td>72%</td>
                        <td>85%</td>
                        <td><span className="badge-success">Active</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="card h-fit">
            <h3 className="text-xl font-bold mb-4">Quick Stats</h3>
            <div className="space-y-4">
              <div>
                <p className="text-gray-400 text-sm">Total Predictions</p>
                <p className="text-2xl font-bold">1,247</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Win Rate</p>
                <p className="text-2xl font-bold text-success">84%</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Users</p>
                <p className="text-2xl font-bold">8,432</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Prediction Form */}
      {tab === 'predictions' && (
        <div className="card mt-8 max-w-2xl">
          <h3 className="text-xl font-bold mb-6">Add Prediction</h3>
          <form onSubmit={handleAddPrediction} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Home Team"
                value={formData.homeTeam}
                onChange={(e) => setFormData({ ...formData, homeTeam: e.target.value })}
                required
              />
              <input
                type="text"
                placeholder="Away Team"
                value={formData.awayTeam}
                onChange={(e) => setFormData({ ...formData, awayTeam: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="League"
                value={formData.league}
                onChange={(e) => setFormData({ ...formData, league: e.target.value })}
                required
              />
              <input
                type="text"
                placeholder="Country"
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
              <input
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                required
              />
            </div>

            <input
              type="text"
              placeholder="Suggested Bet"
              value={formData.suggestedBet}
              onChange={(e) => setFormData({ ...formData, suggestedBet: e.target.value })}
              required
            />

            <div className="grid grid-cols-3 gap-4">
              <input
                type="number"
                placeholder="Probability %"
                min="0"
                max="100"
                value={formData.probability}
                onChange={(e) => setFormData({ ...formData, probability: e.target.value })}
              />
              <input
                type="number"
                placeholder="Confidence %"
                min="0"
                max="100"
                value={formData.confidence}
                onChange={(e) => setFormData({ ...formData, confidence: e.target.value })}
              />
              <select
                value={formData.risk}
                onChange={(e) => setFormData({ ...formData, risk: e.target.value })}
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>

            <button type="submit" className="w-full btn-primary py-3">Add Prediction</button>
          </form>
        </div>
      )}

      {/* Users Tab */}
      {tab === 'users' && (
        <div className="card">
          <h2 className="text-2xl font-bold mb-6">Users</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-700">
                <tr>
                  <th className="pb-3">Email</th>
                  <th>Plan</th>
                  <th>Joined</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3, 4, 5].map(i => (
                  <tr key={i} className="border-b border-gray-700">
                    <td className="py-3">user{i}@example.com</td>
                    <td>{i % 2 === 0 ? 'Premium' : 'Free'}</td>
                    <td>2024-01-{15 + i}</td>
                    <td><span className="badge-success">Active</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Revenue Tab */}
      {tab === 'revenue' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="card">
            <p className="text-gray-400 mb-2">Monthly Revenue</p>
            <p className="text-4xl font-bold">$24,500</p>
            <p className="text-success text-sm mt-2">↑ 12% from last month</p>
          </div>
          <div className="card">
            <p className="text-gray-400 mb-2">Annual Revenue (Projected)</p>
            <p className="text-4xl font-bold">$294,000</p>
            <p className="text-success text-sm mt-2">MRR: $24.5K</p>
          </div>
        </div>
      )}

      {/* Matches Tab */}
      {tab === 'matches' && (
        <div className="card">
          <h2 className="text-2xl font-bold mb-6">Upload Matches</h2>
          <div className="border-2 border-dashed border-gray-700 rounded-lg p-8 text-center cursor-pointer hover:border-primary-500">
            <p className="text-gray-400 mb-2">Drop CSV file here or click to upload</p>
            <input type="file" accept=".csv" className="hidden" />
          </div>
        </div>
      )}
    </div>
  )
}
