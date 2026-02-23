'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Loader2, Save, ArrowLeft, Check, FolderOpen } from 'lucide-react'

interface Category {
    id: string
    name: string
    description?: string
}

export default function ProviderServicesPage() {
    const router = useRouter()
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [categories, setCategories] = useState<Category[]>([])
    const [selectedCategories, setSelectedCategories] = useState<string[]>([])
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    useEffect(() => {
        loadData()
    }, [])

    const loadData = async () => {
        try {
            const [catRes, profileRes] = await Promise.all([
                fetch('/api/categories'),
                fetch('/api/provider/profile')
            ])

            const catData = await catRes.json()
            const profileData = await profileRes.json()

            if (catData.success) {
                setCategories(catData.data)
            }

            if (profileData.success && profileData.data.categories) {
                // profileData.data.categories is array of ProviderCategory objects { categoryId, category: {...} }
                const currentIds = profileData.data.categories.map((pc: any) => pc.categoryId)
                setSelectedCategories(currentIds)
            }
        } catch (err) {
            setError('Failed to load data')
        } finally {
            setLoading(false)
        }
    }

    const toggleCategory = (categoryId: string) => {
        setSelectedCategories(prev =>
            prev.includes(categoryId)
                ? prev.filter(id => id !== categoryId)
                : [...prev, categoryId]
        )
        setSuccess('')
    }

    const handleSave = async () => {
        setSaving(true)
        setError('')
        setSuccess('')

        try {
            const res = await fetch('/api/provider/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ categories: selectedCategories })
            })
            const data = await res.json()

            if (data.success) {
                setSuccess('Services updated successfully')
                setTimeout(() => router.push('/provider/dashboard'), 1500)
            } else {
                setError(data.error || 'Failed to update')
            }
        } catch {
            setError('Failed to update')
        } finally {
            setSaving(false)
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
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto space-y-8">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Manage Services</h1>
                        <p className="mt-2 text-gray-600">Select the categories of services you offer.</p>
                    </div>
                    <Link
                        href="/provider/dashboard"
                        className="flex items-center gap-2 text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Dashboard
                    </Link>
                </div>

                {error && (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="p-4 bg-green-50 border border-green-200 rounded-xl text-green-700">
                        {success}
                    </div>
                )}

                <div className="bg-white rounded-2xl shadow-xl p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <FolderOpen className="w-6 h-6 text-blue-600" />
                        <h2 className="text-xl font-bold text-gray-900">Select Categories</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {categories.map((cat) => (
                            <button
                                key={cat.id}
                                onClick={() => toggleCategory(cat.id)}
                                disabled={saving}
                                className={`p-4 rounded-xl border-2 text-left transition-all ${selectedCategories.includes(cat.id)
                                        ? 'border-blue-600 bg-blue-50'
                                        : 'border-gray-200 hover:border-gray-300'
                                    } disabled:opacity-50 disabled:cursor-not-allowed flex justify-between items-start group`}
                            >
                                <div>
                                    <div className="font-semibold text-gray-900 group-hover:text-blue-700 transition-colors">{cat.name}</div>
                                    {cat.description && (
                                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{cat.description}</p>
                                    )}
                                </div>
                                {selectedCategories.includes(cat.id) && (
                                    <Check className="w-5 h-5 text-blue-600 flex-shrink-0" />
                                )}
                            </button>
                        ))}
                    </div>

                    <div className="mt-8 flex justify-end">
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-semibold transition-colors disabled:opacity-50"
                        >
                            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                            Save Changes
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
