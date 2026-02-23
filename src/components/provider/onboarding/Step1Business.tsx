'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Building2, ChevronRight, Loader2, Camera, MapPin } from 'lucide-react'
import Image from 'next/image'
import MediaUpload from '@/components/MediaUpload'

const businessSchema = z.object({
    businessName: z.string().min(2, 'Business name must be at least 2 characters').max(100),
    headline: z.string().max(60, 'Headline must be 60 characters or less').optional(),
    bio: z.string().max(500, 'Bio must be 500 characters or less').optional(),
    serviceRadiusMiles: z.number().min(5).max(100),
    profilePhoto: z.string().optional(),
})

type BusinessFormData = z.infer<typeof businessSchema>

interface Props {
    data: any
    onSave: (data: any) => Promise<void>
    saving: boolean
}

export default function Step1Business({ data, onSave, saving }: Props) {
    const {
        register,
        handleSubmit,
        watch,
        setValue,
        formState: { errors },
    } = useForm<BusinessFormData>({
        resolver: zodResolver(businessSchema),
        defaultValues: {
            businessName: data?.businessName || '',
            headline: data?.headline || '',
            bio: data?.bio || '',
            serviceRadiusMiles: data?.serviceRadiusMiles || 25,
            profilePhoto: data?.profilePhoto || '',
        },
    })

    const watchedValues = watch()

    const onSubmit = (formData: BusinessFormData) => {
        onSave(formData)
    }

    return (
        <div className="p-8">
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <Building2 className="w-6 h-6 text-blue-600" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900">Tell us about your business</h2>
                </div>
                <p className="text-gray-600 ml-16">
                    Let customers know who you are and what makes you great
                </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Profile Photo */}
                <div className="flex justify-center">
                    <div className="relative">
                        {watchedValues.profilePhoto ? (
                            <div className="relative w-32 h-32 rounded-full overflow-hidden border-4 border-blue-100 shadow-xl">
                                <Image
                                    src={watchedValues.profilePhoto}
                                    alt="Profile"
                                    fill
                                    className="object-cover"
                                    unoptimized
                                />
                                <button
                                    type="button"
                                    onClick={() => setValue('profilePhoto', '')}
                                    className="absolute bottom-2 right-2 bg-white p-2 rounded-full shadow-lg border border-gray-200 text-red-500 hover:text-red-600 hover:bg-red-50 transition-all"
                                >
                                    <Camera className="w-4 h-4" />
                                </button>
                            </div>
                        ) : (
                            <div className="w-32 h-32">
                                <MediaUpload
                                    onUploadComplete={(url) => setValue('profilePhoto', url)}
                                    folder="provider-profiles"
                                    accept="image/*"
                                    className="w-full h-full rounded-full overflow-hidden [&>div]:rounded-full [&>div]:p-2 [&>div]:h-full [&>div]:w-full [&>div]:border-4 [&>div]:border-dashed [&>div]:border-blue-300 [&>div]:bg-blue-50"
                                />
                            </div>
                        )}
                        <p className="text-xs text-center text-gray-500 mt-2 font-medium">Profile Photo</p>
                    </div>
                </div>

                {/* Business Name */}
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Business Name <span className="text-red-500">*</span>
                    </label>
                    <input
                        {...register('businessName')}
                        type="text"
                        disabled={saving}
                        placeholder="e.g., ABC Plumbing Services"
                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all ${errors.businessName ? 'border-red-500' : 'border-gray-300'
                            }`}
                    />
                    {errors.businessName && (
                        <p className="text-red-600 text-sm mt-1">{errors.businessName.message}</p>
                    )}
                </div>

                {/* Headline */}
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Professional Headline
                    </label>
                    <input
                        {...register('headline')}
                        type="text"
                        disabled={saving}
                        placeholder="e.g., Licensed Plumber with 10+ years experience"
                        maxLength={60}
                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all ${errors.headline ? 'border-red-500' : 'border-gray-300'
                            }`}
                    />
                    <div className="flex justify-between items-center mt-1">
                        {errors.headline && <p className="text-red-600 text-sm">{errors.headline.message}</p>}
                        <div className={`text-xs text-gray-400 ml-auto`}>
                            {watchedValues.headline?.length || 0}/60
                        </div>
                    </div>
                </div>

                {/* Bio */}
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Short Bio
                    </label>
                    <textarea
                        {...register('bio')}
                        disabled={saving}
                        placeholder="Tell customers about your experience, expertise, and what makes you stand out..."
                        rows={4}
                        maxLength={500}
                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 resize-none outline-none transition-all ${errors.bio ? 'border-red-500' : 'border-gray-300'
                            }`}
                    />
                    <div className="flex justify-between items-center mt-1">
                        {errors.bio && <p className="text-red-600 text-sm">{errors.bio.message}</p>}
                        <div className={`text-xs text-gray-400 ml-auto`}>
                            {watchedValues.bio?.length || 0}/500
                        </div>
                    </div>
                </div>

                {/* Service Radius */}
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                        <MapPin className="w-4 h-4 inline mr-1" />
                        Service Radius
                    </label>
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6">
                        <div className="flex items-center gap-4">
                            <input
                                {...register('serviceRadiusMiles', { valueAsNumber: true })}
                                type="range"
                                min="5"
                                max="100"
                                className="flex-1 accent-blue-600 h-2 bg-blue-200 rounded-full appearance-none cursor-pointer"
                            />
                            <div className="w-20 text-center">
                                <div className="text-2xl font-bold text-blue-600">{watchedValues.serviceRadiusMiles}</div>
                                <div className="text-xs text-gray-500 font-medium">miles</div>
                            </div>
                        </div>
                        <p className="text-sm text-gray-600 mt-3 text-center">
                            You'll receive leads within this distance from your location
                        </p>
                    </div>
                </div>

                {/* Action Button */}
                <div className="flex justify-end pt-6 border-t">
                    <button
                        type="submit"
                        disabled={saving}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {saving && <Loader2 className="w-5 h-5 animate-spin" />}
                        Continue
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            </form>
        </div>
    )
}
