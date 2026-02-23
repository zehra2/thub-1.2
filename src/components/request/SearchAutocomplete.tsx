'use client'

import { useState, useEffect, useRef } from 'react'
import { Search, MapPin, ArrowRight, Loader2, Sparkles } from 'lucide-react'
import RequestModal from './RequestModal'

export default function SearchAutocomplete() {
    const [query, setQuery] = useState('')
    const [zip, setZip] = useState('')
    const [results, setResults] = useState<any[]>([])
    const [loading, setLoading] = useState(false)
    const [isOpen, setIsOpen] = useState(false)
    const [selectedCategory, setSelectedCategory] = useState<any | null>(null)
    const dropdownRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    useEffect(() => {
        if (query.length < 2) {
            setResults([])
            return
        }

        const delayDebounceFn = setTimeout(() => {
            fetchResults()
        }, 300)

        return () => clearTimeout(delayDebounceFn)
    }, [query])

    const fetchResults = async () => {
        setLoading(true)
        try {
            const res = await fetch(`/api/search/autocomplete?q=${encodeURIComponent(query)}`)
            const data = await res.json()
            if (data.success) {
                setResults(data.data)
                setIsOpen(true)
            }
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const handleSelect = async (item: any) => {
        // Fetch full category with questions using the public endpoint
        try {
            const res = await fetch(`/api/categories/${item.id}?includeQuestions=true`)
            const data = await res.json()
            if (data.success) {
                setSelectedCategory(data.data)
                setIsOpen(false)
                setQuery(item.name)
            }
        } catch (err) {
            console.error('Failed to select category:', err)
        }
    }

    return (
        <div className="max-w-4xl mx-auto relative">
            <div className="relative z-20 bg-white/10 backdrop-blur-xl rounded-3xl p-3 shadow-2xl border border-white/20 flex flex-col md:flex-row gap-3">
                <div className="flex-1 relative" ref={dropdownRef}>
                    <Search className={`absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 transition-colors ${loading ? 'text-blue-400 animate-pulse' : 'text-gray-400'}`} />
                    <input
                        type="text"
                        placeholder="What service do you need? (e.g. Cleaning, Plumbing)"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onFocus={() => query.length >= 2 && setIsOpen(true)}
                        className="w-full pl-16 pr-6 py-5 rounded-2xl text-gray-900 text-lg md:text-xl font-bold focus:ring-4 focus:ring-blue-500/20 outline-none transition-all placeholder:text-gray-400"
                    />

                    {/* Autocomplete Dropdown */}
                    {isOpen && results.length > 0 && (
                        <div className="absolute top-full left-0 right-0 mt-3 bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300 z-[100]">
                            <div className="p-4 bg-gray-50 border-b flex items-center gap-2">
                                <Sparkles className="w-4 h-4 text-blue-500" />
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Suggestions for "{query}"</span>
                            </div>
                            <div className="max-h-[400px] overflow-y-auto">
                                {results.map((item, idx) => (
                                    <button
                                        key={`${item.type}-${item.id}-${idx}`}
                                        onClick={() => handleSelect(item)}
                                        className="w-full text-left px-8 py-5 hover:bg-blue-50 flex items-center justify-between group transition-all"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className={`p-2 rounded-xl group-hover:bg-blue-600 transition-colors ${item.type === 'category' ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600'}`}>
                                                <Search className="w-5 h-5 group-hover:text-white" />
                                            </div>
                                            <div>
                                                <p className="font-black text-gray-900 group-hover:text-blue-700">{item.name}</p>
                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">{item.type}</p>
                                            </div>
                                        </div>
                                        <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="relative w-full md:w-48">
                    <MapPin className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Zip"
                        value={zip}
                        onChange={(e) => setZip(e.target.value.replace(/\D/g, '').slice(0, 5))}
                        className="w-full pl-14 pr-6 py-5 rounded-2xl text-gray-900 text-lg md:text-xl font-bold focus:ring-4 focus:ring-blue-500/20 outline-none transition-all placeholder:text-gray-400"
                    />
                </div>

                <button
                    onClick={() => query.length > 0 && fetchResults()}
                    className="bg-green-500 hover:bg-green-600 px-10 py-5 rounded-2xl font-black text-lg text-white transition-all transform hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-3 shadow-lg shadow-green-200"
                >
                    Find Pros
                    <ArrowRight className="w-6 h-6" />
                </button>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-4 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-300 relative z-0">
                {['House Cleaning', 'Plumbing', 'Web Design', 'Photography'].map(tag => (
                    <button
                        key={tag}
                        onClick={() => {
                            setQuery(tag)
                            fetchResults()
                        }}
                        className="px-6 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-sm font-bold border border-white/10 transition-all hover:scale-105"
                    >
                        {tag}
                    </button>
                ))}
            </div>

            {selectedCategory && (
                <RequestModal
                    initialCategory={selectedCategory}
                    initialZip={zip}
                    onClose={() => setSelectedCategory(null)}
                />
            )}
        </div>
    )
}
