'use client'

import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Award, ChevronLeft, ChevronRight, Loader2, Upload, CheckCircle2, X, Star } from 'lucide-react'
import MediaUpload from '@/components/MediaUpload'

const experienceSchema = z.object({
    yearsExperience: z.number().min(0).max(60),
    hasInsurance: z.boolean(),
    insuranceDocUrl: z.string().optional(),
    hasBackgroundCheck: z.boolean(),
    backgroundCheckDocUrl: z.string().optional(),
    standOutPoints: z.array(z.string().min(2, 'Point must be at least 2 chars')).min(3, 'At least 3 points required').max(5),
})

type ExperienceFormData = z.infer<typeof experienceSchema>

interface Props {
    data: any
    onSave: (data: any) => Promise<void>
    onBack: () => void
    saving: boolean
}

export default function Step2Experience({ data, onSave, onBack, saving }: Props) {
    const {
        register,
        handleSubmit,
        control,
        watch,
        setValue,
        formState: { errors },
    } = useForm<ExperienceFormData>({
        resolver: zodResolver(experienceSchema),
        defaultValues: {
            yearsExperience: data?.yearsExperience || 0,
            hasInsurance: data?.hasInsurance || false,
            insuranceDocUrl: data?.insuranceDocUrl || '',
            hasBackgroundCheck: data?.hasBackgroundCheck || false,
            backgroundCheckDocUrl: data?.backgroundCheckDocUrl || '',
            standOutPoints: data?.standOutPoints?.length >= 3 ? data.standOutPoints : ['', '', ''],
        },
    })

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'standOutPoints' as never,
    })

    const watchedValues = watch()

    const onSubmit = (formData: ExperienceFormData) => {
        onSave(formData)
    }

    return (
        <div className="p-8">
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                        <Award className="w-6 h-6 text-purple-600" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900">Experience & Credentials</h2>
                </div>
                <p className="text-gray-600 ml-16">
                    Build trust with customers by showcasing your background
                </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                {/* Years of Experience */}
                <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 shadow-inner">
                    <label className="block text-sm font-bold text-gray-700 mb-4">
                        Total Years of Professional Experience
                    </label>
                    <div className="flex items-center gap-6">
                        <input
                            {...register('yearsExperience', { valueAsNumber: true })}
                            type="range"
                            min="0"
                            max="50"
                            className="flex-1 accent-purple-600 h-2 bg-purple-200 rounded-full appearance-none cursor-pointer"
                        />
                        <div className="bg-white px-6 py-2 rounded-xl border-2 border-purple-100 shadow-sm">
                            <span className="text-2xl font-bold text-purple-600">{watchedValues.yearsExperience}</span>
                            <span className="ml-1 text-sm font-medium text-gray-500">years</span>
                        </div>
                    </div>
                </div>

                {/* Insurance */}
                <div className="grid md:grid-cols-2 gap-6">
                    <div className={`p-6 rounded-2xl border-2 transition-all ${watchedValues.hasInsurance ? 'bg-green-50/50 border-green-200 shadow-md' : 'bg-white border-gray-100'}`}>
                        <div className="flex justify-between items-start mb-4">
                            <div className="font-bold text-gray-800">Liability Insurance</div>
                            <input
                                type="checkbox"
                                {...register('hasInsurance')}
                                className="w-6 h-6 text-green-600 rounded-lg border-gray-300 focus:ring-green-500"
                            />
                        </div>
                        <p className="text-xs text-gray-500 mb-4 line-clamp-2">
                            Insurance protects you and your customers. High-value jobs often require it.
                        </p>
                        {watchedValues.hasInsurance && (
                            <div className="space-y-2">
                                {watchedValues.insuranceDocUrl ? (
                                    <div className="flex items-center justify-between p-2 bg-white rounded-lg border border-green-200">
                                        <span className="text-xs text-green-700 font-bold truncate flex items-center gap-2">
                                            <CheckCircle2 className="w-3 h-3" />
                                            Document Ready
                                        </span>
                                        <button type="button" onClick={() => setValue('insuranceDocUrl', '')} className="p-1 hover:bg-red-50 text-red-500">
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                ) : (
                                    <MediaUpload
                                        onUploadComplete={(url) => setValue('insuranceDocUrl', url)}
                                        folder="provider-docs"
                                        accept=".pdf,image/*"
                                        className="w-full text-xs"
                                    />
                                )}
                            </div>
                        )}
                    </div>

                    {/* Background Check */}
                    <div className={`p-6 rounded-2xl border-2 transition-all ${watchedValues.hasBackgroundCheck ? 'bg-blue-50/50 border-blue-200 shadow-md' : 'bg-white border-gray-100'}`}>
                        <div className="flex justify-between items-start mb-4">
                            <div className="font-bold text-gray-800">Background Checked</div>
                            <input
                                type="checkbox"
                                {...register('hasBackgroundCheck')}
                                className="w-6 h-6 text-blue-600 rounded-lg border-gray-300 focus:ring-blue-500"
                            />
                        </div>
                        <p className="text-xs text-gray-500 mb-4 line-clamp-2">
                            Provides peace of mind to customers when you're entering their homes.
                        </p>
                        {watchedValues.hasBackgroundCheck && (
                            <div className="space-y-2">
                                {watchedValues.backgroundCheckDocUrl ? (
                                    <div className="flex items-center justify-between p-2 bg-white rounded-lg border border-blue-200">
                                        <span className="text-xs text-blue-700 font-bold truncate flex items-center gap-2">
                                            <CheckCircle2 className="w-3 h-3" />
                                            Verified File
                                        </span>
                                        <button type="button" onClick={() => setValue('backgroundCheckDocUrl', '')} className="p-1 hover:bg-red-50 text-red-500">
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                ) : (
                                    <MediaUpload
                                        onUploadComplete={(url) => setValue('backgroundCheckDocUrl', url)}
                                        folder="provider-docs"
                                        accept=".pdf,image/*"
                                        className="w-full text-xs"
                                    />
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Stand out points */}
                <div className="bg-gradient-to-br from-white to-gray-50 p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="flex items-center gap-2 mb-6">
                        <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                        <h4 className="font-bold text-gray-800">What makes your business shine?</h4>
                    </div>
                    <div className="space-y-4">
                        {fields.map((field, index) => (
                            <div key={field.id} className="relative group">
                                <input
                                    {...register(`standOutPoints.${index}` as const)}
                                    placeholder={`e.g. ${index === 0 ? 'Free estimates & consultations' : index === 1 ? 'Owner-operated specialized care' : '100% satisfaction guarantee'}`}
                                    className={`w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all ${errors.standOutPoints?.[index] ? 'border-red-500' : 'border-gray-300'
                                        }`}
                                />
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-gray-200 group-focus-within:text-purple-200 transition-colors">
                                    0{index + 1}
                                </div>
                                {index > 2 && (
                                    <button
                                        type="button"
                                        onClick={() => remove(index)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-red-400 hover:text-red-600 p-1"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                        ))}
                        {fields.length < 5 && (
                            <button
                                type="button"
                                onClick={() => append('')}
                                className="text-xs font-bold text-purple-600 hover:text-purple-700 flex items-center gap-1 mt-2 underline decoration-dotted"
                            >
                                + Add another point
                            </button>
                        )}
                    </div>
                    {errors.standOutPoints && (
                        <p className="text-red-600 text-xs mt-4 italic font-medium">Please provide at least 3 valid standout points.</p>
                    )}
                </div>

                {/* Navigation */}
                <div className="flex justify-between pt-8 border-t">
                    <button
                        type="button"
                        onClick={onBack}
                        className="flex items-center gap-2 px-8 py-3 text-gray-600 hover:text-gray-900 font-bold transition-all hover:-translate-x-1"
                    >
                        <ChevronLeft className="w-5 h-5" />
                        Back
                    </button>
                    <button
                        type="submit"
                        disabled={saving}
                        className="group flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white px-10 py-3 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 transform active:scale-95"
                    >
                        {saving && <Loader2 className="w-5 h-5 animate-spin" />}
                        Continue
                        <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>
            </form>
        </div>
    )
}
