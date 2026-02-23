'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { User, Bell, ChevronLeft } from 'lucide-react'

export default function SettingsLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname()

    const tabs = [
        { name: 'Account', href: '/profile/settings/account', icon: User },
        { name: 'Notifications', href: '/profile/settings/notifications', icon: Bell },
    ]

    return (
        <div className="min-h-screen bg-gray-50/50">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="flex flex-col md:flex-row gap-8">
                    {/* Sidebar */}
                    <aside className="w-full md:w-64 flex-shrink-0">
                        <div className="mb-6 md:mb-10">
                            <Link href="/dashboard" className="flex items-center text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors gap-1 group">
                                <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                                Back to Dashboard
                            </Link>
                            <h1 className="text-3xl font-black text-gray-900 mt-2">Settings</h1>
                        </div>

                        <nav className="space-y-1">
                            {tabs.map((tab) => {
                                const isActive = pathname === tab.href
                                return (
                                    <Link
                                        key={tab.name}
                                        href={tab.href}
                                        className={`flex items-center gap-3 px-4 py-3 text-sm font-bold rounded-xl transition-all ${isActive
                                                ? 'bg-white text-blue-600 shadow-sm ring-1 ring-gray-200'
                                                : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
                                            }`}
                                    >
                                        <tab.icon className={`w-5 h-5 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
                                        {tab.name}
                                    </Link>
                                )
                            })}
                        </nav>
                    </aside>

                    {/* Main Content */}
                    <main className="flex-1 bg-white rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden">
                        {children}
                    </main>
                </div>
            </div>
        </div>
    )
}
