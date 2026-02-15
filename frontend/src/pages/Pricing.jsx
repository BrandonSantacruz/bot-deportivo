import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { subscriptionsApi } from '../services/api'

export default function Pricing() {
  const navigate = useNavigate()
  const [billingCycle, setBillingCycle] = useState('monthly')
  const [loading, setLoading] = useState(false)

  const plans = [
    {
      name: 'Free',
      monthlyPrice: 0,
      yearlyPrice: 0,
      description: 'Get started with limited predictions',
      features: [
        '3 predictions per day',
        'Basic stats',
        'Email support',
        'Limited league coverage'
      ],
      cta: 'Get Started',
      highlight: false,
    },
    {
      name: 'Premium',
      monthlyPrice: 29,
      yearlyPrice: 290,
      description: 'Unlimited predictions and VIP access',
      features: [
        'Unlimited predictions',
        'Advanced analytics',
        'Priority email support',
        'All league coverage',
        'VIP predictions',
        'Email alerts',
        'Discord community'
      ],
      cta: 'Start Free Trial',
      highlight: true,
    },
    {
      name: 'Pro',
      monthlyPrice: 99,
      yearlyPrice: 990,
      description: 'For serious traders',
      features: [
        'Everything in Premium',
        'API access',
        'Custom models',
        'Live chat support',
        'Mobile app',
        'Historical data',
        'Webhooks'
      ],
      cta: 'Contact Sales',
      highlight: false,
    }
  ]

  const handleSelectPlan = async (planName) => {
    if (planName === 'Free') {
      navigate('/signup')
      return
    }

    setLoading(true)
    try {
      const planId = planName === 'Premium' ? 'premium' : 'pro'
      const { data } = await subscriptionsApi.createCheckout(planId)
      window.location.href = data.checkoutUrl
    } catch (error) {
      console.error('Error:', error)
      alert('Failed to process checkout. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      {/* Header */}
      <div className="text-center mb-16">
        <h1 className="text-5xl font-bold mb-4 gradient-text">Simple, Transparent Pricing</h1>
        <p className="text-xl text-gray-400 mb-8">Choose the plan that fits your needs</p>

        {/* Billing Toggle */}
        <div className="inline-flex bg-gray-800 rounded-lg p-1">
          <button
            onClick={() => setBillingCycle('monthly')}
            className={`px-6 py-2 rounded ${
              billingCycle === 'monthly'
                ? 'bg-primary-600 text-white'
                : 'text-gray-400'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingCycle('yearly')}
            className={`px-6 py-2 rounded ${
              billingCycle === 'yearly'
                ? 'bg-primary-600 text-white'
                : 'text-gray-400'
            }`}
          >
            Yearly <span className="text-xs bg-success text-white ml-2 px-2 py-1 rounded">Save 17%</span>
          </button>
        </div>
      </div>

      {/* Plans */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        {plans.map((plan, index) => {
          const price = billingCycle === 'monthly' ? plan.monthlyPrice : plan.yearlyPrice
          const period = billingCycle === 'monthly' ? '/mo' : '/yr'

          return (
            <div
              key={index}
              className={`card relative ${
                plan.highlight ? 'ring-2 ring-primary-500 transform md:scale-105' : ''
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-primary-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                    Most Popular
                  </span>
                </div>
              )}

              <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
              <p className="text-gray-400 text-sm mb-6">{plan.description}</p>

              <div className="mb-6">
                <span className="text-4xl font-bold">${price}</span>
                <span className="text-gray-400 text-sm ml-2">{period}</span>
                {plan.monthlyPrice > 0 && billingCycle === 'yearly' && (
                  <p className="text-xs text-success mt-2">Billed annually</p>
                )}
              </div>

              <button
                onClick={() => handleSelectPlan(plan.name)}
                disabled={loading}
                className={`w-full py-3 rounded-lg font-semibold mb-8 ${
                  plan.highlight
                    ? 'btn-primary'
                    : 'btn-secondary'
                }`}
              >
                {loading ? 'Processing...' : plan.cta}
              </button>

              <ul className="space-y-3">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="text-success text-lg mt-1">✓</span>
                    <span className="text-gray-300">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>

      {/* FAQ */}
      <div className="max-w-2xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {[
            {
              q: 'Can I cancel anytime?',
              a: 'Yes, you can cancel your subscription anytime from your account settings. No questions asked.'
            },
            {
              q: 'Is there a free trial?',
              a: 'Premium plans come with a 7-day free trial. No credit card required to start.'
            },
            {
              q: 'What payment methods do you accept?',
              a: 'We accept all major credit cards, Apple Pay, Google Pay, and bank transfers for Enterprise plans.'
            },
            {
              q: 'What happens to my data after cancellation?',
              a: 'Your data remains accessible in the Free plan. You can always upgrade or downgrade anytime.'
            }
          ].map((faq, i) => (
            <details key={i} className="card cursor-pointer group">
              <summary className="font-semibold text-lg flex items-center justify-between">
                {faq.q}
                <span className="text-gray-400 group-open:rotate-180 transition-transform">▼</span>
              </summary>
              <p className="text-gray-400 mt-4">{faq.a}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  )
}
