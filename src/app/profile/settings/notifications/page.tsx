'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Bell, Smartphone, Mail, Save, Info, Check } from 'lucide-react'

const DEFAULT_PREFERENCES = {
    messages: true,
    projectUpdates: true,
    promotions: false,
    accountSupport: true,
    textNotifications: true,
    emailTips: true,
    emailRecommendations: true,
    emailOffers: false,
    emailFeedback: true,
    emailReminders: true,
    featureUpdates: true,
}

export default function NotificationsSettingsPage() {
    const [prefs, setPrefs] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

    useEffect(() => {
        fetchPrefs()
    }, [])

    const fetchPrefs = async () => {
        try {
            const res = await fetch('/api/user/profile')
            const data = await res.json()
            if (data.success) {
                setPrefs(data.data.notificationPreferences || DEFAULT_PREFERENCES)
            }
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const toggle = (key: string) => {
        setPrefs((prev: any) => ({ ...prev, [key]: !prev[key] }))
    }

    const handleSave = async () => {
        setSaving(true)
        setMsg(null)
        try {
            const res = await fetch('/api/profile/settings', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ notificationPreferences: prefs }),
            })
            const result = await res.json()
            if (result.success) {
                setMsg({ type: 'success', text: 'Notification preferences saved!' })
                setTimeout(() => setMsg(null), 3000)
            } else {
                setMsg({ type: 'error', text: result.error || 'Failed to save' })
            }
        } catch (err) {
            setMsg({ type: 'error', text: 'Error saving preferences' })
        } finally {
            setSaving(false)
        }
    }

    if (loading) return (
        <div className="p-20 flex justify-center">
            <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
        </div>
    )

    const ToggleItem = ({ id, label, description, checked, onChange }: any) => (
        <div className="flex items-start justify-between py-6 group">
            <div className="pr-4">
                <label htmlFor={id} className="block text-sm font-black text-gray-900 mb-1 group-hover:text-blue-700 transition-colors cursor-pointer capitalize">
                    {label}
                </label>
                <p className="text-xs text-gray-500 font-medium leading-relaxed">{description}</p>
            </div>
            <button
                type="button"
                id={id}
                onClick={() => onChange(id)}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 ${checked ? 'bg-blue-600' : 'bg-gray-200'
                    }`}
            >
                <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${checked ? 'translate-x-5' : 'translate-x-0'
                        }`}
                />
            </button>
        </div>
    )

    return (
        <div className="p-8">
            <div className="mb-10 flex justify-between items-start">
                <div>
                    <h2 className="text-2xl font-black text-gray-900 mb-1">Notification preferences</h2>
                    <p className="text-gray-500">Control how and when we contact you.</p>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-black shadow-lg shadow-blue-100 transition-all disabled:opacity-50 transform active:scale-95 text-sm"
                >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Save preferences
                </button>
            </div>

            {msg && (
                <div className={`mb-8 p-4 rounded-xl font-bold flex items-center gap-3 animate-in fade-in slide-in-from-top-4 ${msg.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'
                    }`}>
                    {msg.type === 'success' ? <Check className="w-5 h-5" /> : <Info className="w-5 h-5" />}
                    {msg.text}
                </div>
            )}

            <div className="space-y-12">
                {/* Push Notifications */}
                <section>
                    <h3 className="text-sm font-black uppercase tracking-widest text-gray-400 mb-4 flex items-center gap-2">
                        <Bell className="w-4 h-4" /> Push Notifications
                    </h3>
                    <div className="divide-y divide-gray-100 bg-gray-50/50 px-6 rounded-2xl border border-gray-100">
                        <ToggleItem
                            id="messages"
                            label="Messages"
                            description="New messages from pros or customers about your projects."
                            checked={prefs.messages}
                            onChange={toggle}
                        />
                        <ToggleItem
                            id="projectUpdates"
                            label="Project reminders and updates"
                            description="Notifications about upcoming projects, booking confirmations, and status updates."
                            checked={prefs.projectUpdates}
                            onChange={toggle}
                        />
                        <ToggleItem
                            id="promotions"
                            label="Promotions and tips"
                            description="Coupons, promotions, surveys, and project ideas tailored for you."
                            checked={prefs.promotions}
                            onChange={toggle}
                        />
                        <ToggleItem
                            id="accountSupport"
                            label="Account support"
                            description="Important information about your account, security, and privacy."
                            checked={prefs.accountSupport}
                            onChange={toggle}
                        />
                    </div>
                </section>

                {/* Text Notifications */}
                <section>
                    <h3 className="text-sm font-black uppercase tracking-widest text-gray-400 mb-4 flex items-center gap-2">
                        <Smartphone className="w-4 h-4" /> Text Me About
                    </h3>
                    <div className="divide-y divide-gray-100 bg-gray-50/50 px-6 rounded-2xl border border-gray-100">
                        <ToggleItem
                            id="textNotifications"
                            label="All text notifications"
                            description="Receive project alerts and urgent messages via SMS to your verified phone number."
                            checked={prefs.textNotifications}
                            onChange={toggle}
                        />
                    </div>
                </section>

                {/* Email Notifications */}
                <section>
                    <h3 className="text-sm font-black uppercase tracking-widest text-gray-400 mb-4 flex items-center gap-2">
                        <Mail className="w-4 h-4" /> Email Me About
                    </h3>
                    <div className="divide-y divide-gray-100 bg-gray-50/50 px-6 rounded-2xl border border-gray-100">
                        <ToggleItem
                            id="emailTips"
                            label="Helpful tips and inspiration"
                            description="Cost guides, checklists, and tips from pros on how to get projects done."
                            checked={prefs.emailTips}
                            onChange={toggle}
                        />
                        <ToggleItem
                            id="emailRecommendations"
                            label="Recommendations"
                            description="Personalized suggestions for projects and pros we think you'll love."
                            checked={prefs.emailRecommendations}
                            onChange={toggle}
                        />
                        <ToggleItem
                            id="emailOffers"
                            label="Special offers"
                            description="Discounts, rewards, and promotions to help you save on your next project."
                            checked={prefs.emailOffers}
                            onChange={toggle}
                        />
                        <ToggleItem
                            id="emailFeedback"
                            label="Invitations to give feedback"
                            description="Quick surveys and review requests after completing a project."
                            checked={prefs.emailFeedback}
                            onChange={toggle}
                        />
                        <ToggleItem
                            id="emailReminders"
                            label="Reminders"
                            description="Incomplete requests, recurring projects, and upcoming bookings."
                            checked={prefs.emailReminders}
                            onChange={toggle}
                        />
                        <ToggleItem
                            id="featureUpdates"
                            label="Other"
                            description="Feature updates, company news, and new product announcements."
                            checked={prefs.featureUpdates}
                            onChange={toggle}
                        />
                    </div>
                </section>
            </div>

            <div className="mt-12 p-6 bg-indigo-50 rounded-2xl border border-indigo-100 flex gap-4 items-start">
                <div className="p-2 bg-white rounded-lg shadow-sm">
                    <Info className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                    <h4 className="font-black text-indigo-900 text-sm mb-1">Your Privacy Matters</h4>
                    <p className="text-xs text-indigo-800 leading-relaxed font-semibold opacity-80">
                        We only send you the notifications you want. You can always change these settings at any time. Critical account security alerts will always be sent via email.
                    </p>
                </div>
            </div>
        </div>
    )
}
