'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Building2, Award, FolderOpen, Calendar, Briefcase, CreditCard, Loader2 } from 'lucide-react'
import { Progress } from '@/components/ui/progress'
import Step1Business from '@/components/provider/onboarding/Step1Business'
import Step2Experience from '@/components/provider/onboarding/Step2Experience'
import Step3Categories from '@/components/provider/onboarding/Step3Categories'
import Step4Preferences from '@/components/provider/onboarding/Step4Preferences'
import Step5Services from '@/components/provider/onboarding/Step5Services'
import Step6PaymentLaunch from '@/components/provider/onboarding/Step6PaymentLaunch'

const TOTAL_STEPS = 6

export default function ProviderOnboarding() {
    const router = useRouter()
    const [currentStep, setCurrentStep] = useState(1)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [provider, setProvider] = useState<any>(null)
    const [categories, setCategories] = useState<any[]>([])

    useEffect(() => {
        loadData()
    }, [])

    const loadData = async () => {
        try {
            const [catRes, provRes] = await Promise.all([
                fetch('/api/categories'),
                fetch('/api/provider/onboarding')
            ])

            const catData = await catRes.json()
            const provData = await provRes.json()

            if (catData.success) setCategories(catData.data)

            if (provData.success && provData.data.provider) {
                const p = provData.data.provider
                if (p.onboardingCompleted) {
                    router.push('/provider/dashboard')
                    return
                }
                setProvider(p)
                setCurrentStep(p.onboardingStep || 1)
            }
        } catch (err) {
            setError('Failed to load data')
        } finally {
            setLoading(false)
        }
    }

    const handleSaveStep = async (stepNumber: number, data: any) => {
        setSaving(true)
        setError('')
        try {
            const res = await fetch('/api/provider/onboarding', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ step: stepNumber, data })
            })
            const result = await res.json()

            if (result.success) {
                if (result.completed) {
                    router.push('/provider/dashboard')
                } else {
                    const nextStep = result.nextStep || result.data?.nextStep
                    if (nextStep) setCurrentStep(nextStep)

                    if (result.data?.provider) {
                        setProvider(result.data.provider)
                    } else {
                        setProvider((prev: any) => ({ ...prev, ...data }))
                    }

                    window.scrollTo({ top: 0, behavior: 'smooth' })
                }
            } else {
                setError(result.error || 'Failed to save')
            }
        } catch (err) {
            setError('An error occurred. Please try again.')
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        )
    }

    const steps = [
        { num: 1, label: 'Business', icon: Building2 },
        { num: 2, label: 'Experience', icon: Award },
        { num: 3, label: 'Categories', icon: FolderOpen },
        { num: 4, label: 'Availability', icon: Calendar },
        { num: 5, label: 'Services', icon: Briefcase },
        { num: 6, label: 'Payment', icon: CreditCard },
    ]

    const progressPercentage = (currentStep / TOTAL_STEPS) * 100

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8 px-4">
            <div className="max-w-4xl mx-auto">
                {/* Progress Section */}
                <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
                    <div className="flex justify-between items-center mb-3">
                        <h1 className="text-xl font-bold text-gray-900">Complete Your Profile</h1>
                        <div className="text-sm font-semibold text-blue-600">
                            {Math.round(progressPercentage)}% Complete
                        </div>
                    </div>
                    <Progress value={progressPercentage} className="h-3 mb-6" />

                    {/* Step Indicators */}
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                        {steps.map((s) => (
                            <div key={s.num} className="flex flex-col items-center">
                                <div
                                    className={`w-12 h-12 rounded-full flex items-center justify-center font-semibold transition-all border-2 ${currentStep > s.num
                                            ? 'bg-green-500 border-green-500 text-white'
                                            : currentStep === s.num
                                                ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200'
                                                : 'bg-white border-gray-200 text-gray-400'
                                        }`}
                                >
                                    {currentStep > s.num ? <Check className="w-6 h-6" /> : <s.icon className="w-5 h-5" />}
                                </div>
                                <span
                                    className={`text-xs mt-2 font-medium text-center ${currentStep === s.num
                                            ? 'text-blue-700'
                                            : currentStep > s.num
                                                ? 'text-green-600'
                                                : 'text-gray-400'
                                        }`}
                                >
                                    {s.label}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg">
                        <p className="text-red-700 font-medium">{error}</p>
                    </div>
                )}

                {/* Step Content */}
                <div className="bg-white rounded-2xl shadow-xl">
                    {currentStep === 1 && (
                        <Step1Business
                            data={provider}
                            onSave={(data) => handleSaveStep(1, data)}
                            saving={saving}
                        />
                    )}

                    {currentStep === 2 && (
                        <Step2Experience
                            data={provider}
                            onSave={(data) => handleSaveStep(2, data)}
                            onBack={() => setCurrentStep(1)}
                            saving={saving}
                        />
                    )}

                    {currentStep === 3 && (
                        <Step3Categories
                            allCategories={categories}
                            data={{ categories: provider.categories?.map((c: any) => c.categoryId) || [] }}
                            onSave={(data) => handleSaveStep(3, data)}
                            onBack={() => setCurrentStep(2)}
                            saving={saving}
                        />
                    )}

                    {currentStep === 4 && (
                        <Step4Preferences
                            data={provider}
                            onSave={(data) => handleSaveStep(4, data)}
                            onBack={() => setCurrentStep(3)}
                            saving={saving}
                        />
                    )}

                    {currentStep === 5 && (
                        <Step5Services
                            provider={provider}
                            onSave={() => handleSaveStep(5, {})}
                            onBack={() => setCurrentStep(4)}
                            saving={saving}
                        />
                    )}

                    {currentStep === 6 && (
                        <Step6PaymentLaunch
                            provider={provider}
                            onSave={(data) => handleSaveStep(6, data)}
                            onBack={() => setCurrentStep(5)}
                            saving={saving}
                        />
                    )}
                </div>
            </div>
        </div>
    )
}
