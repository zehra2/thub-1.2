'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ChevronLeft, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import Step4Preferences from '@/components/provider/onboarding/Step4Preferences'

export default function PreferencesPage() {
    const router = useRouter()
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [data, setData] = useState<any>(null)
    const [error, setError] = useState('')

    useEffect(() => {
        fetch('/api/provider/preferences')
            .then(res => res.json())
            .then(res => {
                if (res.success) setData(res.data)
                else setError('Failed to load preferences')
            })
            .catch(() => setError('Failed to load preferences'))
            .finally(() => setLoading(false))
    }, [])

    const handleSave = async (updatedData: any) => {
        setSaving(true)
        try {
            const res = await fetch('/api/provider/preferences', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedData)
            })
            if (res.ok) {
                // Success message or redirect
                alert('Preferences saved successfully')
                router.push('/provider/dashboard')
            } else {
                alert('Failed to save')
            }
        } catch {
            alert('Error saving preferences')
        } finally {
            setSaving(false)
        }
    }

    if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-3xl mx-auto px-4">
                <div className="mb-6 flex items-center gap-4">
                    <Link href="/provider/dashboard" className="p-2 hover:bg-gray-200 rounded-full">
                        <ChevronLeft className="w-6 h-6 text-gray-600" />
                    </Link>
                    <h1 className="text-2xl font-bold text-gray-900">Preferences</h1>
                </div>

                {error && <div className="p-4 bg-red-50 text-red-600 rounded-lg mb-6">{error}</div>}

                {data && (
                    <Step4Preferences
                        data={data}
                        onSave={handleSave}
                        onBack={() => router.push('/provider/dashboard')}
                        saving={saving}
                    />
                )}
            </div>
        </div>
    )
}
