'use client'

import { useState, useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { X, Loader2, DollarSign, Check, ChevronRight, ChevronLeft, Info, HelpCircle } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

const serviceSchema = z.object({
    serviceId: z.string().min(1, 'Please select a service'),
    pricingType: z.enum(['HOURLY', 'FIXED', 'PROJECT', 'STARTING', 'WEEKLY', 'MONTHLY']),
    price: z.number().optional().nullable(),
    priceMin: z.number().optional().nullable(),
    priceMax: z.number().optional().nullable(),
    unit: z.string().optional(),
    description: z.string().min(10, 'Description must be at least 10 characters').max(500),
    answers: z.record(z.any()).optional(),
})

type ServiceFormData = z.infer<typeof serviceSchema>

interface AddServiceModalProps {
    isOpen: boolean
    onClose: () => void
    onSave: () => void
    categories: any[]
}

export default function AddServiceModal({ isOpen, onClose, onSave, categories }: AddServiceModalProps) {
    const [step, setStep] = useState(1) // 1: Category, 2: Service, 3: Details & Pricing
    const [selectedCategory, setSelectedCategory] = useState<any>(null)
    const [availableServices, setAvailableServices] = useState<any[]>([])
    const [loadingServices, setLoadingServices] = useState(false)
    const [questions, setQuestions] = useState<any[]>([])
    const [loadingQuestions, setLoadingQuestions] = useState(false)
    const [saving, setSaving] = useState(false)

    const {
        register,
        handleSubmit,
        control,
        watch,
        setValue,
        reset,
        formState: { errors },
    } = useForm<ServiceFormData>({
        resolver: zodResolver(serviceSchema),
        defaultValues: {
            pricingType: 'HOURLY',
            unit: 'hour',
            answers: {},
        },
    })

    const watchedPricingType = watch('pricingType')
    const watchedServiceId = watch('serviceId')

    useEffect(() => {
        if (isOpen) {
            setStep(1)
            setSelectedCategory(null)
            reset({
                pricingType: 'HOURLY',
                unit: 'hour',
                answers: {},
            })
        }
    }, [isOpen, reset])

    useEffect(() => {
        if (selectedCategory) {
            setLoadingServices(true)
            fetch(`/api/services?categoryId=${selectedCategory.id}`)
                .then((r) => r.json())
                .then((data) => {
                    if (data.success) setAvailableServices(data.data)
                })
                .finally(() => setLoadingServices(false))

            setLoadingQuestions(true)
            fetch(`/api/questions/category?categories=${selectedCategory.id}`)
                .then((r) => r.json())
                .then((data) => {
                    if (data.success) setQuestions(data.data)
                })
                .finally(() => setLoadingQuestions(false))
        }
    }, [selectedCategory])

    const handleSelectCategory = (cat: any) => {
        setSelectedCategory(cat)
        setStep(2)
    }

    const handleSelectService = (svc: any) => {
        setValue('serviceId', svc.id)
        setStep(3)
    }

    const onSubmit = async (data: ServiceFormData) => {
        setSaving(true)
        try {
            const res = await fetch('/api/provider/services', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            })
            const result = await res.json()
            if (result.success) {
                onSave()
                onClose()
            } else {
                alert(result.error || 'Failed to save service')
            }
        } catch (err) {
            console.error(err)
            alert('An error occurred while saving')
        } finally {
            setSaving(false)
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-2xl p-0 overflow-hidden bg-white max-h-[95vh] flex flex-col">
                <DialogHeader className="p-6 border-b bg-gray-50 flex flex-row items-center justify-between space-y-0">
                    <div>
                        <DialogTitle className="text-2xl font-bold text-gray-900">
                            {step === 1 ? 'Choose a Category' : step === 2 ? 'Select Service' : 'Service Details'}
                        </DialogTitle>
                        <p className="text-sm text-gray-500 mt-1">
                            Step {step} of 3
                        </p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </DialogHeader>

                <div className="overflow-y-auto p-6 flex-1 custom-scrollbar">
                    {/* Step 1: Category Selection */}
                    {step === 1 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {categories.map((cat) => (
                                <button
                                    key={cat.id}
                                    onClick={() => handleSelectCategory(cat)}
                                    className="group p-6 border-2 border-gray-100 rounded-2xl hover:border-blue-500 hover:bg-blue-50 text-left transition-all relative overflow-hidden shadow-sm"
                                >
                                    <div className="relative z-10">
                                        <div className="font-bold text-lg text-gray-900 group-hover:text-blue-700">{cat.name}</div>
                                        <p className="text-sm text-gray-500 mt-1 line-clamp-1">{cat.description || 'Professional services'}</p>
                                    </div>
                                    <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300 group-hover:text-blue-500 transition-all group-hover:translate-x-1" />
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Step 2: Service Selection */}
                    {step === 2 && (
                        <div className="space-y-4">
                            <button
                                onClick={() => setStep(1)}
                                className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                            >
                                <ChevronLeft className="w-4 h-4" />
                                Back to Categories
                            </button>

                            <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 mb-6">
                                <span className="text-sm font-bold text-blue-800 uppercase tracking-wider">Selected Category: </span>
                                <span className="text-blue-700">{selectedCategory?.name}</span>
                            </div>

                            {loadingServices ? (
                                <div className="flex flex-col items-center py-12">
                                    <Loader2 className="w-10 h-10 animate-spin text-blue-600 mb-4" />
                                    <p className="text-gray-500 font-medium">Scanning services...</p>
                                </div>
                            ) : (
                                <div className="grid gap-3">
                                    {availableServices.map((svc) => (
                                        <button
                                            key={svc.id}
                                            onClick={() => handleSelectService(svc)}
                                            className="group p-5 border-2 border-gray-100 rounded-2xl hover:border-blue-500 hover:bg-white hover:shadow-md text-left flex justify-between items-center transition-all bg-gray-50/50"
                                        >
                                            <div>
                                                <div className="font-bold text-gray-900 group-hover:text-blue-700">{svc.name}</div>
                                                {svc.description && <p className="text-xs text-gray-500 mt-1">{svc.description}</p>}
                                            </div>
                                            <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center group-hover:bg-blue-600 group-hover:border-blue-600 transition-all">
                                                <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-white" />
                                            </div>
                                        </button>
                                    ))}
                                    {availableServices.length === 0 && (
                                        <div className="text-center py-10 text-gray-500">
                                            No specific services found in this category.
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Step 3: Setup & Pricing */}
                    {step === 3 && (
                        <form id="service-form" onSubmit={handleSubmit(onSubmit)} className="space-y-8 pb-4">
                            <button
                                type="button"
                                onClick={() => setStep(2)}
                                className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                            >
                                <ChevronLeft className="w-4 h-4" />
                                Back to Service Selection
                            </button>

                            {/* Dynamic Questions */}
                            {questions.length > 0 && (
                                <div className="space-y-6 bg-gray-50 p-6 rounded-2xl border border-gray-200 shadow-inner">
                                    <div className="flex items-center gap-2 mb-2">
                                        <HelpCircle className="w-5 h-5 text-blue-600" />
                                        <h4 className="font-bold text-gray-900">Customization</h4>
                                    </div>
                                    {questions.map((q) => (
                                        <div key={q.id}>
                                            <label className="block text-sm font-bold text-gray-700 mb-2">
                                                {q.questionText} {q.isRequired && <span className="text-red-500">*</span>}
                                            </label>
                                            <Controller
                                                name={`answers.${q.id}`}
                                                control={control}
                                                rules={{ required: q.isRequired }}
                                                render={({ field }) => (
                                                    <>
                                                        {q.questionType === 'TEXT' && (
                                                            <input
                                                                {...field}
                                                                type="text"
                                                                className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none shadow-sm"
                                                                placeholder={`Enter ${q.questionText.toLowerCase()}...`}
                                                            />
                                                        )}
                                                        {q.questionType === 'BOOLEAN' && (
                                                            <div className="flex gap-4">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => field.onChange(true)}
                                                                    className={`flex-1 py-3 rounded-xl border-2 font-bold transition-all ${field.value === true
                                                                            ? 'bg-blue-600 text-white border-blue-600 shadow-md transform scale-[1.02]'
                                                                            : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
                                                                        }`}
                                                                >
                                                                    Yes
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => field.onChange(false)}
                                                                    className={`flex-1 py-3 rounded-xl border-2 font-bold transition-all ${field.value === false
                                                                            ? 'bg-blue-600 text-white border-blue-600 shadow-md transform scale-[1.02]'
                                                                            : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
                                                                        }`}
                                                                >
                                                                    No
                                                                </button>
                                                            </div>
                                                        )}
                                                    </>
                                                )}
                                            />
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Pricing Section */}
                            <div className="space-y-6">
                                <div className="flex items-center gap-2 mb-2">
                                    <DollarSign className="w-5 h-5 text-green-600" />
                                    <h4 className="font-bold text-gray-900">Pricing Strategy</h4>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-3 text-center">Select Pricing Model</label>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                        {[
                                            { id: 'HOURLY', label: 'Hourly', icon: '⏱️' },
                                            { id: 'FIXED', label: 'Fixed Price', icon: '💰' },
                                            { id: 'STARTING', label: 'Starts At', icon: '📈' },
                                            { id: 'PROJECT', label: 'Per Project', icon: '🏗️' },
                                            { id: 'WEEKLY', label: 'Weekly', icon: '🗓️' },
                                            { id: 'MONTHLY', label: 'Monthly', icon: '📅' },
                                        ].map((type) => (
                                            <button
                                                key={type.id}
                                                type="button"
                                                onClick={() => {
                                                    setValue('pricingType', type.id as any)
                                                    if (type.id === 'HOURLY') setValue('unit', 'hour')
                                                }}
                                                className={`flex flex-col items-center gap-1 p-3 rounded-2xl border-2 font-bold transition-all ${watchedPricingType === type.id
                                                        ? 'bg-blue-600 text-white border-blue-600 shadow-lg transform scale-[1.05]'
                                                        : 'bg-white text-gray-600 border-gray-100 hover:border-blue-200 hover:bg-blue-50/30'
                                                    }`}
                                            >
                                                <span className="text-xl">{type.icon}</span>
                                                <span className="text-xs uppercase tracking-tight">{type.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="grid sm:grid-cols-2 gap-6 bg-green-50/30 p-6 rounded-2xl border border-green-100/50">
                                    {watchedPricingType === 'HOURLY' ? (
                                        <>
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">Min Rate ($/hr)</label>
                                                <div className="relative">
                                                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                    <input
                                                        {...register('priceMin', { valueAsNumber: true })}
                                                        type="number"
                                                        className="w-full pl-9 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none shadow-sm"
                                                        placeholder="e.g. 45"
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">Max Rate ($/hr)</label>
                                                <div className="relative">
                                                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                    <input
                                                        {...register('priceMax', { valueAsNumber: true })}
                                                        type="number"
                                                        className="w-full pl-9 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none shadow-sm"
                                                        placeholder="e.g. 75"
                                                    />
                                                </div>
                                            </div>
                                        </>
                                    ) : watchedPricingType !== 'PROJECT' ? (
                                        <div className="col-span-2">
                                            <label className="block text-sm font-bold text-gray-700 mb-2">
                                                {watchedPricingType === 'FIXED' ? 'Fixed Price' : watchedPricingType === 'STARTING' ? 'Starting At' : 'Recurring Price'} ($)
                                            </label>
                                            <div className="relative">
                                                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                <input
                                                    {...register('price', { valueAsNumber: true })}
                                                    type="number"
                                                    className="w-full pl-9 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none shadow-sm font-semibold text-lg"
                                                    placeholder="e.g. 299"
                                                />
                                            </div>
                                        </div>
                                    ) : null}
                                </div>

                                {/* Description */}
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Service Portfolio Description</label>
                                    <textarea
                                        {...register('description')}
                                        rows={4}
                                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm ${errors.description ? 'border-red-500' : 'border-gray-300'
                                            }`}
                                        placeholder="Briefly describe what's included in this price point and your expertise in this specific service..."
                                    />
                                    {errors.description && (
                                        <p className="text-red-600 text-xs mt-1 font-medium">{errors.description.message}</p>
                                    )}
                                </div>
                            </div>
                        </form>
                    )}
                </div>

                <div className="p-6 border-t bg-gray-50 flex justify-between gap-3 sticky bottom-0 z-20">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-6 py-3 text-gray-600 font-bold hover:bg-gray-200 rounded-xl transition-all"
                        disabled={saving}
                    >
                        Cancel
                    </button>

                    <div className="flex gap-3">
                        {step === 3 && (
                            <button
                                form="service-form"
                                type="submit"
                                disabled={saving}
                                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl hover:shadow-lg transition-all disabled:opacity-50 flex items-center gap-2 transform active:scale-95"
                            >
                                {saving ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <Check className="w-5 h-5" />
                                        Add This Service
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
