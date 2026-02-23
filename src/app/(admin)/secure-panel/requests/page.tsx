'use client'

import { useState, useEffect } from 'react'
import {
    Search, Eye, Loader2, ChevronLeft, ChevronRight,
    MapPin, Calendar, DollarSign, MessageSquare, Trash2, Edit
} from 'lucide-react'

interface ServiceRequest {
    id: string
    title: string
    description: string
    status: string
    zipCode: string
    budgetMin?: number
    budgetMax?: number
    createdAt: string
    category: { name: string }
    service?: { name: string }
    user: { name: string; email: string }
    _count: { quotes: number; leadMatches: number }
}

export default function AdminRequestsPage() {
    const [requests, setRequests] = useState<ServiceRequest[]>([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)

    useEffect(() => {
        fetchRequests()
    }, [page, search, statusFilter])

    const fetchRequests = async () => {
        setLoading(true)
        try {
            const params = new URLSearchParams({ page: String(page), limit: '10' })
            if (search) params.set('search', search)
            if (statusFilter !== 'all') params.set('status', statusFilter)

            const res = await fetch(`/api/admin/requests?${params}`)
            const data = await res.json()
            if (data.success) {
                setRequests(data.data.requests)
                setTotalPages(data.data.totalPages)
            }
        } catch (err) {
            console.error('Failed to fetch requests:', err)
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to permanently delete this request?')) return
        try {
            const res = await fetch(`/api/requests/${id}`, { method: 'DELETE' })
            if (res.ok) {
                setRequests(requests.filter(r => r.id !== id))
            }
        } catch (err) {
            console.error('Delete failed:', err)
        }
    }

    const handleStatusUpdate = async (id: string, newStatus: string) => {
        try {
            const res = await fetch(`/api/requests/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            })
            if (res.ok) {
                const data = await res.json()
                setRequests(requests.map(r => r.id === id ? { ...r, status: data.data.status } : r))
            }
        } catch (err) {
            console.error('Update failed:', err)
        }
    }

    const getStatusBadge = (status: string) => {
        const styles: Record<string, string> = {
            PENDING: 'bg-gray-100 text-gray-700',
            ACTIVE: 'bg-blue-100 text-blue-700',
            MATCHED: 'bg-purple-100 text-purple-700',
            BOOKED: 'bg-green-100 text-green-700',
            COMPLETED: 'bg-emerald-100 text-emerald-700',
            CANCELLED: 'bg-red-100 text-red-700',
        }
        return (
            <span className={`px-2 py-1 rounded text-xs font-medium ${styles[status] || 'bg-gray-100 text-gray-700'}`}>
                {status}
            </span>
        )
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Service Requests</h1>
                    <p className="text-gray-600">View all customer service requests</p>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
                <div className="flex gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Search by title or user..."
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
                        <option value="PENDING">Pending</option>
                        <option value="ACTIVE">Active</option>
                        <option value="MATCHED">Matched</option>
                        <option value="BOOKED">Booked</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="CANCELLED">Cancelled</option>
                    </select>
                </div>
            </div>

            {/* Requests Table */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                    </div>
                ) : (
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Request</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Customer</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Details</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Date</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {requests.map((request) => (
                                <tr key={request.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4">
                                        <div>
                                            <div className="font-medium text-gray-900">{request.title}</div>
                                            <div className="text-sm text-gray-500">
                                                {request.category.name} {request.service && `• ${request.service.name}`}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm">
                                            <div className="font-medium text-gray-900">{request.user.name}</div>
                                            <div className="text-gray-500">{request.user.email}</div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <select
                                            value={request.status}
                                            onChange={(e) => handleStatusUpdate(request.id, e.target.value)}
                                            className={`text-xs font-medium rounded px-2 py-1 border-none focus:ring-2 focus:ring-blue-500 cursor-pointer ${request.status === 'ACTIVE' ? 'bg-blue-100 text-blue-700' :
                                                    request.status === 'BOOKED' ? 'bg-green-100 text-green-700' :
                                                        request.status === 'CANCELLED' ? 'bg-red-100 text-red-700' :
                                                            'bg-gray-100 text-gray-700'
                                                }`}
                                        >
                                            <option value="PENDING">PENDING</option>
                                            <option value="ACTIVE">ACTIVE</option>
                                            <option value="MATCHED">MATCHED</option>
                                            <option value="BOOKED">BOOKED</option>
                                            <option value="COMPLETED">COMPLETED</option>
                                            <option value="CANCELLED">CANCELLED</option>
                                        </select>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm text-gray-600 space-y-1">
                                            <div className="flex items-center gap-1">
                                                <MapPin className="w-4 h-4" /> {request.zipCode}
                                            </div>
                                            {request.budgetMin && request.budgetMax && (
                                                <div className="flex items-center gap-1">
                                                    <DollarSign className="w-4 h-4" /> ${request.budgetMin}-${request.budgetMax}
                                                </div>
                                            )}
                                            <div className="flex items-center gap-1">
                                                <MessageSquare className="w-4 h-4" /> {request._count.quotes} quotes
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600">
                                        {new Date(request.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                onClick={() => handleDelete(request.id)}
                                                className="p-2 hover:bg-red-50 rounded-lg text-red-500"
                                                title="Delete"
                                            >
                                                <Trash2 className="w-5 h-5" />
                                            </button>
                                            <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-500" title="View Details">
                                                <Eye className="w-5 h-5" />
                                            </button>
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
