'use client'

import { useState, useEffect } from 'react'
import { Briefcase, ChevronLeft, ChevronRight, Loader2, Plus, Trash2, Edit2, Zap, DollarSign, CheckCircle2 } from 'lucide-react'
import AddServiceModal from '@/components/provider/AddServiceModal'

interface Props {
    provider: any
    onSave: () => Promise<void>
    onBack: () => void
    saving: boolean
}

export default function Step5Services({ provider, onSave, onBack, saving }: Props) {
    const [services, setServices] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [error, setError] = useState('')

    const fetchServices = async () => {
        setLoading(true)
        try {
            const res = await fetch('/api/provider/services')
            const data = await res.json()
            if (data.success) {
                setServices(data.data)
            }
        } catch (err) {
            console.error(err)
            setError('Failed to load services')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchServices()
    }, [])

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to remove this service from your profile?')) return
        try {
            const res = await fetch(`/api/provider/services?id=${id}`, { method: 'DELETE' })
            if (res.ok) {
                setServices(services.filter((s) => s.id !== id))
            }
        } catch (err) {
            console.error(err)
        }
    }

    const formatPrice = (s: any) => {
        if (s.pricingType === 'HOURLY') return `$${s.priceMin}-${s.priceMax}/hr`
        if (s.pricingType === 'FIXED') return `$${s.price} fixed`
        if (s.pricingType === 'STARTING') return `Starts at $${s.price}`
        if (s.pricingType === 'WEEKLY') return `$${s.price}/week`
        if (s.pricingType === 'MONTHLY') return `$${s.price}/month`
        return 'Custom quote'
    }

    return (
        <div className="p-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                        <Briefcase className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                        <h2 className="text-3xl font-bold text-gray-900">Services & Pricing</h2>
                        <p className="text-sm text-gray-500">Define your specific offerings and rates</p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    className="w-full md:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-blue-200 transition-all transform hover:-translate-y-1 active:scale-95"
                >
                    <Plus className="w-5 h-5" />
                    Add Service
                </button>
            </div>

            {loading ? (
                <div className="py-24 flex flex-col items-center justify-center bg-gray-50/50 rounded-3xl border-2 border-dashed border-gray-100">
                    <Loader2 className="w-10 h-10 animate-spin text-blue-400 mb-4" />
                    <p className="text-gray-400 font-medium">Fetching your service list...</p>
                </div>
            ) : (
                <div className="space-y-4 mb-10">
                    {services.length === 0 ? (
                        <div className="text-center py-20 bg-gradient-to-br from-white to-gray-50 rounded-3xl border-2 border-dashed border-gray-200 shadow-inner">
                            <div className="w-20 h-20 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center mx-auto mb-6">
                                <Zap className="w-10 h-10 text-gray-300" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Build Your Service Menu</h3>
                            <p className="text-gray-500 mb-8 max-w-sm mx-auto">
                                Add at least one service to complete your profile. Customers will see these on your public portfolio.
                            </p>
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(true)}
                                className="text-blue-600 font-black hover:text-blue-700 underline underline-offset-4 decoration-2"
                            >
                                + Add Your First Service
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-4">
                            {services.map((service) => (
                                <div
                                    key={service.id}
                                    className="group relative flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 bg-white border-2 border-gray-50 rounded-2xl hover:border-blue-100 hover:shadow-xl hover:shadow-blue-50/50 transition-all duration-300"
                                >
                                    <div className="flex-1 min-w-0 pr-4">
                                        <div className="flex items-center gap-2 mb-1">
                                            <h4 className="font-black text-gray-900 truncate text-lg group-hover:text-blue-700 transition-colors">
                                                {service.service.name}
                                            </h4>
                                            <CheckCircle2 className="w-4 h-4 text-green-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                                        </div>
                                        <p className="text-sm text-gray-500 line-clamp-2 italic mb-3">
                                            "{service.description || 'No detailed description provided.'}"
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-black bg-blue-50 text-blue-600 uppercase tracking-tighter">
                                                {service.pricingType}
                                            </span>
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-black bg-green-50 text-green-700">
                                                {formatPrice(service)}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="mt-4 sm:mt-0 flex items-center gap-2 w-full sm:w-auto">
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(service.id)}
                                            className="flex-1 sm:flex-none p-3 text-red-400 hover:text-red-700 hover:bg-red-50 rounded-xl transition-all border border-transparent hover:border-red-100 shadow-sm sm:shadow-none"
                                            title="Remove service"
                                        >
                                            <Trash2 className="w-5 h-5 mx-auto" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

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
                    type="button"
                    onClick={onSave}
                    disabled={saving || services.length === 0}
                    className="group flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-10 py-3 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 transform active:scale-95"
                >
                    {saving && <Loader2 className="w-5 h-5 animate-spin" />}
                    Continue
                    <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
            </div>

            <AddServiceModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={fetchServices}
                categories={provider.categories.map((c: any) => c.category)}
            />
        </div>
    )
}
