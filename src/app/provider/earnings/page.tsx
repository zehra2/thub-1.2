'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ChevronLeft, DollarSign, TrendingUp, TrendingDown, Clock, CheckCircle, Loader2, Calendar, ArrowUpRight } from 'lucide-react'

interface EarningsData {
    totalEarnings: number
    pendingPayouts: number
    thisMonthEarnings: number
    lastMonthEarnings: number
    completedJobs: number
    transactions: any[]
    monthlyData: { month: string; earnings: number }[]
}

export default function EarningsPage() {
    const [data, setData] = useState<EarningsData | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetch('/api/provider/earnings')
            .then(res => res.json())
            .then(result => {
                if (result.success) {
                    setData(result.data)
                }
            })
            .finally(() => setLoading(false))
    }, [])

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        )
    }

    if (!data) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-gray-600">Failed to load earnings data</p>
                </div>
            </div>
        )
    }

    const monthlyGrowth = data.lastMonthEarnings > 0
        ? ((data.thisMonthEarnings - data.lastMonthEarnings) / data.lastMonthEarnings) * 100
        : 0

    const maxMonthlyEarning = Math.max(...data.monthlyData.map(m => m.earnings), 1)

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex items-center gap-4 mb-8">
                    <Link href="/provider/dashboard" className="p-2 hover:bg-gray-200 rounded-full">
                        <ChevronLeft className="w-6 h-6 text-gray-600" />
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Earnings & Financials</h1>
                        <p className="text-gray-600">Track your income and payment history</p>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {/* Total Earnings */}
                    <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-lg p-6 text-white">
                        <div className="flex items-center justify-between mb-2">
                            <DollarSign className="w-8 h-8 opacity-80" />
                            <div className="text-xs font-medium bg-white/20 px-2 py-1 rounded">All Time</div>
                        </div>
                        <div className="text-3xl font-bold mb-1">${data.totalEarnings.toFixed(2)}</div>
                        <div className="text-green-100 text-sm">Total Earnings</div>
                    </div>

                    {/* This Month */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between mb-2">
                            <Calendar className="w-8 h-8 text-blue-600" />
                            {monthlyGrowth !== 0 && (
                                <div className={`flex items-center gap-1 text-sm font-medium ${monthlyGrowth > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {monthlyGrowth > 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                                    {Math.abs(monthlyGrowth).toFixed(1)}%
                                </div>
                            )}
                        </div>
                        <div className="text-2xl font-bold text-gray-900 mb-1">${data.thisMonthEarnings.toFixed(2)}</div>
                        <div className="text-gray-600 text-sm">This Month</div>
                    </div>

                    {/* Pending Payouts */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between mb-2">
                            <Clock className="w-8 h-8 text-orange-600" />
                        </div>
                        <div className="text-2xl font-bold text-gray-900 mb-1">${data.pendingPayouts.toFixed(2)}</div>
                        <div className="text-gray-600 text-sm">Pending Payouts</div>
                    </div>

                    {/* Completed Jobs */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between mb-2">
                            <CheckCircle className="w-8 h-8 text-green-600" />
                        </div>
                        <div className="text-2xl font-bold text-gray-900 mb-1">{data.completedJobs}</div>
                        <div className="text-gray-600 text-sm">Completed Jobs</div>
                    </div>
                </div>

                {/* Monthly Earnings Chart */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Monthly Earnings (Last 6 Months)</h2>

                    <div className="space-y-4">
                        {data.monthlyData.map((month, idx) => (
                            <div key={idx}>
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-sm font-medium text-gray-700">{month.month}</span>
                                    <span className="text-sm font-bold text-gray-900">${month.earnings.toFixed(2)}</span>
                                </div>
                                <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                                    <div
                                        className="bg-gradient-to-r from-blue-500 to-blue-600 h-full rounded-full transition-all duration-500"
                                        style={{ width: `${(month.earnings / maxMonthlyEarning) * 100}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Recent Transactions */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold text-gray-900">Recent Transactions</h2>
                        <Link href="/provider/bookings" className="text-blue-600 text-sm font-medium hover:underline flex items-center gap-1">
                            View All <ArrowUpRight className="w-4 h-4" />
                        </Link>
                    </div>

                    {data.transactions.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            <DollarSign className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                            <p>No transactions yet</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {data.transactions.map((tx) => (
                                <div key={tx.id} className="flex justify-between items-center p-4 bg-gray-50 rounded-xl border border-gray-100 hover:bg-gray-100 transition-colors">
                                    <div>
                                        <div className="font-semibold text-gray-900">
                                            {tx.booking?.serviceRequest?.title || 'Service Payment'}
                                        </div>
                                        <div className="text-sm text-gray-600">
                                            {tx.booking?.user?.name || 'Customer'} • {new Date(tx.createdAt).toLocaleDateString()}
                                        </div>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className={`text-xs px-2 py-0.5 rounded font-medium ${tx.status === 'PAID' ? 'bg-green-100 text-green-700' :
                                                    tx.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                                                        'bg-gray-100 text-gray-700'
                                                }`}>
                                                {tx.status}
                                            </span>
                                            <span className="text-xs text-gray-500">{tx.type}</span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-lg font-bold text-gray-900">
                                            ${tx.providerEarnings.toFixed(2)}
                                        </div>
                                        <div className="text-xs text-gray-500">
                                            Fee: ${tx.platformFee.toFixed(2)}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Info Banner */}
                <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
                    <h3 className="font-semibold text-blue-900 mb-2">💡 Payment Information</h3>
                    <ul className="text-sm text-blue-800 space-y-1">
                        <li>• Payouts are processed weekly for completed jobs</li>
                        <li>• Platform fee is deducted automatically from each payment</li>
                        <li>• Funds are transferred to your connected bank account</li>
                    </ul>
                </div>
            </div>
        </div>
    )
}
