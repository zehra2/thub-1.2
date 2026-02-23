'use client'

import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Calendar, ChevronLeft, ChevronRight, Loader2, Clock, DollarSign, X, Check, Target } from 'lucide-react'

const preferencesSchema = z.object({
    availability: z.object({
        days: z.array(z.string()).min(1, 'Select at least one day'),
        start: z.string(),
        end: z.string(),
    }),
    responseTimeGoal: z.string(),
    minJobValue: z.number().min(0),
    avoidJobTypes: z.array(z.string()),
})

type PreferencesFormData = z.infer<typeof preferencesSchema>

interface Props {
    data: any
    onSave: (data: any) => Promise<void>
    onBack: () => void
    saving: boolean
}

const RESPONSE_TIMES = [
    { val: '< 1 hour', label: 'Lightning Fast (< 1 hr)' },
    { val: '< 2 hours', label: 'Fast (< 2 hrs)' },
    { val: '< 4 hours', label: 'Standard (< 4 hrs)' },
    { val: 'Same day', label: 'Same Business Day' },
    { val: 'Within 24 hours', label: 'Within 24 Hours' },
]

const DAYS = [
    { id: 'mon', label: 'M' },
    { id: 'tue', label: 'T' },
    { id: 'wed', label: 'W' },
    { id: 'thu', label: 'T' },
    { id: 'fri', label: 'F' },
    { id: 'sat', label: 'S' },
    { id: 'sun', label: 'S' },
]

