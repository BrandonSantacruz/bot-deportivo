import React, { useState } from 'react'
import { usersApi } from '../services/api'
import { useAuthStore } from '../context/authContext'

export default function Profile() {
  const { user } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [tab, setTab] = useState('profile')
  const [formData, setFormData] = useState({
    fullName: 'John Doe',
    email: user?.email || '',
  })

  const handleUpdateProfile = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await usersApi.updateProfile(formData)
      alert('Profile updated successfully')
    } catch (error) {
      alert('Error updating profile')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold mb-8">Account Settings</h1>

      {/* Tabs */}
      <div className="flex gap-4 mb-8 border-b border-gray-700">
        {['profile', 'subscription', 'preferences', 'security'].map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 border-b-2 font-medium ${
              tab === t
                ? 'border-primary-500 text-primary-400'
                : 'border-transparent text-gray-400 hover:text-gray-300'
            }`}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {tab === 'profile' && (
        <div className="card max-w-2xl">
          <form onSubmit={handleUpdateProfile} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Full Name</label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input
                type="email"
                value={formData.email}
                disabled
                className="opacity-50 cursor-not-allowed"
              />
              <p className="text-xs text-gray-400 mt-2">Contact support to change email</p>
            </div>

            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {/* Subscription Tab */}
      {tab === 'subscription' && (
        <div className="card max-w-2xl">
          <div className="space-y-6">
            <div>
              <p className="text-sm text-gray-400 mb-2">Current Plan</p>
              <p className="text-2xl font-bold">Premium</p>
              <p className="text-gray-400 text-sm mt-1">$29/month</p>
            </div>

            <div>
              <p className="text-sm text-gray-400 mb-2">Next Billing Date</p>
              <p className="text-lg font-semibold">March 14, 2024</p>
            </div>

            <div className="pt-6 border-t border-gray-700">
              <button className="btn-secondary">Upgrade Plan</button>
              <button className="btn-secondary ml-4">Manage Billing</button>
            </div>

            <div className="pt-6 border-t border-gray-700">
              <button className="text-danger hover:text-danger opacity-70">
                Cancel Subscription
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preferences Tab */}
      {tab === 'preferences' && (
        <div className="card max-w-2xl space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Email Notifications</p>
              <p className="text-sm text-gray-400">Daily picks and alerts</p>
            </div>
            <input type="checkbox" defaultChecked className="w-5 h-5" />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">High Confidence Alerts</p>
              <p className="text-sm text-gray-400">Only for predictions 80%+</p>
            </div>
            <input type="checkbox" defaultChecked className="w-5 h-5" />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Weekly Summary</p>
              <p className="text-sm text-gray-400">Performance review</p>
            </div>
            <input type="checkbox" className="w-5 h-5" />
          </div>
        </div>
      )}

      {/* Security Tab */}
      {tab === 'security' && (
        <div className="card max-w-2xl space-y-6">
          <div>
            <h3 className="font-semibold mb-4">Change Password</h3>
            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Current Password</label>
                <input type="password" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">New Password</label>
                <input type="password" />
              </div>
              <button type="submit" className="btn-primary">Update Password</button>
            </form>
          </div>

          <div className="pt-6 border-t border-gray-700">
            <h3 className="font-semibold mb-4">Active Sessions</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-gray-900 p-4 rounded">
                <div>
                  <p className="font-medium">Mac Safari</p>
                  <p className="text-sm text-gray-400">Last active: Today</p>
                </div>
                <button className="text-danger hover:text-danger opacity-70">Sign Out</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
