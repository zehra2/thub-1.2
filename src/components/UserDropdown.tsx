'use client'

import React, { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { User, Settings, Bell, LogOut, ChevronDown, FileText } from 'lucide-react'
import Image from 'next/image'

interface UserDropdownProps {
    user: {
        id: string
        name: string
        email: string
        image?: string
        profilePhotoUrl?: string
        userType: string
    }
    onLogout: () => void
}

export default function UserDropdown({ user, onLogout }: UserDropdownProps) {
    const [isOpen, setIsOpen] = useState(false)
    const dropdownRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 p-1 rounded-full hover:bg-gray-100 transition-all focus:outline-none ring-2 ring-transparent active:ring-blue-100"
            >
                <div className="relative w-8 h-8 rounded-full overflow-hidden border border-gray-200 bg-gray-50 flex items-center justify-center">
                    {(user.profilePhotoUrl || user.image) ? (
                        <Image src={user.profilePhotoUrl || user.image || ''} alt="" fill className="object-cover" />
                    ) : (
                        <span className="text-sm font-black text-gray-400 uppercase">{user.name.charAt(0)}</span>
                    )}
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-gray-100 py-3 z-[60] animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-4 py-3 mb-2 border-b border-gray-50">
                        <p className="text-sm font-black text-gray-900 truncate">{user.name}</p>
                        <p className="text-xs text-gray-500 truncate mt-0.5">{user.email}</p>
                    </div>

                    <div className="px-2 space-y-1">
                        <Link
                            href="/dashboard"
                            onClick={() => setIsOpen(false)}
                            className="flex items-center gap-3 px-3 py-2.5 text-sm font-bold text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-all"
                        >
                            <FileText className="w-4 h-4" />
                            My Service Requests
                        </Link>
                        <Link
                            href="/profile/settings/account"
                            onClick={() => setIsOpen(false)}
                            className="flex items-center gap-3 px-3 py-2.5 text-sm font-bold text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-all"
                        >
                            <Settings className="w-4 h-4" />
                            Account Settings
                        </Link>
                        <Link
                            href="/profile/settings/notifications"
                            onClick={() => setIsOpen(false)}
                            className="flex items-center gap-3 px-3 py-2.5 text-sm font-bold text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-all"
                        >
                            <Bell className="w-4 h-4" />
                            Notification Settings
                        </Link>
                    </div>

                    <div className="mt-3 pt-3 border-t border-gray-50 px-2 text-center">
                        <button
                            onClick={() => {
                                setIsOpen(false)
                                onLogout()
                            }}
                            className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-bold text-red-500 hover:bg-red-50 rounded-xl transition-all"
                        >
                            <LogOut className="w-4 h-4" />
                            Logout
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}
