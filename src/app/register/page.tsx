'use client'

import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Mail, Lock, User, Loader2, Eye, EyeOff, Briefcase, Users, MapPin } from 'lucide-react'
import AutoDetectLocation, { LocationData } from '@/components/AutoDetectLocation'

// US States list
const US_STATES = [
    { code: 'AL', name: 'Alabama' }, { code: 'AK', name: 'Alaska' }, { code: 'AZ', name: 'Arizona' },
    { code: 'AR', name: 'Arkansas' }, { code: 'CA', name: 'California' }, { code: 'CO', name: 'Colorado' },
    { code: 'CT', name: 'Connecticut' }, { code: 'DE', name: 'Delaware' }, { code: 'FL', name: 'Florida' },
    { code: 'GA', name: 'Georgia' }, { code: 'HI', name: 'Hawaii' }, { code: 'ID', name: 'Idaho' },
    { code: 'IL', name: 'Illinois' }, { code: 'IN', name: 'Indiana' }, { code: 'IA', name: 'Iowa' },
    { code: 'KS', name: 'Kansas' }, { code: 'KY', name: 'Kentucky' }, { code: 'LA', name: 'Louisiana' },
    { code: 'ME', name: 'Maine' }, { code: 'MD', name: 'Maryland' }, { code: 'MA', name: 'Massachusetts' },
    { code: 'MI', name: 'Michigan' }, { code: 'MN', name: 'Minnesota' }, { code: 'MS', name: 'Mississippi' },
    { code: 'MO', name: 'Missouri' }, { code: 'MT', name: 'Montana' }, { code: 'NE', name: 'Nebraska' },
    { code: 'NV', name: 'Nevada' }, { code: 'NH', name: 'New Hampshire' }, { code: 'NJ', name: 'New Jersey' },
    { code: 'NM', name: 'New Mexico' }, { code: 'NY', name: 'New York' }, { code: 'NC', name: 'North Carolina' },
    { code: 'ND', name: 'North Dakota' }, { code: 'OH', name: 'Ohio' }, { code: 'OK', name: 'Oklahoma' },
    { code: 'OR', name: 'Oregon' }, { code: 'PA', name: 'Pennsylvania' }, { code: 'RI', name: 'Rhode Island' },
    { code: 'SC', name: 'South Carolina' }, { code: 'SD', name: 'South Dakota' }, { code: 'TN', name: 'Tennessee' },
    { code: 'TX', name: 'Texas' }, { code: 'UT', name: 'Utah' }, { code: 'VT', name: 'Vermont' },
    { code: 'VA', name: 'Virginia' }, { code: 'WA', name: 'Washington' }, { code: 'WV', name: 'West Virginia' },
    { code: 'WI', name: 'Wisconsin' }, { code: 'WY', name: 'Wyoming' }, { code: 'DC', name: 'Washington D.C.' },
]

// Countries list
const COUNTRIES = [
    { code: 'USA', name: 'United States' },
    { code: 'CAN', name: 'Canada' },
    { code: 'MEX', name: 'Mexico' },
    { code: 'GBR', name: 'United Kingdom' },
    { code: 'AUS', name: 'Australia' },
    { code: 'DEU', name: 'Germany' },
    { code: 'FRA', name: 'France' },
    { code: 'IND', name: 'India' },
    { code: 'PAK', name: 'Pakistan' },
    { code: 'CHN', name: 'China' },
    { code: 'JPN', name: 'Japan' },
    { code: 'BRA', name: 'Brazil' },
    { code: 'ARE', name: 'United Arab Emirates' },
    { code: 'SAU', name: 'Saudi Arabia' },
    { code: 'NGA', name: 'Nigeria' },
    { code: 'ZAF', name: 'South Africa' },
    { code: 'NZL', name: 'New Zealand' },
    { code: 'SGP', name: 'Singapore' },
    { code: 'PHL', name: 'Philippines' },
    { code: 'IDN', name: 'Indonesia' },
]

