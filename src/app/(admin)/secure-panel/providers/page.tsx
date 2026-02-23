'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import {
    Search, MoreVertical, CheckCircle, XCircle, Star,
    Loader2, ChevronLeft, ChevronRight, TrendingUp, Award
} from 'lucide-react'

interface Provider {
    id: string
    businessName: string
    headline: string
    status: string
    verificationStatus: string
    tier: string
    avgRating: number
    totalReviews: number
    totalJobsCompleted: number
    totalEarnings: number
    createdAt: string
    user: {
        name: string
        email: string
    }
    _count: {
        quotes: number
        bookings: number
    }
}

export default function AdminProvidersPage() {
    const searchParams = useSearchParams()
    const [providers, setProviders] = useState<Provider[]>([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'all')
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [actionProviderId, setActionProviderId] = useState<string | null>(null)

    useEffect(() => {
        fetchProviders()
    }, [page, search, statusFilter])

    const fetchProviders = async () => {
        setLoading(true)
        try {
            const params = new URLSearchParams({ page: String(page), limit: '10' })
            if (search) params.set('search', search)
            if (statusFilter !== 'all') params.set('status', statusFilter)

            const res = await fetch(`/api/admin/providers?${params}`)
            const data = await res.json()
            if (data.success) {
                setProviders(data.data.providers)
                setTotalPages(data.data.totalPages)
            }
        } catch (err) {
            console.error('Failed to fetch providers:', err)
        } finally {
            setLoading(false)
        }
    }

    const handleAction = async (providerId: string, action: string, tier?: string) => {
        try {
            const res = await fetch('/api/admin/providers', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ providerId, action, tier }),
            })
            const data = await res.json()
            if (data.success) {
                fetchProviders()
                setActionProviderId(null)
            }
        } catch (err) {
            console.error('Action failed:', err)
        }
    }

    const getTierBadge = (tier: string) => {
        switch (tier) {
            case 'TIER_1_PREMIUM':
                return <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded text-xs font-bold">PREMIUM</span>
            case 'TIER_2_PRO':
                return <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs font-bold">PRO</span>
            default:
                return <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-bold">STANDARD</span>
        }
    }

    const getStatusBadge = (provider: Provider) => {
        if (provider.verificationStatus === 'pending') {
            return <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded text-xs font-medium">Pending</span>
        }
        if (provider.status === 'active') {
            return <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">Active</span>
        }
        if (provider.status === 'suspended') {
            return <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs font-medium">Suspended</span>
        }
        return <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-medium">{provider.status}</span>
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Providers</h1>
                    <p className="text-gray-600">Manage service providers and their tiers</p>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
                <div className="flex gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Search by business name or email..."
                            value={search}
                            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
                        className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="all">All Status</option>
                        <option value="pending">Pending Approval</option>
                        <option value="active">Active</option>
                        <option value="suspended">Suspended</option>
                    </select>
                </div>
            </div>

            {/* Providers Table */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                    </div>
                ) : (
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Provider</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Tier</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Stats</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Earnings</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {providers.map((provider) => (
                                <tr key={provider.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4">
                                        <div>
                                            <div className="font-medium text-gray-900">{provider.businessName || 'Unnamed'}</div>
                                            <div className="text-sm text-gray-500">{provider.user?.email}</div>
                                            {provider.headline && (
                                                <div className="text-xs text-gray-400 mt-1 truncate max-w-[200px]">{provider.headline}</div>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {getStatusBadge(provider)}
                                    </td>
                                    <td className="px-6 py-4">
                                        {getTierBadge(provider.tier)}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm">
                                            <div className="flex items-center gap-1 text-yellow-600">
                                                <Star className="w-4 h-4 fill-yellow-500" />
                                                {provider.avgRating > 0 ? provider.avgRating.toFixed(1) : 'N/A'} ({provider.totalReviews})
                                            </div>
                                            <div className="text-gray-500">
                                                {provider.totalJobsCompleted} jobs • {provider._count.quotes} quotes
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 font-medium text-green-600">
                                        ${(provider.totalEarnings || 0).toLocaleString()}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="relative">
                                            <button
                                                onClick={() => setActionProviderId(actionProviderId === provider.id ? null : provider.id)}
                                                className="p-2 hover:bg-gray-100 rounded-lg"
                                            >
                                                <MoreVertical className="w-5 h-5 text-gray-500" />
                                            </button>

                                            {actionProviderId === provider.id && (
                                                <div className="absolute right-0 top-full mt-1 w-56 bg-white rounded-lg shadow-xl border z-10">
                                                    {provider.verificationStatus === 'pending' && (
                                                        <>
                                                            <button
                                                                onClick={() => handleAction(provider.id, 'approve')}
                                                                className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 text-green-600"
                                                            >
                                                                <CheckCircle className="w-4 h-4" /> Approve Provider
                                                            </button>
                                                            <button
                                                                onClick={() => handleAction(provider.id, 'reject')}
                                                                className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 text-red-600"
                                                            >
                                                                <XCircle className="w-4 h-4" /> Reject Provider
                                                            </button>
                                                        </>
                                                    )}
                                                    {provider.status === 'active' && (
                                                        <button
                                                            onClick={() => handleAction(provider.id, 'suspend')}
                                                            className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 text-red-600"
                                                        >
                                                            <XCircle className="w-4 h-4" /> Suspend Provider
                                                        </button>
                                                    )}
                                                    {provider.status === 'suspended' && (
                                                        <button
                                                            onClick={() => handleAction(provider.id, 'activate')}
                                                            className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 text-green-600"
                                                        >
                                                            <CheckCircle className="w-4 h-4" /> Reactivate Provider
                                                        </button>
                                                    )}
                                                    <div className="border-t my-1" />
                                                    <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase">Change Tier</div>
                                                    <button
                                                        onClick={() => handleAction(provider.id, 'changeTier', 'TIER_1_PREMIUM')}
                                                        className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
                                                    >
                                                        <Award className="w-4 h-4 text-yellow-500" /> Set Premium
                                                    </button>
                                                    <button
                                                        onClick={() => handleAction(provider.id, 'changeTier', 'TIER_2_PRO')}
                                                        className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
                                                    >
                                                        <TrendingUp className="w-4 h-4 text-purple-500" /> Set Pro
                                                    </button>
                                                    <button
                                                        onClick={() => handleAction(provider.id, 'changeTier', 'TIER_3_STANDARD')}
                                                        className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
                                                    >
                                                        <span className="w-4 h-4 text-gray-500">○</span> Set Standard
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}

                {/* Pagination */}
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
            </div>
        </div>
    )
}