export default function Step4Preferences({ data, onSave, onBack, saving }: Props) {
    const [tagInput, setTagInput] = useState('')

    const {
        register,
        handleSubmit,
        control,
        watch,
        setValue,
        formState: { errors },
    } = useForm<PreferencesFormData>({
        resolver: zodResolver(preferencesSchema),
        defaultValues: {
            availability: data?.availability || { days: ['mon', 'tue', 'wed', 'thu', 'fri'], start: '09:00', end: '17:00' },
            responseTimeGoal: data?.responseTimeGoal || '< 2 hours',
            minJobValue: data?.minJobValue || 50,
            avoidJobTypes: data?.avoidJobTypes || [],
        },
    })

    const watchedValues = watch()

    const handleDayToggle = (dayId: string) => {
        const currentDays = watchedValues.availability.days || []
        const newDays = currentDays.includes(dayId)
            ? currentDays.filter((d) => d !== dayId)
            : [...currentDays, dayId]

        setValue('availability.days', newDays)
    }

    const handleAddTag = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && tagInput.trim()) {
            e.preventDefault()
            const tag = tagInput.trim()
            if (!watchedValues.avoidJobTypes.includes(tag)) {
                setValue('avoidJobTypes', [...watchedValues.avoidJobTypes, tag])
            }
            setTagInput('')
        }
    }

    const removeTag = (tag: string) => {
        setValue('avoidJobTypes', watchedValues.avoidJobTypes.filter((t) => t !== tag))
    }

    const onSubmit = (formData: PreferencesFormData) => {
        onSave(formData)
    }

    return (
        <div className="p-8">
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                        <Calendar className="w-6 h-6 text-orange-600" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900">Availability & Preferences</h2>
                </div>
                <p className="text-gray-600 ml-16">
                    Set your working hours and job matching criteria
                </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-10">
                {/* Weekly Schedule */}
                <div className="bg-white p-6 rounded-2xl border-2 border-orange-50 shadow-sm">
                    <label className="block text-sm font-bold text-gray-700 mb-6 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-orange-500" />
                        Working Days & Hours
                    </label>
                    <div className="flex justify-between items-center mb-8 bg-gray-50 p-4 rounded-2xl">
                        {DAYS.map((day) => (
                            <button
                                key={day.id}
                                type="button"
                                onClick={() => handleDayToggle(day.id)}
                                className={`w-12 h-12 rounded-full font-bold transition-all transform active:scale-90 flex items-center justify-center ${watchedValues.availability.days.includes(day.id)
                                        ? 'bg-orange-500 text-white shadow-lg shadow-orange-200 ring-4 ring-orange-50'
                                        : 'bg-white text-gray-400 border border-gray-100 hover:border-orange-200'
                                    }`}
                            >
                                {day.label}
                            </button>
                        ))}
                    </div>

                    <div className="grid grid-cols-2 gap-6 bg-orange-50/50 p-6 rounded-2xl border border-orange-100/50">
                        <div>
                            <label className="block text-xs font-black text-orange-700 uppercase tracking-widest mb-2">Starts At</label>
                            <input
                                {...register('availability.start')}
                                type="time"
                                className="w-full px-4 py-3 bg-white border border-orange-100 rounded-xl font-bold text-gray-700 focus:ring-2 focus:ring-orange-300 outline-none shadow-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-black text-orange-700 uppercase tracking-widest mb-2">Ends At</label>
                            <input
                                {...register('availability.end')}
                                type="time"
                                className="w-full px-4 py-3 bg-white border border-orange-100 rounded-xl font-bold text-gray-700 focus:ring-2 focus:ring-orange-300 outline-none shadow-sm"
                            />
                        </div>
                    </div>
                    {errors.availability?.days && (
                        <p className="text-red-600 text-xs mt-3 font-medium text-center">{errors.availability.days.message}</p>
                    )}
                </div>

                {/* Response Time & Job Size */}
                <div className="grid md:grid-cols-2 gap-8">
                    {/* Response Time */}
                    <div className="space-y-4">
                        <label className="block text-sm font-bold text-gray-700 flex items-center gap-2">
                            <Target className="w-4 h-4 text-blue-500" />
                            Response Time Goal
                        </label>
                        <div className="grid gap-2">
                            {RESPONSE_TIMES.map((time) => (
                                <button
                                    key={time.val}
                                    type="button"
                                    onClick={() => setValue('responseTimeGoal', time.val)}
                                    className={`flex justify-between items-center p-4 rounded-xl border-2 transition-all ${watchedValues.responseTimeGoal === time.val
                                            ? 'bg-blue-600 border-blue-600 text-white shadow-md transform scale-[1.02]'
                                            : 'bg-white border-gray-100 text-gray-600 hover:shadow-sm'
                                        }`}
                                >
                                    <span className="font-semibold text-sm">{time.label}</span>
                                    {watchedValues.responseTimeGoal === time.val && <Check className="w-4 h-4" />}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Job Size */}
                    <div className="space-y-6">
                        <div className="bg-green-50/30 p-6 rounded-2xl border border-green-100/50">
                            <label className="block text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
                                <DollarSign className="w-4 h-4 text-green-500" />
                                Minimum Job Budget
                            </label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-black text-green-300">$</span>
                                <input
                                    {...register('minJobValue', { valueAsNumber: true })}
                                    type="number"
                                    className="w-full pl-10 pr-4 py-4 bg-white border border-green-100 rounded-2xl font-black text-3xl text-green-700 focus:ring-2 focus:ring-green-300 outline-none shadow-inner transition-all"
                                    placeholder="0"
                                />
                            </div>
                            <p className="text-xs text-green-600 mt-4 font-medium italic">
                                You won't receive leads categorized below this amount.
                            </p>
                        </div>

                        {/* Avoid Types */}
                        <div className="space-y-4">
                            <label className="block text-sm font-bold text-gray-700">Specific exclusion keywords</label>
                            <div className="flex flex-wrap gap-2 min-h-[40px] p-2 bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
                                {watchedValues.avoidJobTypes.map((tag) => (
                                    <span key={tag} className="bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm">
                                        {tag}
                                        <button type="button" onClick={() => removeTag(tag)} className="hover:text-red-100 transition-colors">
                                            <X className="w-3 h-3" />
                                        </button>
                                    </span>
                                ))}
                                {watchedValues.avoidJobTypes.length === 0 && (
                                    <span className="text-xs text-gray-400 italic p-1">No keywords added...</span>
                                )}
                            </div>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={tagInput}
                                    onChange={(e) => setTagInput(e.target.value)}
                                    onKeyDown={handleAddTag}
                                    placeholder="Type keyword e.g. 'Apartments'..."
                                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-300 outline-none shadow-sm"
                                />
                                <button
                                    type="button"
                                    onClick={(e) => handleAddTag({ ...e, key: 'Enter', preventDefault: () => { } } as any)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 px-3 py-1 bg-gray-100 rounded-lg text-xs font-black text-gray-500 hover:bg-gray-200"
                                >
                                    ADD
                                </button>
                            </div>
                        </div>
                    </div>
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
                        className="group flex items-center gap-2 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white px-10 py-3 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 transform active:scale-95"
                    >
                        {saving && <Loader2 className="w-5 h-5 animate-spin" />}
                        Save Preferences
                        <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>
            </form>
        </div>
    )
}
