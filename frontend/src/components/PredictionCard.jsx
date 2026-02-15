import React, { useState, useEffect } from 'react'

export default function PredictionCard({ match }) {
  const getConfidenceColor = (confidence) => {
    if (confidence >= 75) return 'bg-success bg-opacity-20 text-success'
    if (confidence >= 50) return 'bg-warning bg-opacity-20 text-warning'
    return 'bg-danger bg-opacity-20 text-danger'
  }

  const getRiskColor = (risk) => {
    if (risk === 'Low') return 'bg-success bg-opacity-20 text-success'
    if (risk === 'Medium') return 'bg-warning bg-opacity-20 text-warning'
    return 'bg-danger bg-opacity-20 text-danger'
  }

  return (
    <div className="card hover:bg-gray-750 transform hover:scale-105">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold">{match.homeTeam} vs {match.awayTeam}</h3>
          <p className="text-sm text-gray-400">{match.league} • {match.country}</p>
          <p className="text-xs text-gray-500 mt-1">{match.date} • {match.time}</p>
        </div>
        <span className="text-2xl">{match.homeTeamEmoji}</span>
      </div>

      <div className="space-y-3">
        <div className="bg-gray-900 p-3 rounded">
          <p className="text-sm text-gray-400 mb-1">Suggested Bet</p>
          <p className="text-lg font-semibold text-primary-400">{match.suggestedBet}</p>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="bg-gray-900 p-2 rounded text-center">
            <p className="text-xs text-gray-400">Probability</p>
            <p className={`text-lg font-bold ${getConfidenceColor(match.probability)}`}>
              {match.probability}%
            </p>
          </div>
          <div className="bg-gray-900 p-2 rounded text-center">
            <p className="text-xs text-gray-400">Confidence</p>
            <p className={`text-sm font-bold ${getConfidenceColor(match.confidence)}`}>
              {match.confidence}%
            </p>
          </div>
          <div className="bg-gray-900 p-2 rounded text-center">
            <p className="text-xs text-gray-400">Risk</p>
            <p className={`text-sm font-bold ${getRiskColor(match.risk)}`}>
              {match.risk}
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-gray-700">
          <details className="cursor-pointer">
            <summary className="text-sm text-primary-400 hover:text-primary-300">Analysis</summary>
            <p className="text-xs text-gray-400 mt-2">{match.analysis}</p>
          </details>
        </div>
      </div>
    </div>
  )
}
