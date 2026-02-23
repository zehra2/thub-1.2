'use client'

import { useState, useEffect, FormEvent } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Loader2, Save, User, MapPin, Briefcase } from 'lucide-react'
import MediaUpload from '@/components/MediaUpload'

export default function ProviderSettingsPage() {
    const router = useRouter()
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [provider, setProvider] = useState<any>(null)
    const [msg, setMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null)

    // Form states
    const [formData, setFormData] = useState({
        businessName: '',
        headline: '',
        bio: '',
        serviceRadiusMiles: 25,
    })

    useEffect(() => {
        fetchProfile()
    }, [])

    const fetchProfile = async () => {
        try {
            const res = await fetch('/api/provider/profile')
            const data = await res.json()
            if (data.success) {
                setProvider(data.data)
                setFormData({
                    businessName: data.data.businessName || '',
                    headline: data.data.headline || '',
                    bio: data.data.bio || '',
                    serviceRadiusMiles: data.data.serviceRadiusMiles || 25,
                })
            } else {
                router.push('/login')
            }
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    const handleUpdate = async (e: FormEvent) => {
        e.preventDefault()
        setMsg(null)
        setSaving(true)

        try {
            const res = await fetch('/api/provider/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            })
            const data = await res.json()
            if (data.success) {
                setMsg({ type: 'success', text: 'Business profile updated' })
                setProvider(data.data)
            } else {
                setMsg({ type: 'error', text: data.error || 'Update failed' })
            }
        } catch (error) {
            setMsg({ type: 'error', text: 'Unexpected error' })
        } finally {
            setSaving(false)
        }
    }

    const handlePhotoUpload = async (url: string) => {
        try {
            const res = await fetch('/api/provider/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ profilePhoto: url })
            })
            if (res.ok) {
                const data = await res.json()
                setProvider(data.data)
                setMsg({ type: 'success', text: 'Profile photo updated' })
            }
        } catch (error) {
            console.error(error)
        }
    }

    if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>
    if (!provider) return null

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto space-y-8">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Provider Settings</h1>
                        <p className="mt-2 text-gray-600">Manage your public business profile.</p>
                    </div>
                    <Link
                        href="/provider/dashboard"
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                        &larr; Back to Dashboard
                    </Link>
                </div>

                {msg && (
                    <div className={`p-4 rounded-lg ${msg.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                        {msg.text}
                    </div>
                )}

                {/* Profile Photo */}
                <div className="bg-white shadow rounded-2xl p-6 sm:p-8">
                    <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
                        <User className="w-5 h-5" /> Business Profile Photo
                    </h2>
                    <div className="flex flex-col sm:flex-row items-center gap-8">
                        <div className="relative w-32 h-32 rounded-full overflow-hidden bg-gray-100 border-4 border-white shadow-lg">
                            {provider.profilePhoto ? (
                                <img
                                    src={provider.profilePhoto}
                                    alt={provider.businessName}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-gray-300">
                                    {provider.businessName?.charAt(0).toUpperCase()}
                                </div>
                            )}
                        </div>
                        <div className="flex-1 w-full sm:w-auto">
                            <MediaUpload
                                onUploadComplete={handlePhotoUpload}
                                folder="provider-profiles"
                                accept="image/*"
                                maxSizeMB={5}
                                className="max-w-xs"
                            />
                        </div>
                    </div>
                </div>

                {/* Business Info */}
                <div className="bg-white shadow rounded-2xl p-6 sm:p-8">
                    <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
                        <Briefcase className="w-5 h-5" /> Business Information
                    </h2>
                    <form onSubmit={handleUpdate} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Business Name</label>
                            <input
                                type="text"
                                value={formData.businessName}
                                onChange={e => setFormData({ ...formData, businessName: e.target.value })}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-4 py-2 border"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Headline</label>
                            <input
                                type="text"
                                value={formData.headline}
                                onChange={e => setFormData({ ...formData, headline: e.target.value })}
                                placeholder="e.g. Expert Plumber with 10 years experience"
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-4 py-2 border"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Bio / Description</label>
                            <textarea
                                value={formData.bio}
                                onChange={e => setFormData({ ...formData, bio: e.target.value })}
                                rows={4}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-4 py-2 border"
                            />
                        </div>

                        <hr className="border-gray-100" />

                        <div>
                            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
                                <MapPin className="w-5 h-5" /> Service Area
                            </h3>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Service Radius (Miles)</label>
                                <div className="flex items-center gap-4 mt-2">
                                    <input
                                        type="range"
                                        min="5"
                                        max="100"
                                        step="5"
                                        value={formData.serviceRadiusMiles}
                                        onChange={e => setFormData({ ...formData, serviceRadiusMiles: parseInt(e.target.value) })}
                                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                    />
                                    <span className="text-sm font-medium text-gray-900 w-12 text-center">
                                        {formData.serviceRadiusMiles} mi
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end pt-4 gap-4">
                            <Link
                                href="/provider/services"
                                className="px-4 py-2 text-sm text-blue-600 hover:text-blue-800 font-medium"
                            >
                                Manage Services
                            </Link>
                            <Link
                                href="/profile/settings/account"
                                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 font-medium"
                            >
                                Edit Login Details
                            </Link>
                            <button
                                type="submit"
                                disabled={saving}
                                className="flex items-center justify-center px-6 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                            >
                                {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                                Save Profile
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}
