import React, { useState, useEffect } from 'react'
import PredictionCard from '../components/PredictionCard'
import { useAuthStore } from '../context/authContext'

// Mock data - replace with real API calls
const mockPredictions = [
  {
    id: 1,
    homeTeam: 'Manchester City',
    awayTeam: 'Arsenal',
    homeTeamEmoji: '🔵',
    league: 'Premier League',
    country: 'England',
    date: '2024-02-14',
    time: '20:00',
    suggestedBet: 'Over 2.5 Goals',
    probability: 72,
    confidence: 85,
    risk: 'Low',
    analysis: 'Strong attacking form. Arsenal defense has been vulnerable recently. Expected high-scoring match.'
  },
  {
    id: 2,
    homeTeam: 'Real Madrid',
    awayTeam: 'Barcelona',
    homeTeamEmoji: '⚪',
    league: 'La Liga',
    country: 'Spain',
    date: '2024-02-14',
    time: '21:00',
    suggestedBet: 'Home Win',
    probability: 65,
    confidence: 78,
    risk: 'Medium',
    analysis: 'Madrid in better form. Barcelona missing key players due to injury. Tactical advantage favors hosts.'
  },
  {
    id: 3,
    homeTeam: 'Bayern Munich',
    awayTeam: 'Borussia Dortmund',
    homeTeamEmoji: '❤️',
    league: 'Bundesliga',
    country: 'Germany',
    date: '2024-02-14',
    time: '19:30',
    suggestedBet: 'Both Teams To Score',
    probability: 78,
    confidence: 82,
    risk: 'Low',
    analysis: 'Historic rivalry ensures competitive match. Both teams have strong offensive capabilities.'
  },
  {
    id: 4,
    homeTeam: 'PSG',
    awayTeam: 'Marseille',
    homeTeamEmoji: '🔴',
    league: 'Ligue 1',
    country: 'France',
    date: '2024-02-15',
    time: '20:00',
    suggestedBet: 'Home Win',
    probability: 82,
    confidence: 90,
    risk: 'Low',
    analysis: 'PSG far superior. Home advantage. Marseille struggling this season.'
  },
  {
    id: 5,
    homeTeam: 'Liverpool',
    awayTeam: 'Manchester United',
    homeTeamEmoji: '❤️',
    league: 'Premier League',
    country: 'England',
    date: '2024-02-16',
    time: '20:00',
    suggestedBet: 'Draw',
    probability: 48,
    confidence: 72,
    risk: 'Medium',
    analysis: 'Derby match tends to be tightly contested. Both teams evenly matched currently.'
  },
]

export default function Dashboard() {
  const { user, subscription } = useAuthStore()
  const [activeTab, setActiveTab] = useState('today')
  const [selectedLeague, setSelectedLeague] = useState('all')
  const [predictions, setPredictions] = useState(mockPredictions)
  const [loading, setLoading] = useState(false)

  const leagues = ['all', 'Premier League', 'La Liga', 'Bundesliga', 'Ligue 1', 'Serie A']

  const getFilteredPredictions = () => {
    let filtered = predictions

    if (selectedLeague !== 'all') {
      filtered = filtered.filter(p => p.league === selectedLeague)
    }

    if (activeTab === 'today') {
      filtered = filtered.filter(p => p.date === '2024-02-14')
    } else if (activeTab === 'tomorrow') {
      filtered = filtered.filter(p => p.date === '2024-02-15')
    } else if (activeTab === 'weekend') {
      filtered = filtered.filter(p => p.date === '2024-02-16')
    }

    return filtered
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
        <p className="text-gray-400">
          {subscription?.plan === 'premium' ? (
            <>Premium Member • Full Access to All Predictions</>
          ) : (
            <>Free Plan • Limited to 3 Predictions Daily</>
          )}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="card text-center">
          <p className="text-gray-400 mb-2">Win Rate</p>
          <p className="text-3xl font-bold text-success">84%</p>
        </div>
        <div className="card text-center">
          <p className="text-gray-400 mb-2">Total Predictions</p>
          <p className="text-3xl font-bold text-primary-400">1,247</p>
        </div>
        <div className="card text-center">
          <p className="text-gray-400 mb-2">This Week</p>
          <p className="text-3xl font-bold text-secondary-400">42</p>
        </div>
        <div className="card text-center">
          <p className="text-gray-400 mb-2">Avg Confidence</p>
          <p className="text-3xl font-bold text-warning">78%</p>
        </div>
      </div>

      {/* Tabs and Filters */}
      <div className="mb-8 space-y-4">
        <div className="flex gap-4 overflow-x-auto pb-2">
          {['today', 'tomorrow', 'weekend'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2 rounded-lg font-medium whitespace-nowrap ${
                activeTab === tab
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Filter by League</label>
          <select
            value={selectedLeague}
            onChange={(e) => setSelectedLeague(e.target.value)}
            className="w-full md:w-64"
          >
            {leagues.map(league => (
              <option key={league} value={league}>
                {league === 'all' ? 'All Leagues' : league}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Predictions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {getFilteredPredictions().length > 0 ? (
          getFilteredPredictions().map(match => (
            <PredictionCard key={match.id} match={match} />
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <p className="text-gray-400 text-lg">No predictions found for the selected filters</p>
          </div>
        )}
      </div>
    </div>
  )
}
