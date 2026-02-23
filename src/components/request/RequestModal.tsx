'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Progress } from '@/components/ui/progress'
import {
    ChevronLeft, ChevronRight, X, Sparkles,
    CheckCircle2, MapPin, Calendar, DollarSign,
    Upload, Info, Loader2
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

interface Question {
    id: string
    questionText: string
    questionType: 'TEXT' | 'NUMBER' | 'SELECT' | 'MULTISELECT' | 'BOOLEAN'
    options?: string[]
    isRequired: boolean
}

interface Category {
    id: string
    name: string
    questions: Question[]
    minBudget?: number
    maxBudget?: number
    defaultBudget?: number
}

export default function RequestModal({
    categoryId,
    initialCategory,
    initialZip = '',
    onClose
}: {
    categoryId?: string,
    initialCategory?: Category,
    initialZip?: string,
    onClose: () => void
}) {
    const router = useRouter()
    const [category, setCategory] = useState<Category | null>(initialCategory || null)
    const [currentStep, setCurrentStep] = useState(1)
    const [answers, setAnswers] = useState<Record<string, any>>({})
    const [loading, setLoading] = useState(false)
    const [fetchLoading, setFetchLoading] = useState(!initialCategory)

    // Final form states
    const [budgetMin, setBudgetMin] = useState(initialCategory?.minBudget || 100)
    const [budgetMax, setBudgetMax] = useState(initialCategory?.defaultBudget || 1000)
    const [zipCode, setZipCode] = useState(initialZip)
    const [timeline, setTimeline] = useState('flexible')
    const [description, setDescription] = useState('')

    useEffect(() => {
        if (category) {
            setBudgetMin(category.minBudget || 100)
            setBudgetMax(category.defaultBudget || 1000)
        }
    }, [category])

    useEffect(() => {
        if (initialCategory) return

        const fetchCategory = async () => {
            if (!categoryId) return
            try {
                const res = await fetch(`/api/categories/${categoryId}?includeQuestions=true`)
                const data = await res.json()
                if (data.success) {
                    setCategory(data.data)
                }
            } catch (err) {
                console.error('Failed to load category:', err)
            } finally {
                setFetchLoading(false)
            }
        }
        fetchCategory()
    }, [categoryId, initialCategory])

    if (fetchLoading) {
        return (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
                <div className="bg-white p-12 rounded-3xl shadow-2xl flex flex-col items-center gap-4">
                    <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
                    <p className="font-bold text-gray-500 uppercase tracking-widest text-xs">Loading experience...</p>
                </div>
            </div>
        )
    }

    if (!category) return null

    const totalSteps = 3 + (category.questions?.length || 0)
    const progress = (currentStep / totalSteps) * 100

    const handleNext = () => {
        if (currentStep < totalSteps) {
            setCurrentStep(currentStep + 1)
        } else {
            submitRequest()
        }
    }

    const submitRequest = async () => {
        setLoading(true)
        try {
            const formattedAnswers = Object.entries(answers)
                .filter(([key]) => key !== 'projectStatus')
                .map(([questionId, value]) => ({
                    questionId,
                    answerValue: value
                }))

            const res = await fetch('/api/requests/create-dynamic', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    categoryId: category.id,
                    title: `${category.name} Request`,
                    description: description || `Request for ${category.name}`,
                    zipCode,
                    budgetMin,
                    budgetMax,
                    projectStatus: answers.projectStatus,
                    answers: formattedAnswers,
                }),
            })

            const data = await res.json()
            if (data.success) {
                router.push(`/requests/success?id=${data.data.id}`)
            }
        } catch (err) {
            console.error('Submission failed:', err)
        } finally {
            setLoading(false)
        }
    }

    const handleAnswer = (questionId: string, value: any) => {
        setAnswers({ ...answers, [questionId]: value })
    }

    return (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-md flex items-center justify-center z-50 p-4 md:p-6 overflow-y-auto">
            <div className="bg-white rounded-[2.5rem] shadow-2xl max-w-4xl w-full relative overflow-hidden flex flex-col md:flex-row h-full max-h-[800px]">

                {/* Left Sidebar - Progress & Context */}
                <div className="w-full md:w-80 bg-blue-600 p-8 md:p-12 text-white flex flex-col justify-between shrink-0">
                    <div>
                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mb-6">
                            <Sparkles className="w-6 h-6 text-white" />
                        </div>
                        <h2 className="text-3xl font-black leading-tight mb-4">{category.name}</h2>
                        <p className="text-blue-100 text-sm font-medium leading-relaxed">
                            Complete these few steps to get custom quotes from top professionals in your area.
                        </p>
                    </div>

                    <div className="mt-12 md:mt-0">
                        <div className="flex justify-between mb-3 text-[10px] font-black uppercase tracking-[0.2em] text-blue-200">
                            <span>Step {currentStep} of {totalSteps}</span>
                            <span>{Math.round(progress)}%</span>
                        </div>
                        <div className="h-2 w-full bg-blue-700/50 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-white transition-all duration-500 ease-out"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                        <p className="mt-4 text-[11px] font-bold text-blue-200 italic">
                            * Your information is secure and only shared with matches.
                        </p>
                    </div>
                </div>

                {/* Right Content - Form Steps */}
                <div className="flex-1 p-8 md:p-16 flex flex-col h-full overflow-y-auto">
                    <button
                        onClick={onClose}
                        className="absolute top-8 right-8 p-3 hover:bg-gray-100 rounded-2xl transition-all group"
                    >
                        <X className="w-6 h-6 text-gray-400 group-hover:text-gray-900" />
                    </button>

                    <div className="flex-1">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentStep}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.3, ease: "circOut" }}
                            >
                                {/* Step 1: Project Status */}
                                {currentStep === 1 && (
                                    <div className="space-y-8">
                                        <div className="space-y-2">
                                            <span className="text-blue-600 font-black text-[10px] uppercase tracking-[0.2em]">Kickoff</span>
                                            <h3 className="text-3xl font-black text-gray-900">What's the status of your project?</h3>
                                        </div>
                                        <div className="grid gap-3">
                                            {[
                                                { value: 'idea_only', label: 'Have an idea only', desc: 'Need help designing, prototyping, and implementing' },
                                                { value: 'idea_design_ready', label: 'Idea & design ready', desc: 'Need help prototyping and implementation' },
                                                { value: 'non_working_prototype', label: 'Non-working prototype', desc: 'Need help with debugging and implementation' },
                                                { value: 'working_prototype', label: 'Working prototype', desc: 'Need help with further implementation' },
                                            ].map((option) => (
                                                <label
                                                    key={option.value}
                                                    className={cn(
                                                        "flex flex-col p-6 border-2 rounded-3xl cursor-pointer transition-all group hover:bg-gray-50",
                                                        answers.projectStatus === option.value ? "border-blue-600 bg-blue-50/50" : "border-gray-100"
                                                    )}
                                                >
                                                    <div className="flex items-center justify-between mb-1">
                                                        <span className="text-lg font-black text-gray-900">{option.label}</span>
                                                        <input
                                                            type="radio"
                                                            name="projectStatus"
                                                            value={option.value}
                                                            checked={answers.projectStatus === option.value}
                                                            onChange={(e) => setAnswers({ ...answers, projectStatus: e.target.value })}
                                                            className="w-5 h-5 text-blue-600 border-gray-300 focus:ring-blue-600"
                                                        />
                                                    </div>
                                                    <p className="text-sm font-medium text-gray-500">{option.desc}</p>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Dynamic Steps: Category Questions */}
                                {currentStep > 1 && currentStep <= 1 + (category.questions?.length || 0) && (
                                    <div className="space-y-8">
                                        {(() => {
                                            const qIndex = currentStep - 2
                                            const q = category.questions[qIndex]
                                            return (
                                                <div className="space-y-8">
                                                    <div className="space-y-2">
                                                        <span className="text-blue-600 font-black text-[10px] uppercase tracking-[0.2em]">Consultation</span>
                                                        <h3 className="text-3xl font-black text-gray-900">{q.questionText}</h3>
                                                    </div>

                                                    {q.questionType === 'TEXT' && (
                                                        <textarea
                                                            onChange={(e) => handleAnswer(q.id, e.target.value)}
                                                            value={answers[q.id] || ''}
                                                            className="w-full h-40 border-2 border-gray-100 rounded-3xl px-8 py-6 text-lg font-medium text-gray-900 focus:border-blue-600 focus:ring-0 transition-all bg-gray-50/50"
                                                            placeholder="Type your detailed answer here..."
                                                        />
                                                    )}

                                                    {q.questionType === 'NUMBER' && (
                                                        <div className="max-w-xs">
                                                            <input
                                                                type="number"
                                                                onChange={(e) => handleAnswer(q.id, Number(e.target.value))}
                                                                value={answers[q.id] || ''}
                                                                className="w-full border-2 border-gray-100 rounded-3xl px-8 py-6 text-3xl font-black text-gray-900 focus:border-blue-600 focus:ring-0 transition-all bg-gray-50/50"
                                                                placeholder="0"
                                                            />
                                                        </div>
                                                    )}

                                                    {q.questionType === 'BOOLEAN' && (
                                                        <div className="grid grid-cols-2 gap-4">
                                                            {[true, false].map((val) => (
                                                                <button
                                                                    key={val ? 'yes' : 'no'}
                                                                    onClick={() => handleAnswer(q.id, val)}
                                                                    className={cn(
                                                                        "p-8 rounded-3xl border-2 font-black transition-all text-xl flex flex-col items-center gap-2",
                                                                        answers[q.id] === val ? "border-blue-600 bg-blue-50 text-blue-600" : "border-gray-100 text-gray-400 hover:bg-gray-50"
                                                                    )}
                                                                >
                                                                    {val ? <CheckCircle2 className="w-8 h-8" /> : <X className="w-8 h-8" />}
                                                                    {val ? 'Yes' : 'No'}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    )}

                                                    {(() => {
                                                        let options: string[] = []
                                                        try {
                                                            if (typeof q.options === 'string') {
                                                                options = JSON.parse(q.options)
                                                            } else if (Array.isArray(q.options)) {
                                                                options = q.options as string[]
                                                            }
                                                        } catch (e) {
                                                            console.error('Failed to parse options for question:', q.id, e)
                                                        }

                                                        if ((q.questionType === 'SELECT' || q.questionType === 'MULTISELECT')) {
                                                            if (options.length === 0) {
                                                                return (
                                                                    <div className="p-8 border-2 border-dashed border-gray-100 rounded-3xl text-center">
                                                                        <p className="text-gray-400 font-medium">No options available for this selection.</p>
                                                                    </div>
                                                                )
                                                            }
                                                            return (
                                                                <div className="grid gap-3">
                                                                    {options.map((opt) => (
                                                                        <label
                                                                            key={opt}
                                                                            className={cn(
                                                                                "flex items-center gap-4 p-6 border-2 rounded-3xl cursor-pointer transition-all hover:bg-gray-50",
                                                                                (q.questionType === 'SELECT' ? answers[q.id] === opt : (answers[q.id] || []).includes(opt))
                                                                                    ? "border-blue-600 bg-blue-50/50" : "border-gray-100"
                                                                            )}
                                                                        >
                                                                            <input
                                                                                type={q.questionType === 'SELECT' ? 'radio' : 'checkbox'}
                                                                                name={q.id}
                                                                                value={opt}
                                                                                checked={q.questionType === 'SELECT' ? answers[q.id] === opt : (answers[q.id] || []).includes(opt)}
                                                                                onChange={(e) => {
                                                                                    if (q.questionType === 'SELECT') {
                                                                                        handleAnswer(q.id, e.target.value)
                                                                                    } else {
                                                                                        const current = answers[q.id] || []
                                                                                        if (e.target.checked) {
                                                                                            handleAnswer(q.id, [...current, opt])
                                                                                        } else {
                                                                                            handleAnswer(q.id, current.filter((v: string) => v !== opt))
                                                                                        }
                                                                                    }
                                                                                }}
                                                                                className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
                                                                            />
                                                                            <span className="text-lg font-bold text-gray-900">{opt}</span>
                                                                        </label>
                                                                    ))}
                                                                </div>
                                                            )
                                                        }
                                                        return null
                                                    })()}
                                                </div>
                                            )
                                        })()}
                                    </div>
                                )}

                                {/* Step N+1: Description */}
                                {currentStep === 1 + (category.questions?.length || 0) + 1 && (
                                    <div className="space-y-8">
                                        <div className="space-y-2">
                                            <span className="text-blue-600 font-black text-[10px] uppercase tracking-[0.2em]">Context</span>
                                            <h3 className="text-3xl font-black text-gray-900">Tell us a bit more about your needs</h3>
                                        </div>
                                        <p className="text-gray-500 font-medium">Providing more detail helps professionals give you more accurate quotes.</p>
                                        <textarea
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            className="w-full h-48 border-2 border-gray-100 rounded-3xl px-8 py-6 text-lg font-medium text-gray-900 focus:border-blue-600 focus:ring-0 transition-all bg-gray-50/50"
                                            placeholder="Example: I need a clean modern website for my plumbing business. I already have a logo but need help with content and a contact form..."
                                        />
                                    </div>
                                )}

                                {/* Final Step: Budget & Location */}
                                {currentStep === totalSteps && (
                                    <div className="space-y-10">
                                        <div className="space-y-2">
                                            <span className="text-blue-600 font-black text-[10px] uppercase tracking-[0.2em]">Finalize</span>
                                            <h3 className="text-3xl font-black text-gray-900">Almost there! Where & How?</h3>
                                        </div>

                                        <div className="grid md:grid-cols-2 gap-8">
                                            {/* Location */}
                                            <div className="space-y-4">
                                                <label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-gray-400">
                                                    <MapPin className="w-3 h-3" /> Area Zip Code
                                                </label>
                                                <input
                                                    type="text"
                                                    value={zipCode}
                                                    onChange={(e) => setZipCode(e.target.value)}
                                                    className="w-full border-2 border-gray-100 rounded-2xl px-6 py-4 text-xl font-bold text-gray-900 focus:border-blue-600 transition-all bg-gray-50/50"
                                                    placeholder="e.g. 90210"
                                                    required
                                                />
                                            </div>

                                            {/* Timeline */}
                                            <div className="space-y-4">
                                                <label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-gray-400">
                                                    <Calendar className="w-3 h-3" /> Timeline
                                                </label>
                                                <select
                                                    value={timeline}
                                                    onChange={(e) => setTimeline(e.target.value)}
                                                    className="w-full border-2 border-gray-100 rounded-2xl px-6 py-4 text-lg font-bold text-gray-900 focus:border-blue-600 transition-all bg-gray-50/50 appearance-none"
                                                >
                                                    <option value="flexible">Flexible</option>
                                                    <option value="as_soon_as_possible">As soon as possible</option>
                                                    <option value="within_a_week">Within a week</option>
                                                    <option value="within_a_month">Within a month</option>
                                                </select>
                                            </div>
                                        </div>

                                        {/* Budget Slider */}
                                        <div className="space-y-6 p-8 bg-gray-50 rounded-[2rem] border border-gray-100">
                                            <label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-gray-400">
                                                <DollarSign className="w-3 h-3" /> Estimated Budget Range
                                            </label>
                                            <div className="flex flex-col gap-6">
                                                <div className="flex items-center justify-between">
                                                    <div className="text-center">
                                                        <span className="block text-[10px] font-black text-gray-400 uppercase tracking-tighter">Min</span>
                                                        <span className="text-xl font-black text-gray-900">${category?.minBudget || 50}</span>
                                                    </div>
                                                    <div className="flex-1 px-8">
                                                        <input
                                                            type="range"
                                                            min={category?.minBudget || 50}
                                                            max={category?.maxBudget || 10000}
                                                            step="50"
                                                            value={budgetMax}
                                                            onChange={(e) => setBudgetMax(Number(e.target.value))}
                                                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                                                        />
                                                    </div>
                                                    <div className="text-center">
                                                        <span className="block text-[10px] font-black text-gray-400 uppercase tracking-tighter">Max</span>
                                                        <span className="text-xl font-black text-gray-900">${category?.maxBudget || 10000}</span>
                                                    </div>
                                                </div>
                                                <div className="text-center py-3 bg-white rounded-2xl border border-gray-100 shadow-sm">
                                                    <span className="text-sm font-bold text-gray-500 mr-2 uppercase tracking-widest">Your Budget:</span>
                                                    <span className="text-2xl font-black text-blue-600">${category?.minBudget || 50} - ${budgetMax}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100 flex gap-4">
                                            <div className="p-3 bg-white rounded-2xl shadow-sm">
                                                <Info className="w-5 h-5 text-blue-600" />
                                            </div>
                                            <p className="text-sm font-medium text-blue-800 leading-relaxed">
                                                Vbay will match you with the best available pros. You'll receive custom quotes usually within 24 hours.
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    {/* Footer Navigation */}
                    <div className="mt-12 pt-8 border-t flex items-center justify-between">
                        <button
                            type="button"
                            onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                            disabled={currentStep === 1 || loading}
                            className="flex items-center gap-2 px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all hover:bg-gray-100 disabled:opacity-0"
                        >
                            <ChevronLeft className="w-4 h-4" /> Back
                        </button>

                        <button
                            type="button"
                            onClick={handleNext}
                            disabled={loading || (currentStep === totalSteps && (!zipCode || zipCode.length < 5))}
                            className={cn(
                                "flex items-center gap-3 px-10 py-5 bg-gray-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-xl shadow-gray-200 hover:bg-black active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed",
                                currentStep === totalSteps ? "bg-blue-600 hover:bg-blue-700 shadow-blue-100" : ""
                            )}
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" /> Matching...
                                </>
                            ) : (
                                <>
                                    {currentStep === totalSteps ? 'Get My Free Quotes' : 'Continue'}
                                    <ChevronRight className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
