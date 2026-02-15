import { create } from 'zustand'

export const useAuthStore = create((set) => ({
  user: null,
  subscription: null,
  loading: false,
  error: null,

  setUser: (user) => set({ user }),
  setSubscription: (subscription) => set({ subscription }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  logout: () => set({ user: null, subscription: null }),
}))
