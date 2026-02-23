'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
    FileText, MessageSquare, Plus, Clock, CheckCircle,
    XCircle, Loader2, ArrowRight, Calendar, DollarSign,
    Star, X
} from 'lucide-react'


interface Quote {
    id: string
    price: number
    message: string
    estimatedDays?: number
    proposedDates?: string
    status: string
    createdAt: string
    provider: {
        id: string
        businessName: string
        avgRating: number
        totalReviews: number
        headline?: string
    }
}

interface ServiceRequest {
    id: string
    title: string
    description: string
    status: string
    category: { name: string }
    service?: { name: string }
    budgetMin?: number
    budgetMax?: number
    createdAt: string
    quotes: Quote[]
    _count: { quotes: number }
}

export default function UserDashboard() {
    const [requests, setRequests] = useState<ServiceRequest[]>([])
    const [loading, setLoading] = useState(true)
    const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(null)
    const [acceptingQuote, setAcceptingQuote] = useState<Quote | null>(null)
    const [scheduledDate, setScheduledDate] = useState('')
    const [scheduledTime, setScheduledTime] = useState('')
    const [serviceAddress, setServiceAddress] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [editingRequest, setEditingRequest] = useState<ServiceRequest | null>(null)
    const [editData, setEditData] = useState({ title: '', description: '', budgetMin: '', budgetMax: '' })

    useEffect(() => {
        fetchRequests()
    }, [])

    const fetchRequests = async () => {
        try {
            const res = await fetch('/api/requests/mine')
            const data = await res.json()
            if (data.success) {
                setRequests(data.data)
            }
        } catch {
            // Handle error silently
        } finally {
            setLoading(false)
        }
    }

    const handleAcceptQuote = async () => {
        if (!acceptingQuote || !scheduledDate) {
            setError('Please select a date')
            return
        }

        setSubmitting(true)
        setError('')

        try {
            const res = await fetch('/api/quotes/accept', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    quoteId: acceptingQuote.id,
                    scheduledDate,
                    scheduledTimeStart: scheduledTime || undefined,
                    serviceAddress: serviceAddress || undefined,
                }),
            })

            const data = await res.json()

            if (data.success) {
                // Redirect to bookings page to pay
                window.location.href = '/bookings'
            } else {
                setError(data.error || 'Failed to accept quote')
            }
        } catch {
            setError('Failed to accept quote')
        } finally {
            setSubmitting(false)
        }
    }

    const handleDeleteRequest = async (id: string) => {
        if (!confirm('Are you sure you want to delete this request? This will also remove any associated quotes.')) return

        try {
            const res = await fetch(`/api/requests/${id}`, { method: 'DELETE' })
            const data = await res.json()
            if (data.success) {
                setRequests(requests.filter(r => r.id !== id))
                if (selectedRequest?.id === id) setSelectedRequest(null)
            } else {
                alert(data.error || 'Failed to delete request')
            }
        } catch {
            alert('Failed to delete request')
        }
    }

    const handleEditRequest = (request: ServiceRequest) => {
        setEditingRequest(request)
        setEditData({
            title: request.title,
            description: request.description,
            budgetMin: request.budgetMin?.toString() || '',
            budgetMax: request.budgetMax?.toString() || ''
        })
    }

    const handleUpdateSubmit = async () => {
        if (!editingRequest) return
        setSubmitting(true)

        try {
            const res = await fetch(`/api/requests/${editingRequest.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...editData,
                    budgetMin: editData.budgetMin ? Number(editData.budgetMin) : undefined,
                    budgetMax: editData.budgetMax ? Number(editData.budgetMax) : undefined,
                })
            })
            const data = await res.json()
            if (data.success) {
                setRequests(requests.map(r => r.id === editingRequest.id ? { ...r, ...data.data } : r))
                setEditingRequest(null)
            } else {
                alert(data.error || 'Failed to update request')
            }
        } catch {
            alert('Failed to update request')
        } finally {
            setSubmitting(false)
        }
    }

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'PENDING':
                return <Clock className="w-5 h-5 text-yellow-500" />
            case 'ACTIVE':
                return <CheckCircle className="w-5 h-5 text-green-500" />
            case 'MATCHED':
                return <MessageSquare className="w-5 h-5 text-blue-500" />
            case 'BOOKED':
                return <Calendar className="w-5 h-5 text-purple-500" />
            case 'COMPLETED':
                return <CheckCircle className="w-5 h-5 text-gray-500" />
            case 'CANCELLED':
                return <XCircle className="w-5 h-5 text-red-500" />
            default:
                return <Clock className="w-5 h-5 text-gray-400" />
        }
    }

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'PENDING': return 'Pending'
            case 'ACTIVE': return 'Looking for pros'
            case 'MATCHED': return 'Quotes received'
            case 'BOOKED': return 'Booked'
            case 'COMPLETED': return 'Completed'
            case 'CANCELLED': return 'Cancelled'
            default: return status
        }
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
            <div className="max-w-6xl mx-auto px-4">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">My Dashboard</h1>
                        <p className="text-gray-600">Track your service requests and quotes</p>
                    </div>
                    <Link
                        href="/request"
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition-colors"
                    >
                        <Plus className="w-5 h-5" />
                        Post New Request
                    </Link>
                </div>

                {/* Quick Links */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                    <Link
                        href="/bookings"
                        className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center gap-4">
                            <Calendar className="w-10 h-10 text-blue-600" />
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">My Bookings</h3>
                                <p className="text-gray-600 text-sm">View confirmed bookings and make payments</p>
                            </div>
                        </div>
                    </Link>
                    <Link
                        href="/categories"
                        className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center gap-4">
                            <FileText className="w-10 h-10 text-green-600" />
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">Browse Services</h3>
                                <p className="text-gray-600 text-sm">Find more professionals for your needs</p>
                            </div>
                        </div>
                    </Link>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <div className="bg-white rounded-xl shadow-lg p-6">
                        <FileText className="w-8 h-8 text-blue-600 mb-2" />
                        <div className="text-3xl font-bold text-gray-900">{requests.length}</div>
                        <div className="text-sm text-gray-600">Total Requests</div>
                    </div>
                    <div className="bg-white rounded-xl shadow-lg p-6">
                        <MessageSquare className="w-8 h-8 text-green-600 mb-2" />
                        <div className="text-3xl font-bold text-gray-900">
                            {requests.reduce((sum, r) => sum + (r._count?.quotes || r.quotes?.length || 0), 0)}
                        </div>
                        <div className="text-sm text-gray-600">Quotes Received</div>
                    </div>
                    <div className="bg-white rounded-xl shadow-lg p-6">
                        <CheckCircle className="w-8 h-8 text-purple-600 mb-2" />
                        <div className="text-3xl font-bold text-gray-900">
                            {requests.filter(r => r.status === 'ACTIVE' || r.status === 'MATCHED').length}
                        </div>
                        <div className="text-sm text-gray-600">Active Requests</div>
                    </div>
                </div>

                {/* Requests List */}
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                    <div className="p-6 border-b">
                        <h2 className="text-xl font-bold text-gray-900">My Requests</h2>
                    </div>

                    {requests.length === 0 ? (
                        <div className="p-12 text-center">
                            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No requests yet</h3>
                            <p className="text-gray-600 mb-6">Post your first service request and get quotes from pros</p>
                            <Link
                                href="/request"
                                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition-colors"
                            >
                                <Plus className="w-5 h-5" />
                                Post a Request
                            </Link>
                        </div>
                    ) : (
                        <div className="divide-y">
                            {requests.map((request) => (
                                <div key={request.id} className="p-6 hover:bg-gray-50 transition-colors">
                                    <div
                                        className="cursor-pointer"
                                        onClick={() => setSelectedRequest(selectedRequest?.id === request.id ? null : request)}
                                    >
                                        <div className="flex justify-between items-start">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <h3 className="text-lg font-semibold text-gray-900">{request.title}</h3>
                                                    <span className="px-3 py-1 bg-gray-100 rounded-full text-sm text-gray-600">
                                                        {request.category.name}
                                                    </span>
                                                </div>
                                                <p className="text-gray-600 text-sm line-clamp-1 mb-3">{request.description}</p>
                                                <div className="flex items-center gap-4 text-sm text-gray-500">
                                                    <div className="flex items-center gap-1">
                                                        {getStatusIcon(request.status)}
                                                        {getStatusLabel(request.status)}
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <Calendar className="w-4 h-4" />
                                                        {new Date(request.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                    </div>
                                                    {request.budgetMin && request.budgetMax && (
                                                        <div className="flex items-center gap-1">
                                                            <DollarSign className="w-4 h-4" />
                                                            ${request.budgetMin} - ${request.budgetMax}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-2 mt-3">
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); handleEditRequest(request) }}
                                                        className="px-3 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded border border-blue-200 transition-colors"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); handleDeleteRequest(request.id) }}
                                                        className="px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50 rounded border border-red-200 transition-colors"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className={`text-2xl font-bold ${(request._count?.quotes || request.quotes?.length || 0) > 0 ? 'text-green-600' : 'text-gray-400'}`}>
                                                    {request._count?.quotes || request.quotes?.length || 0}
                                                </div>
                                                <div className="text-sm text-gray-500">quotes</div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Expanded Quotes Section */}
                                    {selectedRequest?.id === request.id && request.quotes && request.quotes.length > 0 && (
                                        <div className="mt-6 pt-6 border-t">
                                            <h4 className="font-semibold text-gray-900 mb-4">Quotes Received</h4>
                                            <div className="space-y-4">
                                                {request.quotes.map((quote) => (
                                                    <div key={quote.id} className="bg-gray-50 rounded-xl p-4">
                                                        <div className="flex justify-between items-start mb-3">
                                                            <div>
                                                                <div className="font-semibold text-gray-900">
                                                                    {quote.provider?.businessName || 'Provider'}
                                                                </div>
                                                                {quote.provider?.headline && (
                                                                    <div className="text-sm text-gray-600">{quote.provider.headline}</div>
                                                                )}
                                                                <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                                                                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                                                                    {quote.provider?.avgRating.toFixed(1)} ({quote.provider?.totalReviews} reviews)
                                                                </div>
                                                            </div>
                                                            <div className="text-right">
                                                                <div className="text-2xl font-bold text-green-600">${quote.price}</div>
                                                                {quote.estimatedDays && (
                                                                    <div className="text-sm text-gray-500">{quote.estimatedDays} days</div>
                                                                )}
                                                            </div>
                                                        </div>
                                                        {quote.message && (
                                                            <p className="text-gray-600 text-sm mb-4">{quote.message}</p>
                                                        )}

                                                        {quote.status === 'PENDING' && request.status !== 'BOOKED' && (
                                                            <div className="flex gap-2">
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation()
                                                                        setAcceptingQuote(quote)
                                                                        setScheduledDate('')
                                                                        setScheduledTime('')
                                                                        setServiceAddress('')
                                                                    }}
                                                                    className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
                                                                >
                                                                    Accept & Schedule
                                                                </button>
                                                                <button className="flex-1 py-2 border border-gray-300 hover:bg-gray-100 rounded-lg text-sm font-medium transition-colors">
                                                                    Message
                                                                </button>
                                                            </div>
                                                        )}

                                                        {quote.status === 'ACCEPTED' && (
                                                            <div className="flex items-center gap-2 text-green-600">
                                                                <CheckCircle className="w-5 h-5" />
                                                                Accepted
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Accept Quote Modal with Calendar */}
            {
                acceptingQuote && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
                            <div className="p-6 border-b flex justify-between items-center">
                                <div>
                                    <h2 className="text-xl font-bold">Schedule Your Service</h2>
                                    <p className="text-gray-600 text-sm">
                                        {acceptingQuote.provider?.businessName} • ${acceptingQuote.price}
                                    </p>
                                </div>
                                <button onClick={() => setAcceptingQuote(null)} className="text-gray-500 hover:text-gray-700">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <div className="p-6 space-y-4">
                                {error && (
                                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                                        {error}
                                    </div>
                                )}

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <Calendar className="w-4 h-4 inline mr-1" />
                                        Preferred Date *
                                    </label>
                                    <input
                                        type="date"
                                        value={scheduledDate}
                                        onChange={(e) => setScheduledDate(e.target.value)}
                                        min={new Date().toISOString().split('T')[0]}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <Clock className="w-4 h-4 inline mr-1" />
                                        Preferred Time (optional)
                                    </label>
                                    <input
                                        type="time"
                                        value={scheduledTime}
                                        onChange={(e) => setScheduledTime(e.target.value)}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Service Address (optional)
                                    </label>
                                    <input
                                        type="text"
                                        value={serviceAddress}
                                        onChange={(e) => setServiceAddress(e.target.value)}
                                        placeholder="123 Main St, City, State"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div className="bg-blue-50 rounded-xl p-4">
                                    <h4 className="font-medium text-blue-900 mb-2">What happens next?</h4>
                                    <ol className="text-sm text-blue-800 space-y-1">
                                        <li>1. Your booking will be confirmed</li>
                                        <li>2. You&apos;ll be taken to pay securely via Stripe</li>
                                        <li>3. The provider will complete the job</li>
                                        <li>4. Leave a review after completion</li>
                                    </ol>
                                </div>
                            </div>

                            <div className="p-6 border-t flex gap-3">
                                <button
                                    onClick={() => setAcceptingQuote(null)}
                                    className="flex-1 py-3 border border-gray-300 rounded-xl font-medium hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleAcceptQuote}
                                    disabled={submitting || !scheduledDate}
                                    className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {submitting && <Loader2 className="w-5 h-5 animate-spin" />}
                                    Confirm & Pay
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* Edit Request Modal */}
            {editingRequest && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b flex justify-between items-center">
                            <h2 className="text-xl font-bold">Edit Request</h2>
                            <button onClick={() => setEditingRequest(null)} className="text-gray-500 hover:text-gray-700">
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                                <input
                                    type="text"
                                    value={editData.title}
                                    onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea
                                    value={editData.description}
                                    onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                                    rows={5}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Min Budget ($)</label>
                                    <input
                                        type="number"
                                        value={editData.budgetMin}
                                        onChange={(e) => setEditData({ ...editData, budgetMin: e.target.value })}
                                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Max Budget ($)</label>
                                    <input
                                        type="number"
                                        value={editData.budgetMax}
                                        onChange={(e) => setEditData({ ...editData, budgetMax: e.target.value })}
                                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="p-6 border-t flex gap-3">
                            <button
                                onClick={() => setEditingRequest(null)}
                                className="flex-1 py-3 border border-gray-300 rounded-xl font-medium hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleUpdateSubmit}
                                disabled={submitting}
                                className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {submitting && <Loader2 className="w-5 h-5 animate-spin" />}
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div >
    )
}
