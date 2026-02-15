import supabase from './supabase.js'

export const predictionService = {
  // Generate mock predictions based on AI model
  generatePredictions: async (matchData) => {
    // This will be replaced with real ML model API
    // For now, generating mock predictions

    const predictions = {
      probability: Math.floor(Math.random() * (90 - 50 + 1)) + 50,
      confidence: Math.floor(Math.random() * (95 - 65 + 1)) + 65,
      risk: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)],
      suggestedBet: ['Over 2.5 Goals', 'Home Win', 'Away Win', 'Draw', 'Both Teams To Score'][
        Math.floor(Math.random() * 5)
      ],
      analysis: 'AI analysis based on team form, historical data, player injuries, and match conditions.'
    }

    return predictions
  },

  // Get daily predictions
  getDailyPredictions: async (date, limit = 100) => {
    const { data, error } = await supabase
      .from('predictions')
      .select('*')
      .eq('date', date)
      .order('confidence', { ascending: false })
      .limit(limit)

    if (error) throw error
    return data
  },

  // Get predictions by league
  getPredictionsByLeague: async (league, limit = 50) => {
    const { data, error } = await supabase
      .from('predictions')
      .select('*')
      .eq('league', league)
      .order('date')
      .limit(limit)

    if (error) throw error
    return data
  },

  // Add prediction (admin)
  addPrediction: async (predictionData) => {
    const { data, error } = await supabase
      .from('predictions')
      .insert([predictionData])
      .select()

    if (error) throw error
    return data[0]
  },

  // Update prediction (admin)
  updatePrediction: async (id, predictionData) => {
    const { data, error } = await supabase
      .from('predictions')
      .update(predictionData)
      .eq('id', id)
      .select()

    if (error) throw error
    return data[0]
  },

  // Delete prediction (admin)
  deletePrediction: async (id) => {
    const { error } = await supabase
      .from('predictions')
      .delete()
      .eq('id', id)

    if (error) throw error
    return true
  }
}
