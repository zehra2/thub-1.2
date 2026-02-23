'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Award, TrendingUp, Star, ArrowLeft, Loader2, Check, X } from 'lucide-react'

interface Subscription {
    currentTier: string
    subscription?: {
        status: string
        currentPeriodEnd: string
        cancelAtPeriodEnd: boolean
    }
}

const tierFeatures = {
    TIER_1_PREMIUM: {
        name: 'Premium',
        price: 99,
        icon: Award,
        color: 'yellow',
        features: [
            'Top placement in search results',
            'Unlimited leads per day',
            'Featured Pro badge',
            'Priority customer support',
            'Advanced analytics dashboard',
            'Custom profile branding',
        ]
    },
    TIER_2_PRO: {
        name: 'Professional',
        price: 49,
        icon: TrendingUp,
        color: 'purple',
        features: [
            'Higher search ranking',
            'Up to 20 leads per day',
            'Pro badge on profile',
            'Priority support',
            'Basic analytics',
        ]
    },
    TIER_3_STANDARD: {
        name: 'Standard',
        price: 0,
        icon: Star,
        color: 'gray',
        features: [
            'Basic listing',
            'Up to 5 leads per day',
            'Standard support',
        ]
    },
}

export default function UpgradePage() {
    const router = useRouter()
    const [subscription, setSubscription] = useState<Subscription | null>(null)
    const [loading, setLoading] = useState(true)
    const [upgrading, setUpgrading] = useState<string | null>(null)

    useEffect(() => {
        fetchSubscription()
    }, [])

    const fetchSubscription = async () => {
        try {
            const res = await fetch('/api/subscriptions/create')
            const data = await res.json()
            if (data.success) {
                setSubscription(data.data)
            }
        } catch (err) {
            console.error('Failed to fetch subscription:', err)
        } finally {
            setLoading(false)
        }
    }

    const handleUpgrade = async (tier: string) => {
        if (upgrading) return
        setUpgrading(tier)
        try {
            const res = await fetch('/api/subscriptions/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ tier }),
            })
            const data = await res.json()
            if (data.success && data.data.url) {
                window.location.href = data.data.url
            } else {
                alert(data.error || 'Failed to create checkout session')
            }
        } catch (err) {
            console.error('Upgrade failed:', err)
            alert('Failed to start upgrade process')
        } finally {
            setUpgrading(null)
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        )
    }

    const currentTier = subscription?.currentTier || 'TIER_3_STANDARD'

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
            <div className="max-w-5xl mx-auto px-4">
                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-8"
                >
                    <ArrowLeft className="w-5 h-5" /> Back to Dashboard
                </button>

                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">Upgrade Your Plan</h1>
                    <p className="text-xl text-gray-600">
                        Get more leads and grow your business with a Pro subscription
                    </p>
                </div>

                {/* Current Plan Banner */}
                <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <span className="text-gray-600">Current Plan:</span>
                            <span className="ml-2 font-bold text-gray-900">
                                {tierFeatures[currentTier as keyof typeof tierFeatures]?.name || 'Standard'}
                            </span>
                        </div>
                        {subscription?.subscription && (
                            <div className="text-sm text-gray-500">
                                Renews {new Date(subscription.subscription.currentPeriodEnd).toLocaleDateString()}
                            </div>
                        )}
                    </div>
                </div>

                {/* Pricing Cards */}
                <div className="grid md:grid-cols-3 gap-6">
                    {Object.entries(tierFeatures).map(([key, tier]) => {
                        const isCurrentTier = currentTier === key
                        const isHigherTier =
                            (currentTier === 'TIER_3_STANDARD' && key !== 'TIER_3_STANDARD') ||
                            (currentTier === 'TIER_2_PRO' && key === 'TIER_1_PREMIUM')
                        const Icon = tier.icon

                        return (
                            <div
                                key={key}
                                className={`relative bg-white rounded-2xl shadow-lg p-6 ${key === 'TIER_1_PREMIUM' ? 'ring-2 ring-yellow-400' : ''
                                    } ${isCurrentTier ? 'border-2 border-blue-500' : ''}`}
                            >
                                {key === 'TIER_1_PREMIUM' && (
                                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-yellow-400 to-yellow-500 text-white text-sm font-bold rounded-full">
                                        BEST VALUE
                                    </div>
                                )}

                                {isCurrentTier && (
                                    <div className="absolute -top-4 right-4 px-3 py-1 bg-blue-500 text-white text-xs font-bold rounded-full">
                                        CURRENT
                                    </div>
                                )}

                                <div className="text-center mb-6">
                                    <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4 ${tier.color === 'yellow' ? 'bg-yellow-100' :
                                            tier.color === 'purple' ? 'bg-purple-100' : 'bg-gray-100'
                                        }`}>
                                        <Icon className={`w-8 h-8 ${tier.color === 'yellow' ? 'text-yellow-600' :
                                                tier.color === 'purple' ? 'text-purple-600' : 'text-gray-600'
                                            }`} />
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900">{tier.name}</h3>
                                    <div className="mt-2">
                                        <span className="text-4xl font-bold text-gray-900">${tier.price}</span>
                                        {tier.price > 0 && <span className="text-gray-500">/month</span>}
                                    </div>
                                </div>

                                <ul className="space-y-3 mb-6">
                                    {tier.features.map((feature, idx) => (
                                        <li key={idx} className="flex items-center gap-2 text-gray-600">
                                            <Check className={`w-5 h-5 flex-shrink-0 ${tier.color === 'yellow' ? 'text-yellow-500' :
                                                    tier.color === 'purple' ? 'text-purple-500' : 'text-gray-400'
                                                }`} />
                                            {feature}
                                        </li>
                                    ))}
                                </ul>

                                {isCurrentTier ? (
                                    <button
                                        disabled
                                        className="w-full py-3 bg-gray-100 text-gray-500 rounded-lg font-medium cursor-not-allowed"
                                    >
                                        Current Plan
                                    </button>
                                ) : isHigherTier ? (
                                    <button
                                        onClick={() => handleUpgrade(key)}
                                        disabled={!!upgrading}
                                        className={`w-full py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${key === 'TIER_1_PREMIUM'
                                                ? 'bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-white'
                                                : 'bg-purple-600 hover:bg-purple-700 text-white'
                                            }`}
                                    >
                                        {upgrading === key ? (
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                        ) : (
                                            'Upgrade Now'
                                        )}
                                    </button>
                                ) : (
                                    <button
                                        disabled
                                        className="w-full py-3 bg-gray-100 text-gray-400 rounded-lg font-medium cursor-not-allowed"
                                    >
                                        {key === 'TIER_3_STANDARD' ? 'Free Plan' : 'Downgrade not available'}
                                    </button>
                                )}
                            </div>
                        )
                    })}
                </div>

                {/* FAQ */}
                <div className="mt-12 bg-white rounded-xl shadow-lg p-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Frequently Asked Questions</h2>
                    <div className="space-y-6">
                        <div>
                            <h3 className="font-semibold text-gray-900 mb-2">Can I cancel anytime?</h3>
                            <p className="text-gray-600">Yes, you can cancel your subscription at any time. You&apos;ll continue to have access until the end of your billing period.</p>
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900 mb-2">How does billing work?</h3>
                            <p className="text-gray-600">You&apos;ll be billed monthly on the same date you started your subscription. All payments are processed securely through Stripe.</p>
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900 mb-2">What happens if I upgrade mid-cycle?</h3>
                            <p className="text-gray-600">You&apos;ll be credited for the remaining time on your current plan and charged the prorated difference for your new plan.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
