'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Loader2, Camera, Trash2, Shield, Info, Eye, EyeOff } from 'lucide-react'
import MediaUpload from '@/components/MediaUpload'
import Image from 'next/image'

const accountSchema = z.object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    email: z.string().email('Invalid email address'),
    phone: z.string().optional(),
    currentPassword: z.string().optional(),
    newPassword: z.string().min(8, 'Password must be at least 8 characters').optional().or(z.literal('')),
})

type AccountFormData = z.infer<typeof accountSchema>

export default function AccountSettingsPage() {
    const router = useRouter()
    const [user, setUser] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
    const [showCurrentPassword, setShowCurrentPassword] = useState(false)
    const [showNewPassword, setShowNewPassword] = useState(false)
    const [isDeactivating, setIsDeactivating] = useState(false)

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        formState: { errors },
    } = useForm<AccountFormData>({
        resolver: zodResolver(accountSchema),
    })

    useEffect(() => {
        fetchProfile()
    }, [])

    const fetchProfile = async () => {
        try {
            const res = await fetch('/api/user/profile')
            const data = await res.json()
            if (data.success) {
                setUser(data.data)
                const nameParts = data.data.name.split(' ')
                setValue('firstName', nameParts[0] || '')
                setValue('lastName', nameParts.slice(1).join(' ') || '')
                setValue('email', data.data.email)
                setValue('phone', data.data.phone || '')
            }
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const onSubmit = async (data: AccountFormData) => {
        setSaving(true)
        setMsg(null)
        try {
            const res = await fetch('/api/profile/settings', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            })
            const result = await res.json()
            if (result.success) {
                setMsg({ type: 'success', text: 'Settings saved successfully!' })
                setUser((prev: any) => ({ ...prev, ...result.data }))
                // Clear passwords
                setValue('currentPassword', '')
                setValue('newPassword', '')
            } else {
                setMsg({ type: 'error', text: result.error || 'Failed to save settings' })
            }
        } catch (err) {
            setMsg({ type: 'error', text: 'An unexpected error occurred' })
        } finally {
            setSaving(false)
        }
    }

    const handlePhotoUpload = async (url: string) => {
        try {
            const res = await fetch('/api/profile/settings', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ profilePhotoUrl: url }),
            })
            if (res.ok) {
                setUser((prev: any) => ({ ...prev, profilePhotoUrl: url }))
                setMsg({ type: 'success', text: 'Profile photo updated!' })
            }
        } catch (err) {
            console.error(err)
        }
    }

    const handleDeactivate = async () => {
        if (!confirm('Are you sure you want to deactivate your account? This action can be undone by contacting support.')) return

        setSaving(true)
        try {
            const res = await fetch('/api/profile/settings', { method: 'DELETE' })
            if (res.ok) {
                alert('Account deactivated. Redirecting to login.')
                await fetch('/api/auth/logout', { method: 'POST' })
                router.push('/login')
            }
        } catch (err) {
            console.error(err)
        } finally {
            setSaving(false)
        }
    }

    if (loading) return (
        <div className="p-20 flex justify-center">
            <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
        </div>
    )

    return (
        <div className="p-8">
            <div className="mb-10">
                <h2 className="text-2xl font-black text-gray-900 mb-1">Account details</h2>
                <p className="text-gray-500">Manage your personal information and security settings.</p>
            </div>

            {msg && (
                <div className={`mb-8 p-4 rounded-xl font-bold flex items-center gap-3 animate-in fade-in slide-in-from-top-4 ${msg.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'
                    }`}>
                    <div className={`w-2 h-2 rounded-full ${msg.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`} />
                    {msg.text}
                </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-10">
                {/* Profile Photo Section */}
                <section>
                    <h3 className="text-sm font-black uppercase tracking-widest text-gray-400 mb-6 flex items-center gap-2">
                        <Camera className="w-4 h-4" /> Profile Photo
                    </h3>
                    <div className="flex items-center gap-8">
                        <div className="relative w-24 h-24 rounded-full overflow-hidden border-4 border-gray-100 shadow-xl bg-gray-50 flex-shrink-0">
                            {(user?.profilePhotoUrl || user?.image) ? (
                                <Image src={user.profilePhotoUrl || user.image} alt="" fill className="object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-3xl font-black text-gray-300">
                                    {user?.name?.charAt(0)}
                                </div>
                            )}
                        </div>
                        <div className="flex-1">
                            <MediaUpload
                                onUploadComplete={handlePhotoUpload}
                                folder="profiles"
                                accept="image/*"
                                className="w-full max-w-xs"
                            />
                            <p className="mt-2 text-xs text-gray-400 font-medium">Clear photos of your face help build trust with clients.</p>
                        </div>
                    </div>
                </section>

                <hr className="border-gray-100" />

                {/* Basic Info */}
                <section>
                    <h3 className="text-sm font-black uppercase tracking-widest text-gray-400 mb-6">Personal Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">First Name</label>
                            <input
                                {...register('firstName')}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 focus:outline-none transition-all font-medium"
                            />
                            {errors.firstName && <p className="mt-1 text-xs text-red-500 font-bold">{errors.firstName.message}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Last Name</label>
                            <input
                                {...register('lastName')}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 focus:outline-none transition-all font-medium"
                            />
                            {errors.lastName && <p className="mt-1 text-xs text-red-500 font-bold">{errors.lastName.message}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
                            <input
                                {...register('email')}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 focus:outline-none transition-all font-medium"
                            />
                            {errors.email && <p className="mt-1 text-xs text-red-500 font-bold">{errors.email.message}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Phone Number</label>
                            <input
                                {...register('phone')}
                                placeholder="+1 (555) 000-0000"
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 focus:outline-none transition-all font-medium"
                            />
                        </div>
                    </div>
                </section>

                <hr className="border-gray-100" />

                {/* Security */}
                <section>
                    <h3 className="text-sm font-black uppercase tracking-widest text-gray-400 mb-6 flex items-center gap-2">
                        <Shield className="w-4 h-4" /> Password & Security
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="relative">
                            <label className="block text-sm font-bold text-gray-700 mb-2">Current Password</label>
                            <div className="relative">
                                <input
                                    type={showCurrentPassword ? 'text' : 'password'}
                                    {...register('currentPassword')}
                                    className="w-full px-4 py-3 pr-12 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 focus:outline-none transition-all font-medium"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    {showCurrentPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>
                        <div className="relative">
                            <label className="block text-sm font-bold text-gray-700 mb-2">New Password (Min 8 chars)</label>
                            <div className="relative">
                                <input
                                    type={showNewPassword ? 'text' : 'password'}
                                    {...register('newPassword')}
                                    className="w-full px-4 py-3 pr-12 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 focus:outline-none transition-all font-medium"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowNewPassword(!showNewPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                            {errors.newPassword && <p className="mt-1 text-xs text-red-500 font-bold">{errors.newPassword.message}</p>}
                        </div>
                    </div>
                </section>

                {/* Footer Actions */}
                <div className="pt-10 border-t flex flex-col sm:flex-row justify-between items-center gap-6">
                    <button
                        type="button"
                        onClick={handleDeactivate}
                        disabled={saving}
                        className="flex items-center gap-2 text-red-500 hover:text-red-700 font-black text-sm uppercase tracking-tighter hover:underline"
                    >
                        <Trash2 className="w-4 h-4" />
                        Deactivate account
                    </button>

                    <button
                        type="submit"
                        disabled={saving}
                        className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-10 py-4 rounded-xl font-black shadow-xl shadow-blue-100 hover:shadow-blue-200 transition-all disabled:opacity-50 transform active:scale-95"
                    >
                        {saving && <Loader2 className="w-5 h-5 animate-spin" />}
                        Save changes
                    </button>
                </div>
            </form>

            <div className="mt-12 p-6 bg-blue-50 rounded-2xl border border-blue-100 flex gap-4 items-start">
                <div className="p-2 bg-white rounded-lg shadow-sm">
                    <Info className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                    <h4 className="font-black text-blue-900 text-sm mb-1">Why do we need this?</h4>
                    <p className="text-xs text-blue-800 leading-relaxed font-semibold opacity-80">
                        Updating your official contact info ensures you receive project updates and payout notifications on time. We never share your private phone number with Pros unless you explicitly allow it.
                    </p>
                </div>
            </div>
        </div>
    )
}
