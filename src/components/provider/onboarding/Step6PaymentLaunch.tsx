'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { ChevronLeft, Rocket, CreditCard, CheckCircle, Loader2, ExternalLink } from 'lucide-react'

const paymentSchema = z.object({
    agreedToTerms: z.boolean().refine((val) => val === true, {
        message: 'You must agree to the terms and conditions',
    }),
})

type PaymentFormData = z.infer<typeof paymentSchema>

interface Step6PaymentLaunchProps {
    provider: any
    onSave: (data: any) => void
    onBack: () => void
    saving: boolean
}

export default function Step6PaymentLaunch({ provider, onSave, onBack, saving }: Step6PaymentLaunchProps) {
    const [connectingStripe, setConnectingStripe] = useState(false)
    const [stripeConnected, setStripeConnected] = useState(!!provider?.stripeAccountId)

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<PaymentFormData>({
        resolver: zodResolver(paymentSchema),
        defaultValues: {
            agreedToTerms: false,
        },
    })

    const handleConnectStripe = async () => {
        setConnectingStripe(true)
        try {
            const res = await fetch('/api/provider/stripe-connect', {
                method: 'POST',
            })
            const data = await res.json()

            if (data.success && data.url) {
                // Redirect to Stripe Connect onboarding
                window.location.href = data.url
            } else {
                alert(data.error || 'Failed to connect to Stripe')
            }
        } catch (error) {
            alert('An error occurred. Please try again.')
        } finally {
            setConnectingStripe(false)
        }
    }

    const onSubmit = (data: PaymentFormData) => {
        if (!stripeConnected) {
            alert('Please connect your Stripe account before launching')
            return
        }
        onSave(data)
    }

    return (
        <div className="p-8">
            <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Payment Setup & Launch</h2>
                <p className="text-gray-600">
                    Connect your bank account to receive payments and go live!
                </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                {/* Stripe Connect Section */}
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center">
                    {!stripeConnected ? (
                        <>
                            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <CreditCard className="w-8 h-8 text-blue-600" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Connect Your Bank Account</h3>
                            <p className="text-gray-600 mb-6 max-w-md mx-auto">
                                We use Stripe to securely process payments and transfer earnings directly to your bank account.
                            </p>
                            <button
                                type="button"
                                onClick={handleConnectStripe}
                                disabled={connectingStripe}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all inline-flex items-center gap-2"
                            >
                                {connectingStripe ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Connecting...
                                    </>
                                ) : (
                                    <>
                                        <CreditCard className="w-5 h-5" />
                                        Connect with Stripe
                                        <ExternalLink className="w-4 h-4" />
                                    </>
                                )}
                            </button>
                            <p className="text-xs text-gray-500 mt-4">
                                Secure payment processing powered by Stripe
                            </p>
                        </>
                    ) : (
                        <>
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <CheckCircle className="w-8 h-8 text-green-600" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Payment Setup Complete!</h3>
                            <p className="text-gray-600 mb-4">
                                Your Stripe account is connected and ready to receive payments.
                            </p>
                            <button
                                type="button"
                                onClick={handleConnectStripe}
                                className="text-blue-600 hover:text-blue-700 font-medium text-sm inline-flex items-center gap-1"
                            >
                                Manage Payment Settings
                                <ExternalLink className="w-4 h-4" />
                            </button>
                        </>
                    )}
                </div>

                {/* Key Benefits */}
                <div className="grid md:grid-cols-3 gap-6">
                    <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl">
                        <div className="text-3xl font-bold text-blue-600 mb-2">24-48h</div>
                        <div className="text-sm text-gray-700 font-medium">Fast Payouts</div>
                    </div>
                    <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl">
                        <div className="text-3xl font-bold text-purple-600 mb-2">15%</div>
                        <div className="text-sm text-gray-700 font-medium">Platform Fee</div>
                    </div>
                    <div className="text-center p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-xl">
                        <div className="text-3xl font-bold text-green-600 mb-2">$0</div>
                        <div className="text-sm text-gray-700 font-medium">Setup Cost</div>
                    </div>
                </div>

                {/* Terms and Conditions */}
                <div className="border border-gray-200 rounded-xl p-6 bg-gray-50">
                    <div className="flex items-start gap-3">
                        <input
                            type="checkbox"
                            id="terms"
                            {...register('agreedToTerms')}
                            className="mt-1 h-5 w-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                        />
                        <label htmlFor="terms" className="text-sm text-gray-700">
                            I agree to the{' '}
                            <a href="/terms" target="_blank" className="text-blue-600 hover:underline font-medium">
                                Terms of Service
                            </a>{' '}
                            and{' '}
                            <a href="/privacy" target="_blank" className="text-blue-600 hover:underline font-medium">
                                Privacy Policy
                            </a>
                            . I understand that a 15% platform fee will be deducted from each booking.
                        </label>
                    </div>
                    {errors.agreedToTerms && (
                        <p className="text-red-600 text-sm mt-2 ml-8">{errors.agreedToTerms.message}</p>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t">
                    <button
                        type="button"
                        onClick={onBack}
                        disabled={saving}
                        className="px-6 py-3 text-gray-700 hover:text-gray-900 font-medium inline-flex items-center justify-center gap-2 rounded-xl border-2 border-gray-300 hover:border-gray-400 transition-all"
                    >
                        <ChevronLeft className="w-5 h-5" />
                        Back
                    </button>
                    <button
                        type="submit"
                        disabled={saving || !stripeConnected}
                        className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {saving ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                Launching...
                            </>
                        ) : (
                            <>
                                <Rocket className="w-5 h-5" />
                                Go Live Now!
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    )
}
