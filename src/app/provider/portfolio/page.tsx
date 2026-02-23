'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Plus, Trash2, Edit2, Link as LinkIcon, Image as ImageIcon, Video, Loader2, ArrowLeft, X } from 'lucide-react'
import MediaUpload from '@/components/MediaUpload'
import SocialEmbed from '@/components/SocialEmbed'

interface MediaItem {
    id: string
    type: 'image' | 'video' | 'embed'
    url: string
    thumbnailUrl?: string
    caption?: string
    providerId: string
    createdAt: string
}

export default function ProviderPortfolioPage() {
    const router = useRouter()
    const [loading, setLoading] = useState(true)
    const [providerId, setProviderId] = useState<string | null>(null)
    const [mediaItems, setMediaItems] = useState<MediaItem[]>([])
    const [showUpload, setShowUpload] = useState(false)
    const [showEmbedInput, setShowEmbedInput] = useState(false)
    const [embedUrl, setEmbedUrl] = useState('')
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    useEffect(() => {
        loadData()
    }, [])

    const loadData = async () => {
        try {
            // value1: profile
            const profileRes = await fetch('/api/provider/profile')
            const profileData = await profileRes.json()

            if (profileData.success && profileData.data) {
                const pid = profileData.data.id
                setProviderId(pid)

                // value2: media based on pid
                const mediaRes = await fetch(`/api/media?providerId=${pid}`)
                const mediaData = await mediaRes.json()
                if (mediaData.success) {
                    setMediaItems(mediaData.data)
                }
            } else {
                router.push('/login')
            }
        } catch (err) {
            setError('Failed to load portfolio')
        } finally {
            setLoading(false)
        }
    }

    const handleUploadComplete = async (url: string, type: 'image' | 'video', metadata?: any) => {
        if (!providerId) return
        setSaving(true)
        setError('')

        try {
            const res = await fetch('/api/media', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    providerId,
                    type,
                    url,
                    thumbnailUrl: type === 'video' ? metadata?.thumbnailUrl : undefined,
                    duration: type === 'video' ? metadata?.duration : undefined,
                    caption: '',
                    altText: ''
                })
            })

            const data = await res.json()
            if (data.success) {
                setSuccess('Media added successfully')
                setShowUpload(false)
                // Reload or append?
                loadData()
            } else {
                setError(data.error || 'Failed to save media record')
            }
        } catch (err) {
            setError('Failed to save media')
        } finally {
            setSaving(false)
        }
    }

    const handleAddEmbed = async () => {
        if (!providerId || !embedUrl) return
        setSaving(true)
        setError('')

        try {
            const res = await fetch('/api/media', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    providerId,
                    type: 'embed',
                    url: embedUrl,
                    caption: '',
                    altText: ''
                })
            })

            const data = await res.json()
            if (data.success) {
                setSuccess('Link added successfully')
                setEmbedUrl('')
                setShowEmbedInput(false)
                loadData()
            } else {
                setError(data.error || 'Failed to add link')
            }
        } catch (err) {
            setError('Failed to add link')
        } finally {
            setSaving(false)
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this specific item?')) return
        try {
            const res = await fetch(`/api/media/${id}`, { method: 'DELETE' })
            if (res.ok) {
                setMediaItems(prev => prev.filter(m => m.id !== id))
                setSuccess('Item deleted')
            } else {
                setError('Failed to delete')
            }
        } catch (err) {
            setError('Failed to delete')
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
            <div className="max-w-6xl mx-auto space-y-8">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Portfolio</h1>
                        <p className="mt-2 text-gray-600">Showcase your work with photos and videos.</p>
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

                {/* Actions */}
                <div className="flex gap-4">
                    <button
                        onClick={() => { setShowUpload(!showUpload); setShowEmbedInput(false); }}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                    >
                        {showUpload ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                        {showUpload ? 'Cancel' : 'Add Photo/Video'}
                    </button>
                    <button
                        onClick={() => { setShowEmbedInput(!showEmbedInput); setShowUpload(false); }}
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-lg font-medium transition-colors"
                    >
                        {showEmbedInput ? <X className="w-4 h-4" /> : <LinkIcon className="w-4 h-4" />}
                        {showEmbedInput ? 'Cancel' : 'Add Social Link'}
                    </button>
                </div>

                {/* Upload Section */}
                {showUpload && (
                    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
                        <h3 className="text-lg font-semibold mb-4">Upload Media</h3>
                        <MediaUpload
                            onUploadComplete={handleUploadComplete}
                            folder="portfolio"
                            accept="image/*,video/*"
                            maxSizeMB={50} // 50MB for videos
                        />
                    </div>
                )}

                {/* Embed Input Section */}
                {showEmbedInput && (
                    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 max-w-lg">
                        <h3 className="text-lg font-semibold mb-4">Add Social Media Link</h3>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={embedUrl}
                                onChange={(e) => setEmbedUrl(e.target.value)}
                                placeholder="Paste YouTube, Instagram, or TikTok URL"
                                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            />
                            <button
                                onClick={handleAddEmbed}
                                disabled={!embedUrl || saving}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
                            >
                                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Add'}
                            </button>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                            Supported: YouTube videos, Instagram posts/reels, TikTok videos.
                        </p>
                    </div>
                )}

                {/* Gallery */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {mediaItems.map((item) => (
                        <div key={item.id} className="group relative bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
                            <div className="aspect-square relative bg-gray-100">
                                {item.type === 'image' ? (
                                    // Use standard img tag for external URLs if domain not allowed in next.config
                                    // But MediaUpload usually returns allowed domains.
                                    // Using unoptimized to be safe.
                                    <img
                                        src={item.url}
                                        alt="Portfolio item"
                                        className="w-full h-full object-cover"
                                    />
                                ) : item.type === 'video' ? (
                                    <video src={item.url} controls className="w-full h-full object-cover" />
                                ) : (
                                    <SocialEmbed url={item.url} className="w-full h-full" />
                                )}

                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                    <button
                                        onClick={() => handleDelete(item.id)}
                                        className="p-2 bg-white rounded-full text-red-600 hover:text-red-700 hover:bg-red-50 transition-colors"
                                        title="Delete"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                            <div className="p-3">
                                <div className="flex items-center gap-2 text-xs text-cool-gray-500 mb-1">
                                    {item.type === 'image' && <ImageIcon className="w-3 h-3" />}
                                    {item.type === 'video' && <Video className="w-3 h-3" />}
                                    {item.type === 'embed' && <LinkIcon className="w-3 h-3" />}
                                    <span className="capitalize">{item.type}</span>
                                </div>
                                {item.caption && (
                                    <p className="text-sm text-gray-700 line-clamp-2">{item.caption}</p>
                                )}
                            </div>
                        </div>
                    ))}

                    {mediaItems.length === 0 && !loading && (
                        <div className="col-span-full py-12 text-center text-gray-500 bg-white rounded-xl border border-dashed border-gray-300">
                            <ImageIcon className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                            <p className="text-lg font-medium">Your portfolio is empty</p>
                            <p className="text-sm">Add photos or videos to showcase your work to customers.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
