'use client'

import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import {
    CheckCircle2, Star, MessageSquare,
    ArrowRight, Loader2, Sparkles,
    ShieldCheck, Zap, Award
} from 'lucide-react'
import { motion } from 'framer-motion'
import Image from 'next/image'

interface LeadMatch {
    id: string
    matchScore: number
    provider: {
        id: string
        businessName: string
        profilePhoto: string | null
        avgRating: number
        totalReviews: number
        tier: string
        user: {
            name: string
            image: string | null
        }
    }
}

interface RequestDetail {
    id: string
    category: {
        name: string
    }
    leadMatches: LeadMatch[]
}

export default function RequestSuccessPage() {
    const searchParams = useSearchParams()
    const router = useRouter()
    const requestId = searchParams?.get('id')
    const [request, setRequest] = useState<RequestDetail | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (!requestId) return

        const fetchResults = async () => {
            try {
                const res = await fetch(`/api/requests/${requestId}`)
                const data = await res.json()
                if (data.success) {
                    setRequest(data.data)
                }
            } catch (err) {
                console.error('Failed to fetch results:', err)
            } finally {
                setLoading(false)
            }
        }

        fetchResults()
    }, [requestId])

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-center space-y-6"
                >
                    <div className="relative w-24 h-24 mx-auto">
                        <Loader2 className="w-24 h-24 text-blue-600 animate-spin" />
                        <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-blue-400" />
                    </div>
                    <div className="space-y-2">
                        <h2 className="text-2xl font-black text-gray-900">Finding your perfect matches...</h2>
                        <p className="text-gray-500 font-medium">Analyzing 100+ professionals based on your needs.</p>
                    </div>
                </motion.div>
            </div>
        )
    }

    if (!request) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p>Request not found.</p>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12 md:py-20 px-4">
            <div className="max-w-4xl mx-auto space-y-12">

                {/* Hero Success Section */}
                <div className="text-center space-y-4">
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-full font-black text-[10px] uppercase tracking-widest border border-green-100 mb-4"
                    >
                        <CheckCircle2 className="w-3 h-3" /> Project Posted Successfully
                    </motion.div>
                    <h1 className="text-4xl md:text-5xl font-black text-gray-900 leading-tight">
                        We found <span className="text-blue-600">{request.leadMatches.length} top pros</span> for you.
                    </h1>
                    <p className="text-lg text-gray-500 font-medium max-w-2xl mx-auto">
                        Great job! We've sent your {request.category.name} requirements to these professionals. Expect to hear from them shortly.
                    </p>
                </div>

                {/* Match Results */}
                <div className="grid gap-6">
                    {request.leadMatches.map((match, idx) => (
                        <motion.div
                            key={match.id}
                            initial={{ x: -20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: idx * 0.1 }}
                            className="bg-white rounded-[2rem] p-6 md:p-8 shadow-xl shadow-gray-200/50 border border-gray-100 flex flex-col md:flex-row gap-8 hover:shadow-2xl hover:shadow-blue-100/50 transition-all items-center md:items-start group"
                        >
                            {/* Provider Avatar */}
                            <div className="relative shrink-0">
                                <div className="w-24 h-24 md:w-32 md:h-32 rounded-[2rem] overflow-hidden bg-gray-100 border-4 border-white shadow-lg">
                                    {match.provider.profilePhoto || match.provider.user.image ? (
                                        <img
                                            src={match.provider.profilePhoto || match.provider.user.image || ''}
                                            alt={match.provider.businessName}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-blue-600 text-white text-3xl font-black">
                                            {match.provider.businessName[0]}
                                        </div>
                                    )}
                                </div>
                                {match.matchScore >= 90 && (
                                    <div className="absolute -bottom-2 -right-2 bg-blue-600 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg flex items-center gap-1 border-2 border-white">
                                        <Zap className="w-3 h-3 fill-current" /> Best Match
                                    </div>
                                )}
                            </div>

                            {/* Info */}
                            <div className="flex-1 space-y-4 text-center md:text-left">
                                <div className="space-y-1">
                                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                                        <h3 className="text-2xl font-black text-gray-900 group-hover:text-blue-600 transition-colors">
                                            {match.provider.businessName}
                                        </h3>
                                        {match.provider.tier === 'TIER_1_PREMIUM' && (
                                            <span className="bg-amber-50 text-amber-700 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest border border-amber-100 flex items-center gap-1">
                                                <Award className="w-3 h-3" /> Premium
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center justify-center md:justify-start gap-4">
                                        <div className="flex items-center gap-1 text-amber-500">
                                            <Star className="w-4 h-4 fill-current" />
                                            <span className="font-black text-gray-900">{match.provider.avgRating.toFixed(1)}</span>
                                            <span className="text-gray-400 font-bold">({match.provider.totalReviews})</span>
                                        </div>
                                        <div className="w-1 h-1 rounded-full bg-gray-300" />
                                        <div className="flex items-center gap-1 text-green-600">
                                            <ShieldCheck className="w-4 h-4" />
                                            <span className="text-xs font-black uppercase tracking-widest">Verified</span>
                                        </div>
                                    </div>
                                </div>

                                <p className="text-gray-500 font-medium line-clamp-2 md:line-clamp-none">
                                    Highly rated professional with extensive experience in {request.category.name}. Based on your answers, they are a {Math.round(match.matchScore)}% match for your requirements.
                                </p>

                                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-2">
                                    <button
                                        onClick={() => router.push(`/messages?providerId=${match.provider.id}`)}
                                        className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95"
                                    >
                                        <MessageSquare className="w-4 h-4" /> Message
                                    </button>
                                    <button
                                        onClick={() => router.push(`/pros/${match.provider.id}`)}
                                        className="inline-flex items-center gap-2 px-6 py-3 bg-white text-gray-900 rounded-2xl font-black uppercase tracking-widest text-xs border-2 border-gray-100 hover:bg-gray-50 transition-all active:scale-95"
                                    >
                                        View Profile <ArrowRight className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Next Steps */}
                <div className="bg-white rounded-[2.5rem] p-10 border-2 border-dashed border-gray-200 text-center space-y-4">
                    <h4 className="text-xl font-black text-gray-900">What happens next?</h4>
                    <div className="grid md:grid-cols-3 gap-8 pt-6">
                        <div className="space-y-3">
                            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto text-xl font-black italic">1</div>
                            <p className="text-sm font-bold text-gray-600">Pros review your detailed requirements.</p>
                        </div>
                        <div className="space-y-3">
                            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto text-xl font-black italic">2</div>
                            <p className="text-sm font-bold text-gray-600">You'll receive personalized quotes via chat.</p>
                        </div>
                        <div className="space-y-3">
                            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto text-xl font-black italic">3</div>
                            <p className="text-sm font-bold text-gray-600">Compare pricing, reviews, and book the best pro.</p>
                        </div>
                    </div>
                </div>

                <div className="text-center pb-12">
                    <button
                        onClick={() => router.push('/dashboard')}
                        className="text-gray-400 font-black uppercase tracking-widest text-[10px] hover:text-gray-900 transition-colors"
                    >
                        Back to My Dashboard
                    </button>
                </div>
            </div>
        </div>
    )
}