function RegisterForm() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const defaultType = searchParams.get('userType') || 'customer'

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        userType: defaultType as 'customer' | 'provider',
        // Location fields
        city: '',
        state: '',
        zipCode: '',
        country: 'United States',
        latitude: undefined as number | undefined,
        longitude: undefined as number | undefined,
    })
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleLocationDetected = (location: LocationData) => {
        setFormData(prev => ({
            ...prev,
            city: location.city,
            state: location.state,
            zipCode: location.zipCode,
            country: location.country || 'USA',
            latitude: location.latitude,
            longitude: location.longitude,
        }))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        // Validate location fields
        if (!formData.city || !formData.state || !formData.zipCode) {
            setError('Please fill in your location (city, state, and zip code)')
            setLoading(false)
            return
        }

        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            })

            const data = await res.json()

            if (data.success) {
                router.push(data.data.redirect)
            } else {
                setError(data.error || 'Registration failed')
            }
        } catch {
            setError('Something went wrong')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
            <div className="max-w-lg w-full">
                <div className="text-center mb-8">
                    <Link href="/" className="text-4xl font-bold text-blue-600">
                        Vbay
                    </Link>
                    <h1 className="mt-6 text-3xl font-bold text-gray-900">Create your account</h1>
                    <p className="mt-2 text-gray-600">Join thousands of people using Vbay</p>
                </div>

                <div className="bg-white rounded-2xl shadow-xl p-8">
                    {/* Account Type Selection */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-3">
                            I want to...
                        </label>
                        <div className="grid grid-cols-2 gap-4">
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, userType: 'customer' })}
                                className={`p-4 rounded-xl border-2 text-center transition-all ${formData.userType === 'customer'
                                    ? 'border-blue-600 bg-blue-50'
                                    : 'border-gray-200 hover:border-gray-300'
                                    }`}
                            >
                                <Users className={`w-6 h-6 mx-auto mb-2 ${formData.userType === 'customer' ? 'text-blue-600' : 'text-gray-400'}`} />
                                <div className="font-semibold">Hire a Pro</div>
                                <div className="text-xs text-gray-500">Find services</div>
                            </button>
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, userType: 'provider' })}
                                className={`p-4 rounded-xl border-2 text-center transition-all ${formData.userType === 'provider'
                                    ? 'border-blue-600 bg-blue-50'
                                    : 'border-gray-200 hover:border-gray-300'
                                    }`}
                            >
                                <Briefcase className={`w-6 h-6 mx-auto mb-2 ${formData.userType === 'provider' ? 'text-blue-600' : 'text-gray-400'}`} />
                                <div className="font-semibold">Become a Pro</div>
                                <div className="text-xs text-gray-500">Offer services</div>
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Name */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Full name
                            </label>
                            <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="John Doe"
                                    required
                                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Email address
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    placeholder="you@example.com"
                                    required
                                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Password
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    placeholder="••••••••"
                                    required
                                    minLength={6}
                                    className="w-full pl-12 pr-12 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">At least 6 characters</p>
                        </div>

                        {/* Location Section */}
                        <div className="pt-4 border-t border-gray-200">
                            <div className="flex items-center justify-between mb-4">
                                <label className="block text-sm font-medium text-gray-700">
                                    <MapPin className="w-4 h-4 inline mr-1" />
                                    Your Location <span className="text-red-500">*</span>
                                </label>
                                <AutoDetectLocation
                                    onLocationDetected={handleLocationDetected}
                                    buttonText="Auto-detect"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                {/* City */}
                                <div>
                                    <input
                                        type="text"
                                        value={formData.city}
                                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                        placeholder="City"
                                        required
                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                                    />
                                </div>

                                {/* State */}
                                <div>
                                    <select
                                        value={formData.state}
                                        onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                                        required
                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                                    >
                                        <option value="">State</option>
                                        {US_STATES.map((s) => (
                                            <option key={s.code} value={s.code}>{s.code}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Zip Code */}
                                <div>
                                    <input
                                        type="text"
                                        value={formData.zipCode}
                                        onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                                        placeholder="Zip Code"
                                        required
                                        maxLength={10}
                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                                    />
                                </div>

                                {/* Country (selectable) */}
                                <div>
                                    <select
                                        value={formData.country}
                                        onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                                        required
                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                                    >
                                        {COUNTRIES.map((c) => (
                                            <option key={c.code} value={c.name}>{c.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {formData.latitude && formData.longitude && (
                                <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                                    <MapPin className="w-3 h-3" />
                                    Location coordinates captured
                                </p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                            {formData.userType === 'provider' ? 'Create Pro Account' : 'Create Account'}
                        </button>
                    </form>

                    <p className="mt-4 text-xs text-gray-500 text-center">
                        By signing up, you agree to our Terms of Service and Privacy Policy
                    </p>

                    <div className="mt-6 text-center">
                        <p className="text-gray-600">
                            Already have an account?{' '}
                            <Link href="/login" className="text-blue-600 hover:underline font-medium">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default function RegisterPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        }>
            <RegisterForm />
        </Suspense>
    )
}

