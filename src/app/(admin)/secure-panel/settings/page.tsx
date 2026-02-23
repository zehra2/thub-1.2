'use client'

import { useState } from 'react'
import { Save, Loader2 } from 'lucide-react'

export default function AdminSettingsPage() {
    const [saving, setSaving] = useState(false)
    const [settings, setSettings] = useState({
        platformName: 'VBay Marketplace',
        platformFeePercent: 10,
        minBookingPrice: 25,
        maxLeadsPerProvider: 10,
        premiumPrice: 99,
        proPrice: 49,
        enabledCategories: true,
        requireProviderApproval: true,
    })

    const handleSave = async () => {
        setSaving(true)
        // Simulated save - in production would call API
        await new Promise(resolve => setTimeout(resolve, 1000))
        setSaving(false)
        alert('Settings saved successfully!')
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
                    <p className="text-gray-600">Configure platform settings</p>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg font-medium transition-colors"
                >
                    {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                    Save Changes
                </button>
            </div>

            <div className="grid gap-6">
                {/* General Settings */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                    <h2 className="text-lg font-bold text-gray-900 mb-4">General Settings</h2>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Platform Name</label>
                            <input
                                type="text"
                                value={settings.platformName}
                                onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Platform Fee (%)</label>
                            <input
                                type="number"
                                value={settings.platformFeePercent}
                                onChange={(e) => setSettings({ ...settings, platformFeePercent: Number(e.target.value) })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Minimum Booking Price ($)</label>
                            <input
                                type="number"
                                value={settings.minBookingPrice}
                                onChange={(e) => setSettings({ ...settings, minBookingPrice: Number(e.target.value) })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Max Leads Per Provider/Day</label>
                            <input
                                type="number"
                                value={settings.maxLeadsPerProvider}
                                onChange={(e) => setSettings({ ...settings, maxLeadsPerProvider: Number(e.target.value) })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>
                </div>

                {/* Subscription Pricing */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                    <h2 className="text-lg font-bold text-gray-900 mb-4">Subscription Pricing</h2>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Premium Tier Price ($/month)</label>
                            <input
                                type="number"
                                value={settings.premiumPrice}
                                onChange={(e) => setSettings({ ...settings, premiumPrice: Number(e.target.value) })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Professional Tier Price ($/month)</label>
                            <input
                                type="number"
                                value={settings.proPrice}
                                onChange={(e) => setSettings({ ...settings, proPrice: Number(e.target.value) })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>
                </div>

                {/* Feature Toggles */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                    <h2 className="text-lg font-bold text-gray-900 mb-4">Feature Toggles</h2>
                    <div className="space-y-4">
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={settings.enabledCategories}
                                onChange={(e) => setSettings({ ...settings, enabledCategories: e.target.checked })}
                                className="w-5 h-5 rounded text-blue-600"
                            />
                            <span className="text-gray-700">Enable Category Filtering</span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={settings.requireProviderApproval}
                                onChange={(e) => setSettings({ ...settings, requireProviderApproval: e.target.checked })}
                                className="w-5 h-5 rounded text-blue-600"
                            />
                            <span className="text-gray-700">Require Manual Provider Approval</span>
                        </label>
                    </div>
                </div>

                {/* Stripe Configuration */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                    <h2 className="text-lg font-bold text-gray-900 mb-4">Stripe Configuration</h2>
                    <p className="text-gray-600 mb-4">
                        Configure Stripe settings in your <code className="bg-gray-100 px-2 py-1 rounded">.env.local</code> file:
                    </p>
                    <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                        <pre>{`STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_PREMIUM=price_...
STRIPE_PRICE_PRO=price_...`}</pre>
                    </div>
                </div>
            </div>
        </div>
    )
}
