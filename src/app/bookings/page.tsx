'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
    Calendar, DollarSign, Clock, MapPin, Star, CheckCircle,
    XCircle, Loader2, CreditCard, MessageSquare, AlertCircle,
    ArrowRight
} from 'lucide-react'

interface Booking {
    id: string
    agreedPrice: number
    scheduledDate: string
    scheduledTimeStart?: string
    status: string
    paymentStatus: string
    completedAt?: string
    createdAt: string
    provider: {
        businessName: string
        avgRating: number
        user: { name: string }
    }
    request?: {
        title: string
        category: { name: string }
        service?: { name: string }
    }
    reviews: any[]
}

function BookingsContent() {
    const searchParams = useSearchParams()
    const [bookings, setBookings] = useState<Booking[]>([])
    const [loading, setLoading] = useState(true)
    const [processingPayment, setProcessingPayment] = useState<string | null>(null)
    const [showReviewModal, setShowReviewModal] = useState<Booking | null>(null)
    const [reviewData, setReviewData] = useState({ rating: 5, title: '', content: '' })
    const [submittingReview, setSubmittingReview] = useState(false)
    const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null)

    useEffect(() => {
        fetchBookings()

        // Check for success/cancel from Stripe redirect
        if (searchParams.get('success') === 'true') {
            setNotification({ type: 'success', message: 'Payment successful! Your booking is confirmed.' })
            // Refetch to get updated status
            setTimeout(() => fetchBookings(), 1000)
        } else if (searchParams.get('canceled') === 'true') {
            setNotification({ type: 'error', message: 'Payment was canceled. Please try again.' })
        }
    }, [searchParams])

    const fetchBookings = async () => {
        try {
            const res = await fetch('/api/bookings')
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

    const handlePayment = async (bookingId: string) => {
        setProcessingPayment(bookingId)
        try {
            const res = await fetch('/api/payments/create-checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ bookingId }),
            })
            const data = await res.json()

            if (data.success && data.data.url) {
                window.location.href = data.data.url
            } else {
                setNotification({ type: 'error', message: data.error || 'Failed to initiate payment' })
            }
        } catch (err) {
            setNotification({ type: 'error', message: 'Failed to initiate payment' })
        } finally {
            setProcessingPayment(null)
        }
    }

    const submitReview = async () => {
        if (!showReviewModal) return
        setSubmittingReview(true)

        try {
            const res = await fetch('/api/reviews', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    bookingId: showReviewModal.id,
                    overallRating: reviewData.rating,
                    title: reviewData.title,
                    content: reviewData.content,
                }),
            })
            const data = await res.json()

            if (data.success) {
                setNotification({ type: 'success', message: 'Review submitted!' })
                setShowReviewModal(null)
                fetchBookings()
            } else {
                setNotification({ type: 'error', message: data.error })
            }
        } catch {
            setNotification({ type: 'error', message: 'Failed to submit review' })
        } finally {
            setSubmittingReview(false)
        }
    }

    const getStatusBadge = (booking: Booking) => {
        if (booking.status === 'completed') {
            return <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">Completed</span>
        }
        if (booking.paymentStatus === 'PENDING') {
            return <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-medium">Payment Pending</span>
        }
        if (booking.status === 'in_progress') {
            return <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">In Progress</span>
        }
        if (booking.status === 'confirmed') {
            return <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">Confirmed</span>
        }
        return <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">{booking.status}</span>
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
            <div className="max-w-4xl mx-auto px-4">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
                        <p className="text-gray-600">Track your service bookings and payments</p>
                    </div>
                    <Link
                        href="/categories"
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition-colors"
                    >
                        Book a Service
                        <ArrowRight className="w-5 h-5" />
                    </Link>
                </div>

                {/* Notification */}
                {notification && (
                    <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 ${notification.type === 'success' ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-red-50 border border-red-200 text-red-700'
                        }`}>
                        {notification.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                        {notification.message}
                        <button onClick={() => setNotification(null)} className="ml-auto text-gray-500 hover:text-gray-700">×</button>
                    </div>
                )}

                {bookings.length === 0 ? (
                    <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                        <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h2 className="text-xl font-semibold text-gray-900 mb-2">No bookings yet</h2>
                        <p className="text-gray-600 mb-6">When you accept a quote, your booking will appear here</p>
                        <Link
                            href="/categories"
                            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold"
                        >
                            Browse Services
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {bookings.map((booking) => (
                            <div key={booking.id} className="bg-white rounded-2xl shadow-lg overflow-hidden">
                                <div className="p-6">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900">
                                                {booking.request?.title || 'Service Booking'}
                                            </h3>
                                            <p className="text-gray-600">
                                                with {booking.provider.businessName}
                                            </p>
                                        </div>
                                        {getStatusBadge(booking)}
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-600 mb-4">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="w-4 h-4" />
                                            {new Date(booking.scheduledDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                            {booking.scheduledTimeStart && ` at ${booking.scheduledTimeStart}`}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <DollarSign className="w-4 h-4" />
                                            ${booking.agreedPrice.toFixed(2)}
                                        </div>
                                        {booking.request?.category && (
                                            <div className="flex items-center gap-2">
                                                <span className="px-2 py-1 bg-gray-100 rounded">{booking.request.category.name}</span>
                                            </div>
                                        )}
                                        <div className="flex items-center gap-2">
                                            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                                            {booking.provider.avgRating.toFixed(1)} rating
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="pt-4 border-t flex flex-wrap gap-3">
                                        {/* Pay Button */}
                                        {booking.paymentStatus === 'PENDING' && (
                                            <button
                                                onClick={() => handlePayment(booking.id)}
                                                disabled={processingPayment === booking.id}
                                                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
                                            >
                                                {processingPayment === booking.id ? (
                                                    <Loader2 className="w-5 h-5 animate-spin" />
                                                ) : (
                                                    <CreditCard className="w-5 h-5" />
                                                )}
                                                Pay Now
                                            </button>
                                        )}

                                        {/* Review Button */}
                                        {booking.status === 'completed' && booking.reviews.length === 0 && (
                                            <button
                                                onClick={() => {
                                                    setShowReviewModal(booking)
                                                    setReviewData({ rating: 5, title: '', content: '' })
                                                }}
                                                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                                            >
                                                <Star className="w-5 h-5" />
                                                Leave Review
                                            </button>
                                        )}

                                        {/* Reviewed Badge */}
                                        {booking.reviews.length > 0 && (
                                            <div className="flex items-center gap-2 text-green-600">
                                                <CheckCircle className="w-5 h-5" />
                                                Review Submitted
                                            </div>
                                        )}

                                        {/* Paid Badge */}
                                        {booking.paymentStatus === 'PAID' && (
                                            <div className="flex items-center gap-2 text-green-600">
                                                <CheckCircle className="w-5 h-5" />
                                                Paid
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Review Modal */}
            {showReviewModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full">
                        <div className="p-6 border-b">
                            <h2 className="text-xl font-bold">Leave a Review</h2>
                            <p className="text-gray-600">How was your experience with {showReviewModal.provider.businessName}?</p>
                        </div>
                        <div className="p-6 space-y-4">
                            {/* Star Rating */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
                                <div className="flex gap-2">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            onClick={() => setReviewData({ ...reviewData, rating: star })}
                                            className="p-1"
                                        >
                                            <Star
                                                className={`w-8 h-8 transition-colors ${star <= reviewData.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'
                                                    }`}
                                            />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Title */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Title (optional)</label>
                                <input
                                    type="text"
                                    value={reviewData.title}
                                    onChange={(e) => setReviewData({ ...reviewData, title: e.target.value })}
                                    placeholder="Summarize your experience"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            {/* Content */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Your Review (optional)</label>
                                <textarea
                                    value={reviewData.content}
                                    onChange={(e) => setReviewData({ ...reviewData, content: e.target.value })}
                                    placeholder="Tell others about your experience..."
                                    rows={4}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 resize-none"
                                />
                            </div>
                        </div>
                        <div className="p-6 border-t flex gap-3">
                            <button
                                onClick={() => setShowReviewModal(null)}
                                className="flex-1 py-3 border border-gray-300 rounded-xl font-medium hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={submitReview}
                                disabled={submittingReview}
                                className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {submittingReview && <Loader2 className="w-5 h-5 animate-spin" />}
                                Submit Review
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default function BookingsPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        }>
            <BookingsContent />
        </Suspense>
    )
}
