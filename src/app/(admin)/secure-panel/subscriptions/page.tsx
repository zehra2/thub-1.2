'use client'

import { useState, useEffect } from 'react'
import {
    CreditCard, Star, Award, TrendingUp, Loader2,
    ChevronLeft, ChevronRight, DollarSign
} from 'lucide-react'

interface Subscription {
    id: string
    providerId: string
    tier: string
    status: string
    stripeSubscriptionId?: string
    currentPeriodStart?: string
    currentPeriodEnd?: string
    createdAt: string
    provider: {
        businessName: string
        user: { name: string; email: string }
    }
}

interface SubscriptionStats {
    totalRevenue: number
    monthlyRevenue: number
    premiumCount: number
    proCount: number
    standardCount: number
}

export default function AdminSubscriptionsPage() {
    const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
    const [stats, setStats] = useState<SubscriptionStats | null>(null)
    const [loading, setLoading] = useState(true)
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)

    useEffect(() => {
        fetchData()
    }, [page])

    const fetchData = async () => {
        setLoading(true)
        try {
            const [subsRes, statsRes] = await Promise.all([
                fetch(`/api/admin/subscriptions?page=${page}&limit=10`),
                fetch('/api/admin/subscriptions/stats'),
            ])

            const subsData = await subsRes.json()
            const statsData = await statsRes.json()

            if (subsData.success) {
                setSubscriptions(subsData.data.subscriptions)
                setTotalPages(subsData.data.totalPages)
            }
            if (statsData.success) {
                setStats(statsData.data)
            }
        } catch (err) {
            console.error('Failed to fetch subscriptions:', err)
        } finally {
            setLoading(false)
        }
    }

    const getTierIcon = (tier: string) => {
        switch (tier) {
            case 'TIER_1_PREMIUM':
                return <Award className="w-5 h-5 text-yellow-500" />
            case 'TIER_2_PRO':
                return <TrendingUp className="w-5 h-5 text-purple-500" />
            default:
                return <Star className="w-5 h-5 text-gray-400" />
        }
    }

    const getTierName = (tier: string) => {
        switch (tier) {
            case 'TIER_1_PREMIUM': return 'Premium'
            case 'TIER_2_PRO': return 'Professional'
            default: return 'Standard'
        }
    }

    const getTierPrice = (tier: string) => {
        switch (tier) {
            case 'TIER_1_PREMIUM': return '$99/mo'
            case 'TIER_2_PRO': return '$49/mo'
            default: return 'Free'
        }
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Subscriptions</h1>
                    <p className="text-gray-600">Manage Pro provider subscriptions</p>
                </div>
            </div>

            {/* Stats */}
            {stats && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                    <div className="bg-white rounded-xl shadow-lg p-6">
                        <DollarSign className="w-8 h-8 text-green-500 mb-2" />
                        <div className="text-2xl font-bold text-gray-900">${stats.totalRevenue.toLocaleString()}</div>
                        <div className="text-sm text-gray-600">Total Revenue</div>
                    </div>
                    <div className="bg-white rounded-xl shadow-lg p-6">
                        <CreditCard className="w-8 h-8 text-blue-500 mb-2" />
                        <div className="text-2xl font-bold text-gray-900">${stats.monthlyRevenue.toLocaleString()}</div>
                        <div className="text-sm text-gray-600">Monthly Revenue</div>
                    </div>
                    <div className="bg-white rounded-xl shadow-lg p-6">
                        <Award className="w-8 h-8 text-yellow-500 mb-2" />
                        <div className="text-2xl font-bold text-gray-900">{stats.premiumCount}</div>
                        <div className="text-sm text-gray-600">Premium Subscribers</div>
                    </div>
                    <div className="bg-white rounded-xl shadow-lg p-6">
                        <TrendingUp className="w-8 h-8 text-purple-500 mb-2" />
                        <div className="text-2xl font-bold text-gray-900">{stats.proCount}</div>
                        <div className="text-sm text-gray-600">Pro Subscribers</div>
                    </div>
                    <div className="bg-white rounded-xl shadow-lg p-6">
                        <Star className="w-8 h-8 text-gray-400 mb-2" />
                        <div className="text-2xl font-bold text-gray-900">{stats.standardCount}</div>
                        <div className="text-sm text-gray-600">Standard (Free)</div>
                    </div>
                </div>
            )}

            {/* Pricing Tiers Info */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Provider Tier Pricing</h2>
                <div className="grid md:grid-cols-3 gap-4">
                    <div className="border rounded-xl p-4 bg-gradient-to-br from-yellow-50 to-yellow-100">
                        <div className="flex items-center gap-2 mb-2">
                            <Award className="w-6 h-6 text-yellow-600" />
                            <span className="font-bold text-yellow-800">Premium</span>
                        </div>
                        <div className="text-2xl font-bold text-gray-900">$99/mo</div>
                        <ul className="mt-3 text-sm text-gray-600 space-y-1">
                            <li>✓ Priority in search results</li>
                            <li>✓ Unlimited leads</li>
                            <li>✓ Featured badge</li>
                            <li>✓ Dedicated support</li>
                        </ul>
                    </div>
                    <div className="border rounded-xl p-4 bg-gradient-to-br from-purple-50 to-purple-100">
                        <div className="flex items-center gap-2 mb-2">
                            <TrendingUp className="w-6 h-6 text-purple-600" />
                            <span className="font-bold text-purple-800">Professional</span>
                        </div>
                        <div className="text-2xl font-bold text-gray-900">$49/mo</div>
                        <ul className="mt-3 text-sm text-gray-600 space-y-1">
                            <li>✓ Higher search ranking</li>
                            <li>✓ More leads per day</li>
                            <li>✓ Pro badge</li>
                            <li>✓ Priority support</li>
                        </ul>
                    </div>
                    <div className="border rounded-xl p-4 bg-gray-50">
                        <div className="flex items-center gap-2 mb-2">
                            <Star className="w-6 h-6 text-gray-500" />
                            <span className="font-bold text-gray-800">Standard</span>
                        </div>
                        <div className="text-2xl font-bold text-gray-900">Free</div>
                        <ul className="mt-3 text-sm text-gray-600 space-y-1">
                            <li>✓ Basic listing</li>
                            <li>✓ Limited leads per day</li>
                            <li>✓ Standard support</li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Active Subscriptions */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="p-6 border-b">
                    <h2 className="text-lg font-bold text-gray-900">Active Paid Subscriptions</h2>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                    </div>
                ) : subscriptions.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                        No paid subscriptions yet
                    </div>
                ) : (
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Provider</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Tier</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Period</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Price</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {subscriptions.map((sub) => (
                                <tr key={sub.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4">
                                        <div>
                                            <div className="font-medium text-gray-900">{sub.provider.businessName}</div>
                                            <div className="text-sm text-gray-500">{sub.provider.user.email}</div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            {getTierIcon(sub.tier)}
                                            <span className="font-medium">{getTierName(sub.tier)}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded text-xs font-medium ${sub.status === 'active' ? 'bg-green-100 text-green-700' :
                                                sub.status === 'past_due' ? 'bg-yellow-100 text-yellow-700' :
                                                    'bg-gray-100 text-gray-700'
                                            }`}>
                                            {sub.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600">
                                        {sub.currentPeriodEnd
                                            ? `Renews ${new Date(sub.currentPeriodEnd).toLocaleDateString()}`
                                            : 'N/A'
                                        }
                                    </td>
                                    <td className="px-6 py-4 font-medium text-gray-900">
                                        {getTierPrice(sub.tier)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="px-6 py-4 border-t flex items-center justify-between">
                        <div className="text-sm text-gray-600">
                            Page {page} of {totalPages}
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className="p-2 border rounded-lg disabled:opacity-50 hover:bg-gray-50"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                            <button
                                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                disabled={page === totalPages}
                                className="p-2 border rounded-lg disabled:opacity-50 hover:bg-gray-50"
                            >
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
