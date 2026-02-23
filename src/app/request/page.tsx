'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, ArrowRight, Check, Calendar, DollarSign, FileText, MapPin, Image as ImageIcon, Video } from 'lucide-react'
import MediaUpload from '@/components/MediaUpload'
import AutoDetectLocation, { LocationData } from '@/components/AutoDetectLocation'

interface Service {
    id: string
    name: string
    basePriceMin?: number
    basePriceMax?: number
}

interface Category {
    id: string
    name: string
    slug: string
    services: Service[]
}

interface MediaItem {
    url: string
    type: 'image' | 'video' | 'embed'
    thumbnailUrl?: string
    publicId?: string
    duration?: number
}

function RequestFormContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const preselectedCategory = searchParams.get('category') || ''

    const [step, setStep] = useState(1)
    const [categories, setCategories] = useState<Category[]>([])
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState(false)

    const [formData, setFormData] = useState({
        categoryId: preselectedCategory,
        serviceId: '',
        title: '',
        description: '',
        zipCode: '',
        city: '',
        state: '',
        latitude: null as number | null,
        longitude: null as number | null,
        budgetMin: '',
        budgetMax: '',
        preferredDate: '',
        scheduleType: 'flexible' as 'flexible' | 'specific',
    })

    const [mediaItems, setMediaItems] = useState<MediaItem[]>([])

    useEffect(() => {
        fetch('/api/categories')
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    setCategories(data.data)
                    if (preselectedCategory) {
                        setFormData(prev => ({ ...prev, categoryId: preselectedCategory }))
                    }
                }
                setLoading(false)
            })
            .catch(() => setLoading(false))
    }, [preselectedCategory])

    const selectedCategory = categories.find(c => c.id === formData.categoryId)

    const updateForm = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }))
        setError('')
    }

    const handleLocationSelect = (loc: LocationData) => {
        setFormData(prev => ({
            ...prev,
            city: loc.city,
            state: loc.state,
            zipCode: loc.zipCode,
            latitude: loc.latitude,
            longitude: loc.longitude,
            country: loc.country
        }))
        setError('')
    }

    const validateStep = (stepNum: number): boolean => {
        switch (stepNum) {
            case 1:
                if (!formData.categoryId) {
                    setError('Please select a category')
                    return false
                }
                return true
            case 2:
                if (formData.title.length < 10) {
                    setError('Title must be at least 10 characters')
                    return false
                }
                if (formData.description.length < 50) {
                    setError('Description must be at least 50 characters')
                    return false
                }
                return true
            case 3:
                // Media is optional
                return true
            case 4:
                if (!formData.zipCode || formData.zipCode.length < 5) {
                    setError('Please enter a valid ZIP code or detect location')
                    return false
                }
                return true
            default:
                return true
        }
    }

    const nextStep = () => {
        if (validateStep(step)) {
            setStep(prev => prev + 1)
            setError('')
        }
    }

    const prevStep = () => {
        setStep(prev => prev - 1)
        setError('')
    }

    const handleSubmit = async () => {
        if (!validateStep(4)) return

        setSubmitting(true)
        setError('')

        try {
            const res = await fetch('/api/requests/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    budgetMin: formData.budgetMin ? Number(formData.budgetMin) : undefined,
                    budgetMax: formData.budgetMax ? Number(formData.budgetMax) : undefined,
                    media: mediaItems
                }),
            })

            const data = await res.json()

            if (data.success) {
                setSuccess(true)
                setTimeout(() => router.push('/dashboard'), 2000)
            } else {
                if (data.error?.includes('sign in')) {
                    setError('Please sign in to post a request. Redirecting...')
                    setTimeout(() => router.push('/login?redirect=/request'), 2000)
                } else {
                    const errorMsg = data.error || 'Failed to submit request'
                    const details = data.details?.fieldErrors
                        ? Object.entries(data.details.fieldErrors)
                            .map(([field, msgs]) => `${field}: ${(msgs as string[]).join(', ')}`)
                            .join('; ')
                        : ''
                    setError(details ? `${errorMsg}: ${details}` : errorMsg)
                }
            }
        } catch {
            setError('Something went wrong. Please try again.')
        }
        setSubmitting(false)
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        )
    }

    if (success) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md text-center">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Check className="w-8 h-8 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Request Posted!</h2>
                    <p className="text-gray-600">Redirecting you to your dashboard...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="max-w-2xl mx-auto px-4">
                {/* Progress Bar */}
                <div className="mb-8">
                    <div className="flex justify-between items-center mb-4">
                        {[1, 2, 3, 4].map((num) => (
                            <div key={num} className="flex items-center">
                                <div
                                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors ${step >= num
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-200 text-gray-500'
                                        }`}
                                >
                                    {step > num ? <Check className="w-5 h-5" /> : num}
                                </div>
                                {num < 4 && (
                                    <div
                                        className={`w-12 sm:w-20 h-1 mx-2 ${step > num ? 'bg-blue-600' : 'bg-gray-200'
                                            }`}
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                    <div className="flex justify-between text-xs sm:text-sm text-gray-500 font-medium">
                        <span>Category</span>
                        <span>Details</span>
                        <span>Media</span>
                        <span>Location</span>
                    </div>
                </div>

                {/* Form Card */}
                <div className="bg-white rounded-2xl shadow-xl p-8 min-h-[500px] flex flex-col">
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
                            {error}
                        </div>
                    )}

                    <div className="flex-1">
                        {/* Step 1: Category Selection */}
                        {step === 1 && (
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                                    What service do you need?
                                </h2>

                                <div className="space-y-3 mb-6">
                                    {categories.map((cat) => (
                                        <button
                                            key={cat.id}
                                            type="button"
                                            onClick={() => updateForm('categoryId', cat.id)}
                                            className={`w-full p-4 rounded-xl border-2 text-left transition-all ${formData.categoryId === cat.id
                                                ? 'border-blue-600 bg-blue-50'
                                                : 'border-gray-200 hover:border-gray-300'
                                                }`}
                                        >
                                            <div className="font-semibold text-gray-900">{cat.name}</div>
                                            <div className="text-sm text-gray-500">{cat.services.length} services available</div>
                                        </button>
                                    ))}
                                </div>

                                {selectedCategory && selectedCategory.services.length > 0 && (
                                    <div className="mt-6">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Specific service (optional)
                                        </label>
                                        <select
                                            value={formData.serviceId}
                                            onChange={(e) => updateForm('serviceId', e.target.value)}
                                            className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        >
                                            <option value="">Select a service...</option>
                                            {selectedCategory.services.map((service) => (
                                                <option key={service.id} value={service.id}>
                                                    {service.name} (${service.basePriceMin} - ${service.basePriceMax})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Step 2: Job Details */}
                        {step === 2 && (
                            <div>
                                <div className="flex items-center gap-3 mb-6">
                                    <FileText className="w-6 h-6 text-blue-600" />
                                    <h2 className="text-2xl font-bold text-gray-900">Describe your project</h2>
                                </div>

                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Job Title *
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.title}
                                            onChange={(e) => updateForm('title', e.target.value)}
                                            placeholder="e.g., Need bathroom faucet replaced"
                                            className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        />
                                        <p className="text-sm text-gray-500 mt-1">
                                            {formData.title.length}/10 characters minimum
                                        </p>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Description *
                                        </label>
                                        <textarea
                                            value={formData.description}
                                            onChange={(e) => updateForm('description', e.target.value)}
                                            placeholder="Provide details about your project. Include the scope, any specific requirements, materials needed, etc."
                                            rows={8}
                                            className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                                        />
                                        <p className="text-sm text-gray-500 mt-1">
                                            {formData.description.length}/50 characters minimum
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Step 3: Media Upload */}
                        {step === 3 && (
                            <div>
                                <div className="flex items-center gap-3 mb-6">
                                    <ImageIcon className="w-6 h-6 text-blue-600" />
                                    <h2 className="text-2xl font-bold text-gray-900">Add Photos or Video</h2>
                                </div>
                                <p className="text-gray-600 mb-6">
                                    Photos help providers understand the job better. You can upload multiple images or short videos (max 60s).
                                </p>

                                <div className="grid grid-cols-2 gap-4 mb-6">
                                    {mediaItems.map((item, idx) => (
                                        <div key={idx} className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden border border-gray-200 group">
                                            {item.type === 'video' ? (
                                                <video src={item.url} className="w-full h-full object-cover" />
                                            ) : (
                                                <img src={item.url} alt="" className="w-full h-full object-cover" />
                                            )}
                                            <button
                                                onClick={() => setMediaItems(prev => prev.filter((_, i) => i !== idx))}
                                                className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                                            >
                                                <div className="w-4 h-4 text-xs font-bold flex items-center justify-center">X</div>
                                            </button>
                                        </div>
                                    ))}

                                    {mediaItems.length < 5 && (
                                        <div className="aspect-square">
                                            <MediaUpload
                                                onUploadComplete={(url, type, meta) => {
                                                    setMediaItems(prev => [...prev, {
                                                        url,
                                                        type,
                                                        publicId: meta?.publicId,
                                                        thumbnailUrl: meta?.thumbnailUrl,
                                                        duration: meta?.duration
                                                    }])
                                                }}
                                                folder="requests"
                                                accept="image/*,video/*"
                                                className="h-full"
                                            />
                                        </div>
                                    )}
                                </div>
                                <p className="text-sm text-gray-500 text-center">
                                    You can upload up to 5 items.
                                </p>
                            </div>
                        )}

                        {/* Step 4: Location & Schedule */}
                        {step === 4 && (
                            <div>
                                <div className="flex items-center gap-3 mb-6">
                                    <MapPin className="w-6 h-6 text-blue-600" />
                                    <h2 className="text-2xl font-bold text-gray-900">Location & Timing</h2>
                                </div>

                                <div className="space-y-8">
                                    {/* Location */}
                                    <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
                                        <label className="block text-sm font-semibold text-gray-900 mb-4">
                                            Where is the user located?
                                        </label>
                                        <div className="space-y-4">
                                            <AutoDetectLocation
                                                onLocationDetected={handleLocationSelect}
                                                buttonText="Detect my location automatically"
                                                className="w-full"
                                            />

                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">City</label>
                                                    <input
                                                        type="text"
                                                        value={formData.city}
                                                        onChange={(e) => updateForm('city', e.target.value)}
                                                        className="w-full p-3 border border-gray-300 rounded-lg"
                                                        placeholder="City"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">State</label>
                                                    <input
                                                        type="text"
                                                        value={formData.state}
                                                        onChange={(e) => updateForm('state', e.target.value)}
                                                        className="w-full p-3 border border-gray-300 rounded-lg"
                                                        placeholder="State"
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-gray-500 mb-1">ZIP Code *</label>
                                                <input
                                                    type="text"
                                                    value={formData.zipCode}
                                                    onChange={(e) => updateForm('zipCode', e.target.value)}
                                                    className="w-full p-3 border border-gray-300 rounded-lg"
                                                    placeholder="ZIP Code"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Schedule */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-900 mb-3">
                                            When do you need this?
                                        </label>
                                        <div className="grid grid-cols-2 gap-4 mb-4">
                                            <button
                                                type="button"
                                                onClick={() => updateForm('scheduleType', 'flexible')}
                                                className={`p-4 rounded-xl border-2 text-center transition-all ${formData.scheduleType === 'flexible'
                                                    ? 'border-blue-600 bg-blue-50'
                                                    : 'border-gray-200 hover:border-gray-300'
                                                    }`}
                                            >
                                                <div className="font-semibold">Flexible</div>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => updateForm('scheduleType', 'specific')}
                                                className={`p-4 rounded-xl border-2 text-center transition-all ${formData.scheduleType === 'specific'
                                                    ? 'border-blue-600 bg-blue-50'
                                                    : 'border-gray-200 hover:border-gray-300'
                                                    }`}
                                            >
                                                <div className="font-semibold">Specific Date</div>
                                            </button>
                                        </div>
                                        {formData.scheduleType === 'specific' && (
                                            <input
                                                type="date"
                                                value={formData.preferredDate}
                                                onChange={(e) => updateForm('preferredDate', e.target.value)}
                                                className="w-full p-3 border border-gray-300 rounded-lg"
                                            />
                                        )}
                                    </div>

                                    {/* Budget */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-900 mb-3">
                                            Estimated Budget (Optional)
                                        </label>
                                        <div className="flex gap-4">
                                            <input
                                                type="number"
                                                placeholder="Min $"
                                                value={formData.budgetMin}
                                                onChange={(e) => updateForm('budgetMin', e.target.value)}
                                                className="w-full p-3 border border-gray-300 rounded-lg"
                                            />
                                            <input
                                                type="number"
                                                placeholder="Max $"
                                                value={formData.budgetMax}
                                                onChange={(e) => updateForm('budgetMax', e.target.value)}
                                                className="w-full p-3 border border-gray-300 rounded-lg"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Navigation Buttons */}
                    <div className="flex justify-between mt-8 pt-6 border-t">
                        {step > 1 ? (
                            <button
                                type="button"
                                onClick={prevStep}
                                className="flex items-center gap-2 px-6 py-3 text-gray-600 hover:text-gray-900 font-medium"
                            >
                                <ArrowLeft className="w-5 h-5" />
                                Back
                            </button>
                        ) : (
                            <div />
                        )}

                        {step < 4 ? (
                            <button
                                type="button"
                                onClick={nextStep}
                                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-semibold transition-colors"
                            >
                                Continue
                                <ArrowRight className="w-5 h-5" />
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={handleSubmit}
                                disabled={submitting}
                                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {submitting ? (
                                    <>
                                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                                        Submitting...
                                    </>
                                ) : (
                                    <>
                                        <Check className="w-5 h-5" />
                                        Post Request
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default function RequestPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        }>
            <RequestFormContent />
        </Suspense>
    )
}
