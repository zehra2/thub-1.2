'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ChevronLeft, TrendingUp, Clock, Target, Star, Eye, Zap, Award, Loader2, Users, MessageSquare } from 'lucide-react'

interface AnalyticsData {
    avgResponseTime: string
    conversionRate: string
    responseRate: string
    avgRating: string
    totalReviews: number
    profileViews: number
    recentActivity: {
        leads: number
        quotes: number
        bookings: number
    }
    trends: {
        quotesThisMonth: number
        bookingsThisMonth: number
        leadsThisMonth: number
    }
}

export default function AnalyticsPage() {
    const [data, setData] = useState<AnalyticsData | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetch('/api/provider/analytics')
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
                    <p className="text-gray-600">Failed to load analytics data</p>
                </div>
            </div>
        )
    }

    const getPerformanceLevel = (rate: number) => {
        if (rate >= 80) return { label: 'Excellent', color: 'text-green-600', bg: 'bg-green-50', ring: 'ring-green-200' }
        if (rate >= 60) return { label: 'Good', color: 'text-blue-600', bg: 'bg-blue-50', ring: 'ring-blue-200' }
        if (rate >= 40) return { label: 'Average', color: 'text-yellow-600', bg: 'bg-yellow-50', ring: 'ring-yellow-200' }
        return { label: 'Needs Improvement', color: 'text-red-600', bg: 'bg-red-50', ring: 'ring-red-200' }
    }

    const conversionPerf = getPerformanceLevel(parseFloat(data.conversionRate))
    const responsePerf = getPerformanceLevel(parseFloat(data.responseRate))

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex items-center gap-4 mb-8">
                    <Link href="/provider/dashboard" className="p-2 hover:bg-gray-200 rounded-full">
                        <ChevronLeft className="w-6 h-6 text-gray-600" />
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Performance & Analytics</h1>
                        <p className="text-gray-600">Track your business metrics and growth</p>
                    </div>
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {/* Response Time */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between mb-3">
                            <Clock className="w-8 h-8 text-blue-600" />
                            <span className="text-xs font-medium text-gray-500">AVG</span>
                        </div>
                        <div className="text-3xl font-bold text-gray-900 mb-1">{data.avgResponseTime}h</div>
                        <div className="text-sm text-gray-600">Response Time</div>
                        <div className="mt-3 text-xs text-gray-500">Industry average: 24h</div>
                    </div>

                    {/* Conversion Rate */}
                    <div className={`bg-white rounded-2xl shadow-sm border-2 p-6 ${conversionPerf.ring}`}>
                        <div className="flex items-center justify-between mb-3">
                            <Target className="w-8 h-8 text-green-600" />
                            <span className={`text-xs font-bold px-2 py-1 rounded ${conversionPerf.bg} ${conversionPerf.color}`}>
                                {conversionPerf.label}
                            </span>
                        </div>
                        <div className="text-3xl font-bold text-gray-900 mb-1">{data.conversionRate}%</div>
                        <div className="text-sm text-gray-600">Quote to Hire Rate</div>
                    </div>

                    {/* Response Rate */}
                    <div className={`bg-white rounded-2xl shadow-sm border-2 p-6 ${responsePerf.ring}`}>
                        <div className="flex items-center justify-between mb-3">
                            <Zap className="w-8 h-8 text-orange-600" />
                            <span className={`text-xs font-bold px-2 py-1 rounded ${responsePerf.bg} ${responsePerf.color}`}>
                                {responsePerf.label}
                            </span>
                        </div>
                        <div className="text-3xl font-bold text-gray-900 mb-1">{data.responseRate}%</div>
                        <div className="text-sm text-gray-600">Lead Response Rate</div>
                    </div>

                    {/* Rating */}
                    <div className="bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-2xl shadow-lg p-6 text-white">
                        <div className="flex items-center justify-between mb-3">
                            <Star className="w-8 h-8 fill-white" />
                            <div className="text-xs font-medium">{data.totalReviews} reviews</div>
                        </div>
                        <div className="text-3xl font-bold mb-1">{data.avgRating}</div>
                        <div className="text-sm opacity-90">Average Rating</div>
                    </div>
                </div>

                {/* Activity Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                                <Eye className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-gray-900">{data.profileViews}</div>
                                <div className="text-sm text-gray-600">Profile Views</div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                                <Users className="w-6 h-6 text-green-600" />
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-gray-900">{data.recentActivity.leads}</div>
                                <div className="text-sm text-gray-600">New Leads (30d)</div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                                <MessageSquare className="w-6 h-6 text-purple-600" />
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-gray-900">{data.recentActivity.quotes}</div>
                                <div className="text-sm text-gray-600">Quotes Sent (30d)</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Performance Insights */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    {/* Strengths */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <Award className="w-6 h-6 text-green-600" />
                            <h2 className="text-lg font-bold text-gray-900">Your Strengths</h2>
                        </div>
                        <div className="space-y-3">
                            {parseFloat(data.avgResponseTime) < 12 && (
                                <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
                                    <div className="w-2 h-2 bg-green-500 rounded-full mt-1.5"></div>
                                    <div>
                                        <div className="font-medium text-green-900">Fast Response Time</div>
                                        <div className="text-sm text-green-700">You respond faster than 80% of providers</div>
                                    </div>
                                </div>
                            )}
                            {parseFloat(data.avgRating) >= 4.5 && (
                                <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
                                    <div className="w-2 h-2 bg-green-500 rounded-full mt-1.5"></div>
                                    <div>
                                        <div className="font-medium text-green-900">Excellent Reviews</div>
                                        <div className="text-sm text-green-700">Customers love your work quality</div>
                                    </div>
                                </div>
                            )}
                            {parseFloat(data.conversionRate) >= 30 && (
                                <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
                                    <div className="w-2 h-2 bg-green-500 rounded-full mt-1.5"></div>
                                    <div>
                                        <div className="font-medium text-green-900">High Conversion</div>
                                        <div className="text-sm text-green-700">You win more jobs than average</div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Improvement Areas */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <TrendingUp className="w-6 h-6 text-blue-600" />
                            <h2 className="text-lg font-bold text-gray-900">Growth Opportunities</h2>
                        </div>
                        <div className="space-y-3">
                            {parseFloat(data.responseRate) < 80 && (
                                <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5"></div>
                                    <div>
                                        <div className="font-medium text-blue-900">Increase Response Rate</div>
                                        <div className="text-sm text-blue-700">Respond to more leads to boost visibility</div>
                                    </div>
                                </div>
                            )}
                            {parseFloat(data.conversionRate) < 30 && (
                                <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5"></div>
                                    <div>
                                        <div className="font-medium text-blue-900">Improve Quote Quality</div>
                                        <div className="text-sm text-blue-700">Add more details to win more jobs</div>
                                    </div>
                                </div>
                            )}
                            {data.totalReviews < 5 && (
                                <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5"></div>
                                    <div>
                                        <div className="font-medium text-blue-900">Get More Reviews</div>
                                        <div className="text-sm text-blue-700">Ask satisfied clients for feedback</div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Tips */}
                <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-6 text-white">
                    <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5" />
                        Pro Tips to Improve Performance
                    </h3>
                    <div className="grid md:grid-cols-2 gap-4 text-sm text-blue-50">
                        <div>• Respond to leads within 1 hour for best results</div>
                        <div>• Include photos and detailed descriptions in quotes</div>
                        <div>• Follow up with customers after job completion</div>
                        <div>• Keep your availability calendar up to date</div>
                    </div>
                </div>
            </div>
        </div>
    )
}
