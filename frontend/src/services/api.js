import axios from 'axios'
import { supabase } from './supabase'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Add auth token to requests
api.interceptors.request.use(async (config) => {
  const { data: { session } } = await supabase.auth.getSession()
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`
  }
  return config
})

// Predictions API
export const predictionsApi = {
  getToday: () => api.get('/api/predictions/today'),
  getTomorrow: () => api.get('/api/predictions/tomorrow'),
  getWeekend: () => api.get('/api/predictions/weekend'),
  getByLeague: (league) => api.get(`/api/predictions/league/${league}`),
  getByCountry: (country) => api.get(`/api/predictions/country/${country}`),
}

// Subscriptions API
export const subscriptionsApi = {
  getPlans: () => api.get('/api/subscriptions/plans'),
  getUserSubscription: () => api.get('/api/subscriptions/me'),
  createCheckout: (planId) => api.post('/api/subscriptions/checkout', { planId }),
  cancelSubscription: () => api.post('/api/subscriptions/cancel'),
}

// User API
export const usersApi = {
  getProfile: () => api.get('/api/users/profile'),
  updateProfile: (data) => api.put('/api/users/profile', data),
  updatePassword: (password) => api.post('/api/users/password', { password }),
}

// Admin API
export const adminApi = {
  getUsers: () => api.get('/api/admin/users'),
  getRevenue: () => api.get('/api/admin/revenue'),
  getMetrics: () => api.get('/api/admin/metrics'),
  addPrediction: (data) => api.post('/api/admin/predictions', data),
  updatePrediction: (id, data) => api.put(`/api/admin/predictions/${id}`, data),
  deletePrediction: (id) => api.delete(`/api/admin/predictions/${id}`),
}

// Blog API
export const blogApi = {
  getPosts: (limit = 10, offset = 0) => api.get(`/api/blog?limit=${limit}&offset=${offset}`),
  getPost: (slug) => api.get(`/api/blog/${slug}`),
}

export default api
