'use client'

import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import {
    ChevronRight, Search, MapPin, ArrowRight,
    Loader2, Sparkles, Star, ShieldCheck, Zap
} from 'lucide-react'
import RequestModal from '@/components/request/RequestModal'
import { useSearchParams } from 'next/navigation'

interface Question {
    id: string
    questionText: string
    questionType: 'TEXT' | 'NUMBER' | 'SELECT' | 'MULTISELECT' | 'BOOLEAN'
    options?: string[]
    isRequired: boolean
}

interface Category {
    id: string
    name: string
    slug: string
    questions: Question[]
    subCategories: SubCategory[]
    minBudget?: number
    maxBudget?: number
    defaultBudget?: number
}

interface SubCategory {
    id: string
    name: string
    slug: string
    description: string
    imageUrl: string
}

function BrowseContent() {
    const searchParams = useSearchParams()
    const categoryQuery = searchParams ? searchParams.get('category') : null
    const subQuery = searchParams ? searchParams.get('sub') : null

    const [categories, setCategories] = useState<Category[]>([])
    const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
    const [loading, setLoading] = useState(true)
    const [openSubCategory, setOpenSubCategory] = useState<SubCategory | null>(null)

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await fetch('/api/categories?includeSub=true')
                const data = await res.json()
                if (data.success) {
                    setCategories(data.data)

                    // Priority 1: Category from URL
                    if (categoryQuery) {
                        const found = data.data.find((c: Category) => c.slug === categoryQuery)
                        if (found) {
                            setSelectedCategory(found)
                            // Priority 2: Subcategory from URL
                            if (subQuery) {
                                const foundSub = found.subCategories.find((s: SubCategory) => s.slug === subQuery)
                                if (foundSub) {
                                    setOpenSubCategory(foundSub)
                                }
                            }
                            return
                        }
                    }

                    // Default: First category
                    if (data.data.length > 0) {
                        setSelectedCategory(data.data[0])
                    }
                }
            } catch (err) {
                console.error('Failed to fetch categories:', err)
            } finally {
                setLoading(false)
            }
        }
        fetchCategories()
    }, [categoryQuery, subQuery])

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Hero Section */}
            <div className="bg-white border-b">
                <div className="max-w-7xl mx-auto px-4 py-12 md:py-20">
                    <h1 className="text-4xl md:text-6xl font-black text-gray-900 mb-6 text-center tracking-tight">
                        Browse <span className="text-blue-600">Services</span>
                    </h1>
                    <p className="text-xl text-gray-500 text-center max-w-2xl mx-auto font-medium">
                        Find the right pro for any project, from house cleaning to home remodeling.
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-12">
                <div className="flex flex-col lg:flex-row gap-12">

                    {/* Left Sidebar - Categories */}
                    <aside className="lg:w-80 shrink-0">
                        <div className="bg-white rounded-[2rem] shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden sticky top-24">
                            <div className="p-6 bg-gray-50 border-b">
                                <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest">Main Categories</h2>
                            </div>
                            <div className="divide-y max-h-[70vh] overflow-y-auto">
                                {categories.map(cat => (
                                    <button
                                        key={cat.id}
                                        onClick={() => setSelectedCategory(cat)}
                                        className={`w-full text-left px-6 py-5 flex items-center justify-between transition-all group ${selectedCategory?.id === cat.id
                                            ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600'
                                            : 'hover:bg-gray-50 text-gray-700 active:bg-gray-100'
                                            }`}
                                    >
                                        <span className="font-bold text-base">{cat.name}</span>
                                        <ChevronRight className={`w-5 h-5 transition-transform group-hover:translate-x-1 ${selectedCategory?.id === cat.id ? 'opacity-100' : 'opacity-0'
                                            }`} />
                                    </button>
                                ))}
                            </div>
                        </div>
                    </aside>

                    {/* Main Content */}
                    <main className="flex-1">
                        <AnimatePresence mode="wait">
                            {selectedCategory && (
                                <motion.div
                                    key={selectedCategory.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <div className="mb-10">
                                        <h2 className="text-3xl font-black text-gray-900 flex items-center gap-3">
                                            {selectedCategory.name}
                                            <span className="px-3 py-1 bg-blue-100 text-blue-700 text-[10px] font-black uppercase tracking-widest rounded-full">
                                                {selectedCategory.subCategories?.length || 0} Specialties
                                            </span>
                                        </h2>
                                    </div>

                                    {selectedCategory.subCategories && selectedCategory.subCategories.length > 0 ? (
                                        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8">
                                            {selectedCategory.subCategories.map((sub, idx) => (
                                                <motion.div
                                                    key={sub.id}
                                                    initial={{ opacity: 0, scale: 0.95 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    transition={{ delay: idx * 0.05 }}
                                                    className="bg-white rounded-[2.5rem] overflow-hidden shadow-xl shadow-gray-200/50 border border-gray-100 hover:shadow-2xl hover:shadow-blue-100/50 transition-all group flex flex-col h-full"
                                                >
                                                    <div className="relative h-56 w-full shrink-0">
                                                        {sub.imageUrl ? (
                                                            <Image
                                                                src={sub.imageUrl}
                                                                alt={sub.name}
                                                                fill
                                                                className="object-cover group-hover:scale-105 transition-transform duration-700"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                                                                <Sparkles className="w-12 h-12 text-gray-300" />
                                                            </div>
                                                        )}
                                                        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/20 to-transparent" />
                                                    </div>

                                                    <div className="p-8 flex flex-col flex-1 justify-between">
                                                        <div>
                                                            <h3 className="text-xl font-black text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">
                                                                {sub.name}
                                                            </h3>
                                                            <p className="text-gray-500 font-medium text-sm line-clamp-2 mb-6">
                                                                {sub.description || `Expert professionals specialized in ${sub.name.toLowerCase()} services.`}
                                                            </p>
                                                        </div>

                                                        <button
                                                            onClick={() => setOpenSubCategory(sub)}
                                                            className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-black active:scale-95 transition-all flex items-center justify-center gap-3 shadow-xl shadow-gray-200"
                                                        >
                                                            Get Pricing
                                                            <ArrowRight className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </motion.div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="bg-white rounded-[3rem] p-20 text-center border-2 border-dashed border-gray-200">
                                            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                                <Search className="w-10 h-10 text-gray-300" />
                                            </div>
                                            <h3 className="text-xl font-black text-gray-900 mb-2">No specialties listed yet</h3>
                                            <p className="text-gray-500 font-medium">We're currently updating the service catalog for this category.</p>
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </main>
                </div>
            </div>

            {/* Request Modal */}
            {openSubCategory && (
                <RequestModal
                    initialCategory={selectedCategory!}
                    onClose={() => setOpenSubCategory(null)}
                />
            )}
        </div>
    )
}

export default function BrowseServices() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
            </div>
        }>
            <BrowseContent />
        </Suspense>
    )
}
