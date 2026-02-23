'use client'

import { useState, useEffect } from 'react'
import {
    MapPin, Calendar, DollarSign, Clock, MessageSquare,
    Send, X, Loader2, Link as LinkIcon, CheckCircle, AlertCircle, Filter, FileText
} from 'lucide-react'

interface Lead {
    id: string
    status: string
    matchScore: number
    hasQuoted: boolean
    createdAt: string
    request: {
        id: string
        title: string
        description: string
        zipCode: string
        city?: string
        state?: string
        media?: { url: string; type: 'image' | 'video' }[]
        budgetMin?: number
        budgetMax?: number
        preferredDate?: string
        scheduleType: string
        status: string
        category: { name: string }
        service?: { name: string }
        customerName: string
        totalQuotes: number
        createdAt: string
    }
}

const MESSAGE_TEMPLATES = [
    {
        id: 't1',
        label: 'Standard Intro',
        text: "Hi! I'd love to help you with this project. I have extensive experience in this area and can get it done efficiently. Let me know if you have any questions!"
    },
    {
        id: 't2',
        label: 'Availability Check',
        text: "Hi there. I'm available to start this week. Please check my profile for reviews. I look forward to hearing from you."
    },
    {
        id: 't3',
        label: 'Generic Quote',
        text: "Hello! Based on your description, I can perform this service for the quoted price. This includes all materials and labor."
    }
]

