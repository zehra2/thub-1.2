'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
    Calendar, DollarSign, Clock, MapPin, Star, CheckCircle,
    User, Loader2, AlertCircle, ArrowLeft
} from 'lucide-react'

interface Booking {
    id: string
    agreedPrice: number
    scheduledDate: string
    scheduledTimeStart?: string
    serviceAddress?: string
    status: string
    paymentStatus: string
    completedAt?: string
    createdAt: string
    user: { name: string; email: string }
    request?: {
        title: string
        description: string
        category: { name: string }
        service?: { name: string }
    }
    reviews: any[]
}

export default function ProviderBookingsPage() {
    const [bookings, setBookings] = useState<Booking[]>([])
    const [loading, setLoading] = useState(true)
    const [completing, setCompleting] = useState<string | null>(null)
    const [filter, setFilter] = useState<'all' | 'upcoming' | 'completed'>('all')

    useEffect(() => {
        fetchBookings()
    }, [])

    const fetchBookings = async () => {
        try {
            const res = await fetch('/api/provider/bookings')
            const data = await res.json()
            if (data.success) {
                setBookings(data.data)
            }
        } catch (err) {
            console.error('Failed to fetch bookings:', err)
        } finally {
            setLoading(false)
        }
    }

    const markComplete = async (bookingId: string) => {
        setCompleting(bookingId)
        try {
            const res = await fetch('/api/bookings/complete', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ bookingId }),
            })
            const data = await res.json()
            if (data.success) {
                fetchBookings()
            }
        } catch (err) {
            console.error('Failed to complete booking:', err)
        } finally {
            setCompleting(null)
        }
    }

    const getStatusBadge = (booking: Booking) => {
        if (booking.status === 'completed') {
            return <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">Completed</span>
        }
        if (booking.status === 'in_progress') {
            return <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">In Progress</span>
        }
        if (booking.paymentStatus === 'PENDING') {
            return <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-medium">Awaiting Payment</span>
        }
        if (booking.status === 'confirmed') {
            return <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">Confirmed</span>
        }
        return <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">{booking.status}</span>
    }

    const filteredBookings = bookings.filter(b => {
        if (filter === 'upcoming') return b.status !== 'completed' && b.status !== 'cancelled'
        if (filter === 'completed') return b.status === 'completed'
        return true
    })

    const stats = {
        total: bookings.length,
        upcoming: bookings.filter(b => b.status !== 'completed' && b.status !== 'cancelled').length,
        completed: bookings.filter(b => b.status === 'completed').length,
        totalEarnings: bookings.filter(b => b.paymentStatus === 'PAID').reduce((sum, b) => sum + b.agreedPrice * 0.9, 0),
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-5xl mx-auto px-4">
                <div className="mb-8">
                    <Link href="/provider/dashboard" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4">
                        <ArrowLeft className="w-4 h-4" />
                        Back to Dashboard
                    </Link>
                    <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
                    <p className="text-gray-600">Manage your scheduled jobs and track earnings</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    <div className="bg-white rounded-xl shadow p-4 text-center">
                        <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
                        <div className="text-sm text-gray-600">Total Bookings</div>
                    </div>
                    <div className="bg-white rounded-xl shadow p-4 text-center">
                        <div className="text-2xl font-bold text-blue-600">{stats.upcoming}</div>
                        <div className="text-sm text-gray-600">Upcoming</div>
                    </div>
                    <div className="bg-white rounded-xl shadow p-4 text-center">
                        <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
                        <div className="text-sm text-gray-600">Completed</div>
                    </div>
                    <div className="bg-white rounded-xl shadow p-4 text-center">
                        <div className="text-2xl font-bold text-emerald-600">${stats.totalEarnings.toFixed(0)}</div>
                        <div className="text-sm text-gray-600">Earnings</div>
                    </div>
                </div>

                {/* Filter Tabs */}
                <div className="flex gap-2 mb-6">
                    {(['all', 'upcoming', 'completed'] as const).map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-2 rounded-lg font-medium capitalize transition-colors ${filter === f ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100'
                                }`}
                        >
                            {f}
                        </button>
                    ))}
                </div>

                {filteredBookings.length === 0 ? (
                    <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                        <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h2 className="text-xl font-semibold text-gray-900 mb-2">No bookings found</h2>
                        <p className="text-gray-600">
                            {filter === 'upcoming' ? 'No upcoming bookings' : filter === 'completed' ? 'No completed bookings yet' : 'Bookings will appear here when customers accept your quotes'}
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredBookings.map((booking) => (
                            <div key={booking.id} className="bg-white rounded-xl shadow-lg overflow-hidden">
                                <div className="p-6">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-lg font-bold text-gray-900">
                                                {booking.request?.title || 'Service Booking'}
                                            </h3>
                                            <div className="flex items-center gap-2 text-gray-600 mt-1">
                                                <User className="w-4 h-4" />
                                                {booking.user.name} • {booking.user.email}
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            {getStatusBadge(booking)}
                                            <div className="text-xl font-bold text-green-600 mt-2">${booking.agreedPrice}</div>
                                        </div>
                                    </div>

                                    <div className="grid md:grid-cols-3 gap-4 text-sm text-gray-600 mb-4">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="w-4 h-4" />
                                            {new Date(booking.scheduledDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                            {booking.scheduledTimeStart && ` at ${booking.scheduledTimeStart}`}
                                        </div>
                                        {booking.serviceAddress && (
                                            <div className="flex items-center gap-2">
                                                <MapPin className="w-4 h-4" />
                                                {booking.serviceAddress}
                                            </div>
                                        )}
                                        {booking.request?.category && (
                                            <div className="flex items-center gap-2">
                                                <span className="px-2 py-1 bg-gray-100 rounded">{booking.request.category.name}</span>
                                            </div>
                                        )}
                                    </div>

                                    {booking.request?.description && (
                                        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{booking.request.description}</p>
                                    )}

                                    {/* Actions */}
                                    <div className="pt-4 border-t flex items-center justify-between">
                                        <div className="text-sm text-gray-500">
                                            {booking.paymentStatus === 'PAID' ? (
                                                <span className="text-green-600 flex items-center gap-1">
                                                    <CheckCircle className="w-4 h-4" /> Payment Received
                                                </span>
                                            ) : (
                                                <span className="text-yellow-600">Awaiting Customer Payment</span>
                                            )}
                                        </div>

                                        {booking.status === 'in_progress' && booking.paymentStatus === 'PAID' && (
                                            <button
                                                onClick={() => markComplete(booking.id)}
                                                disabled={completing === booking.id}
                                                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium disabled:opacity-50"
                                            >
                                                {completing === booking.id ? (
                                                    <Loader2 className="w-5 h-5 animate-spin" />
                                                ) : (
                                                    <CheckCircle className="w-5 h-5" />
                                                )}
                                                Mark as Complete
                                            </button>
                                        )}

                                        {booking.status === 'completed' && (
                                            <div className="flex items-center gap-2 text-green-600">
                                                <CheckCircle className="w-5 h-5" />
                                                Completed {booking.completedAt && new Date(booking.completedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </div>
                                        )}

                                        {booking.reviews.length > 0 && (
                                            <div className="flex items-center gap-1 text-yellow-600">
                                                <Star className="w-4 h-4 fill-yellow-500" />
                                                {booking.reviews[0].overallRating}/5 Review
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
