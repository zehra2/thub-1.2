'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import {
    Hammer, Sparkles, Wrench, Zap, Palette, Leaf,
    Truck, Package, Dumbbell, Camera, Calendar,
    Music, BookOpen, Heart, Car, Search
} from 'lucide-react'

interface Service {
    id: string
    name: string
    slug: string
    basePriceMin?: number
    basePriceMax?: number
}

interface Category {
    id: string
    name: string
    slug: string
    description?: string
    services: Service[]
}

const iconMap: { [key: string]: React.ElementType } = {
    'home-improvement': Hammer,
    'cleaning': Sparkles,
    'plumbing': Wrench,
    'electrical': Zap,
    'painting': Palette,
    'landscaping': Leaf,
    'moving-delivery': Truck,
    'assembly': Package,
    'personal-training': Dumbbell,
    'photography': Camera,
    'event-planning': Calendar,
    'music-lessons': Music,
    'tutoring': BookOpen,
    'beauty-wellness': Heart,
    'auto-repair': Car,
}

export default function CategoriesPage() {
    const searchParams = useSearchParams()
    const searchQuery = searchParams.get('search') || ''
    const zipCode = searchParams.get('zip') || ''

    const [categories, setCategories] = useState<Category[]>([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState(searchQuery)

    useEffect(() => {
        fetch('/api/categories')
            .then(res => res.json())
            .then(data => {
                if (data.success) setCategories(data.data)
                setLoading(false)
            })
            .catch(() => setLoading(false))
    }, [])

    const filteredCategories = categories.filter(cat => {
        if (!filter) return true
        const searchLower = filter.toLowerCase()
        return (
            cat.name.toLowerCase().includes(searchLower) ||
            cat.description?.toLowerCase().includes(searchLower) ||
            cat.services.some(s => s.name.toLowerCase().includes(searchLower))
        )
    })

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading categories...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header Section */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h1 className="text-4xl md:text-5xl font-bold text-center mb-6">
                        Browse Services
                    </h1>
                    <p className="text-xl text-center text-blue-100 mb-8 max-w-2xl mx-auto">
                        Find the right professional for your project
                    </p>

                    {/* Search Filter */}
                    <div className="max-w-xl mx-auto relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Search services..."
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="w-full pl-12 pr-4 py-4 rounded-xl text-gray-900 text-lg focus:ring-4 focus:ring-blue-300 outline-none"
                        />
                    </div>

                    {zipCode && (
                        <p className="text-center text-blue-200 mt-4">
                            Showing results near: <span className="font-semibold">{zipCode}</span>
                        </p>
                    )}
                </div>
            </div>

            {/* Categories Grid */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {filteredCategories.length === 0 ? (
                    <div className="text-center py-16">
                        <p className="text-gray-500 text-lg">No categories found matching "{filter}"</p>
                        <button
                            onClick={() => setFilter('')}
                            className="mt-4 text-blue-600 hover:underline"
                        >
                            Clear search
                        </button>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredCategories.map((cat) => {
                            const IconComponent = iconMap[cat.slug] || Hammer
                            return (
                                <div
                                    key={cat.id}
                                    className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
                                >
                                    <div className="p-6">
                                        <div className="flex items-center gap-4 mb-4">
                                            <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center group-hover:bg-blue-600 transition-colors">
                                                <IconComponent className="w-7 h-7 text-blue-600 group-hover:text-white transition-colors" />
                                            </div>
                                            <div>
                                                <h2 className="text-xl font-bold text-gray-900">{cat.name}</h2>
                                                <p className="text-sm text-gray-500">{cat.services.length} services</p>
                                            </div>
                                        </div>

                                        <p className="text-gray-600 mb-6">{cat.description}</p>

                                        <div className="space-y-3 mb-6">
                                            {cat.services.slice(0, 4).map((service) => (
                                                <div
                                                    key={service.id}
                                                    className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0"
                                                >
                                                    <span className="text-gray-700">{service.name}</span>
                                                    <span className="text-sm text-gray-500 font-medium">
                                                        ${service.basePriceMin} - ${service.basePriceMax}
                                                    </span>
                                                </div>
                                            ))}
                                            {cat.services.length > 4 && (
                                                <p className="text-sm text-gray-400">
                                                    +{cat.services.length - 4} more services
                                                </p>
                                            )}
                                        </div>

                                        <Link
                                            href={`/request?category=${cat.id}`}
                                            className="block w-full text-center bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 rounded-xl hover:from-blue-700 hover:to-blue-800 font-semibold transition-all transform hover:scale-[1.02]"
                                        >
                                            Post a Job
                                        </Link>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>

            {/* CTA Section */}
            <div className="bg-gray-900 text-white py-16">
                <div className="max-w-4xl mx-auto text-center px-4">
                    <h2 className="text-3xl font-bold mb-4">Can&apos;t find what you&apos;re looking for?</h2>
                    <p className="text-gray-400 mb-8">Post a custom job and let professionals come to you</p>
                    <Link
                        href="/request"
                        className="inline-block bg-blue-600 hover:bg-blue-700 px-8 py-4 rounded-xl font-semibold text-lg transition-colors"
                    >
                        Post a Custom Job
                    </Link>
                </div>
            </div>
        </div>
    )
}