export default function ProviderLeadsPage() {
    const [leads, setLeads] = useState<Lead[]>([])
    const [loading, setLoading] = useState(true)
    const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
    const [quoteModalOpen, setQuoteModalOpen] = useState(false)
    const [quoteForm, setQuoteForm] = useState({
        price: '',
        message: '',
        estimatedDays: '',
    })
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [statusFilter, setStatusFilter] = useState<'ALL' | 'NEW' | 'QUOTED'>('ALL')

    useEffect(() => {
        fetchLeads()
    }, [])

    const fetchLeads = async () => {
        try {
            const res = await fetch('/api/provider/leads')
            const data = await res.json()
            if (data.success) {
                setLeads(data.data)
            }
        } catch {
            setError('Failed to load leads')
        } finally {
            setLoading(false)
        }
    }

    const openQuoteModal = async (lead: Lead) => {
        setSelectedLead(lead)
        setQuoteModalOpen(true)
        setQuoteForm({ price: '', message: '', estimatedDays: '' })
        setError('')
        setSuccess('')

        // Mark as viewed if new
        if (lead.status === 'NEW') {
            await fetch('/api/provider/leads', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ leadId: lead.id }),
            })
            setLeads(prev => prev.map(l => l.id === lead.id ? { ...l, status: 'VIEWED' } : l))
        }
    }

    const applyTemplate = (templateId: string) => {
        const t = MESSAGE_TEMPLATES.find(tm => tm.id === templateId)
        if (t) {
            setQuoteForm(prev => ({ ...prev, message: t.text }))
        }
    }

    const submitQuote = async () => {
        if (!selectedLead) return
        if (!quoteForm.price || !quoteForm.message) {
            setError('Please fill in price and message')
            return
        }
        if (quoteForm.message.length < 10) {
            setError('Message must be at least 10 characters')
            return
        }

        setSubmitting(true)
        setError('')

        try {
            const res = await fetch('/api/quotes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    serviceRequestId: selectedLead.request.id,
                    price: Number(quoteForm.price),
                    message: quoteForm.message,
                    estimatedDays: quoteForm.estimatedDays ? Number(quoteForm.estimatedDays) : undefined,
                }),
            })
            const data = await res.json()

            if (data.success) {
                setSuccess('Quote sent successfully!')
                setLeads(prev => prev.map(l => l.id === selectedLead.id ? { ...l, hasQuoted: true, status: 'QUOTED' } : l))
                setTimeout(() => {
                    setQuoteModalOpen(false)
                    setSuccess('')
                }, 1500)
            } else {
                setError(data.error || 'Failed to send quote')
            }
        } catch {
            setError('Failed to send quote')
        } finally {
            setSubmitting(false)
        }
    }

    const getStatusBadge = (lead: Lead) => {
        if (lead.hasQuoted) {
            return <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium border border-green-200">Quoted</span>
        }
        if (lead.status === 'NEW') {
            return <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium border border-blue-200">New</span>
        }
        if (lead.status === 'VIEWED') {
            return <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium border border-gray-200">Viewed</span>
        }
        return null
    }

    const filteredLeads = leads.filter(l => {
        if (statusFilter === 'ALL') return true
        if (statusFilter === 'NEW') return l.status === 'NEW'
        if (statusFilter === 'QUOTED') return l.hasQuoted
        return true
    })

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        )
    }

    const newLeadsCount = leads.filter(l => l.status === 'NEW').length

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-6xl mx-auto px-4">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Leads & Opportunities</h1>
                        <p className="text-gray-600">Manage your incoming job requests</p>
                    </div>
                    {newLeadsCount > 0 && (
                        <div className="bg-blue-600 text-white px-4 py-2 rounded-full font-medium shadow-md shadow-blue-200 flex items-center gap-2 animate-pulse">
                            <CheckCircle className="w-4 h-4" />
                            {newLeadsCount} new lead{newLeadsCount > 1 ? 's' : ''} waiting
                        </div>
                    )}
                </div>

                {/* Filters */}
                <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
                    <button
                        onClick={() => setStatusFilter('ALL')}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${statusFilter === 'ALL' ? 'bg-gray-800 text-white' : 'bg-white text-gray-600 hover:bg-gray-100'
                            }`}
                    >
                        All Leads
                    </button>
                    <button
                        onClick={() => setStatusFilter('NEW')}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${statusFilter === 'NEW' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100'
                            }`}
                    >
                        New Leads
                    </button>
                    <button
                        onClick={() => setStatusFilter('QUOTED')}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${statusFilter === 'QUOTED' ? 'bg-green-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100'
                            }`}
                    >
                        Quoted
                    </button>
                </div>

                {filteredLeads.length === 0 ? (
                    <div className="bg-white rounded-2xl shadow-lg p-12 text-center border border-dashed border-gray-300">
                        <Filter className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h2 className="text-xl font-semibold text-gray-900 mb-2">No leads found</h2>
                        <p className="text-gray-600">
                            {statusFilter === 'ALL' ? 'Check back later for new requests.' : `No leads match the "${statusFilter}" filter.`}
                        </p>
                        {statusFilter !== 'ALL' && (
                            <button onClick={() => setStatusFilter('ALL')} className="mt-4 text-blue-600 hover:underline">
                                View all leads
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="space-y-6">
                        {filteredLeads.map((lead) => (
                            <div
                                key={lead.id}
                                className={`bg-white rounded-2xl shadow-sm border overflow-hidden transition-all hover:shadow-md ${lead.status === 'NEW' ? 'border-blue-500 ring-2 ring-blue-500/20' : 'border-gray-200'
                                    }`}
                            >
                                <div className="p-6">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <div className="flex items-center gap-3 mb-2">
                                                <h3 className="text-xl font-bold text-gray-900">{lead.request.title}</h3>
                                                {getStatusBadge(lead)}
                                            </div>
                                            <div className="flex items-center gap-4 text-sm text-gray-600">
                                                <span className="bg-gray-100 px-2 py-1 rounded font-medium flex items-center gap-1">
                                                    <LinkIcon className="w-3 h-3" />
                                                    {lead.request.category.name}
                                                </span>
                                                {lead.request.service && (
                                                    <span>{lead.request.service.name}</span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-sm font-medium text-gray-900">
                                                {new Date(lead.request.createdAt).toLocaleDateString()}
                                            </div>
                                            <div className="text-xs text-gray-500 mt-1">
                                                {lead.request.totalQuotes} quote{lead.request.totalQuotes !== 1 ? 's' : ''} sent
                                            </div>
                                        </div>
                                    </div>

                                    <p className="text-gray-700 mb-4 bg-gray-50 p-3 rounded-lg border border-gray-100">
                                        {lead.request.description}
                                    </p>

                                    {/* Media Gallery Preview */}
                                    {lead.request.media && lead.request.media.length > 0 && (
                                        <div className="flex gap-2 mb-4 overflow-x-auto pb-2 custom-scrollbar">
                                            {lead.request.media.map((m, i) => (
                                                <div key={i} className="flex-shrink-0 w-24 h-24 bg-gray-100 rounded-lg overflow-hidden relative border border-gray-200">
                                                    {m.type === 'video' ? (
                                                        <video src={m.url} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <img src={m.url} alt="Lead media" className="w-full h-full object-cover" />
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-6 border-b border-gray-100 pb-4">
                                        <div className="flex items-center gap-2">
                                            <MapPin className="w-4 h-4 text-gray-400" />
                                            <span className="truncate" title={lead.request.zipCode}>
                                                {lead.request.city ? `${lead.request.city}, ${lead.request.state}` : lead.request.zipCode}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <DollarSign className="w-4 h-4 text-gray-400" />
                                            {lead.request.budgetMin ? `$${lead.request.budgetMin} - ${lead.request.budgetMax}` : 'Flexible budget'}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Clock className="w-4 h-4 text-gray-400" />
                                            {lead.request.scheduleType === 'flexible' ? 'Flexible time' : new Date(lead.request.preferredDate!).toLocaleDateString()}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <img src={`https://ui-avatars.com/api/?name=${lead.request.customerName}&background=random`} className="w-5 h-5 rounded-full" alt="" />
                                            {lead.request.customerName.split(' ')[0]}...
                                        </div>
                                    </div>

                                    <div className="flex justify-end items-center gap-2">
                                        {lead.hasQuoted ? (
                                            <button disabled className="flex items-center gap-2 bg-gray-100 text-gray-500 px-6 py-2 rounded-lg font-medium cursor-not-allowed">
                                                <CheckCircle className="w-4 h-4" />
                                                Quote Sent
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => openQuoteModal(lead)}
                                                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-all shadow-sm hover:shadow-lg hover:-translate-y-0.5"
                                            >
                                                <Send className="w-4 h-4" />
                                                Send Quote
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Quote Modal */}
            {quoteModalOpen && selectedLead && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden">
                        <div className="p-5 border-b flex justify-between items-center bg-gray-50">
                            <h2 className="text-xl font-bold text-gray-800">Submit Quote</h2>
                            <button onClick={() => setQuoteModalOpen(false)} className="p-2 hover:bg-gray-200 rounded-full transition-colors text-gray-500">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
                            <div className="flex items-start gap-4 mb-6 pb-6 border-b border-gray-100">
                                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                                    <FileText className="w-6 h-6 text-blue-600" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 line-clamp-1">{selectedLead.request.title}</h3>
                                    <p className="text-sm text-gray-500 mt-1">{selectedLead.request.category.name}</p>
                                    <div className="mt-2 text-xs bg-gray-100 inline-block px-2 py-1 rounded text-gray-600">
                                        Budget: {selectedLead.request.budgetMin ? `$${selectedLead.request.budgetMin} - ${selectedLead.request.budgetMax}` : 'Not specified'}
                                    </div>
                                </div>
                            </div>

                            {error && (
                                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4" />
                                    {error}
                                </div>
                            )}

                            {success && (
                                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm flex items-center gap-2">
                                    <CheckCircle className="w-5 h-5" />
                                    {success}
                                </div>
                            )}

                            <div className="space-y-5">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                            Your Price ($) *
                                        </label>
                                        <div className="relative">
                                            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                                            <input
                                                type="number"
                                                value={quoteForm.price}
                                                onChange={(e) => setQuoteForm({ ...quoteForm, price: e.target.value })}
                                                placeholder="0.00"
                                                className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                            Est. Days
                                        </label>
                                        <div className="relative">
                                            <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                                            <input
                                                type="number"
                                                value={quoteForm.estimatedDays}
                                                onChange={(e) => setQuoteForm({ ...quoteForm, estimatedDays: e.target.value })}
                                                placeholder="e.g 3"
                                                className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <div className="flex justify-between items-center mb-2">
                                        <label className="block text-sm font-medium text-gray-700">
                                            Message *
                                        </label>
                                        <div className="flex gap-2">
                                            {MESSAGE_TEMPLATES.map(t => (
                                                <button
                                                    key={t.id}
                                                    onClick={() => applyTemplate(t.id)}
                                                    className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded border border-gray-200 transition-colors"
                                                >
                                                    {t.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <textarea
                                        value={quoteForm.message}
                                        onChange={(e) => setQuoteForm({ ...quoteForm, message: e.target.value })}
                                        placeholder="Write a personalized message..."
                                        rows={5}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none outline-none transition-shadow"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="p-5 border-t bg-gray-50 flex gap-3">
                            <button
                                onClick={() => setQuoteModalOpen(false)}
                                className="flex-1 py-2.5 bg-white border border-gray-300 rounded-xl font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={submitQuote}
                                disabled={submitting}
                                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm"
                            >
                                {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-4 h-4" />}
                                Send Quote
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
