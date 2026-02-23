'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
    Menu, X, User, LogOut, Home, Briefcase, FileText,
    Settings, DollarSign, Star, MessageSquare, ChevronDown,
    Sparkles, ArrowRight, ChevronRight
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import UserDropdown from './UserDropdown'

interface UserSession {
    id: string
    email: string
    name: string
    userType: string
    roles: string[]
    image?: string
    profilePhotoUrl?: string
}

interface Category {
    id: string
    name: string
    slug: string
    subCategories?: {
        id: string
        name: string
        slug: string
    }[]
}

export default function Navbar() {
    const pathname = usePathname()
    const router = useRouter()
    const [user, setUser] = useState<UserSession | null>(null)
    const [loading, setLoading] = useState(true)
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const [megamenuOpen, setMegamenuOpen] = useState(false)
    const [categories, setCategories] = useState<Category[]>([])
    const [activeCategory, setActiveCategory] = useState<Category | null>(null)

    useEffect(() => {
        fetchUser()
        fetchCategories()
    }, [pathname])

    const fetchUser = async () => {
        try {
            const res = await fetch('/api/auth/me')
            const data = await res.json()
            if (data.success && data.data) {
                setUser(data.data)
            } else {
                setUser(null)
            }
        } catch {
            setUser(null)
        } finally {
            setLoading(false)
        }
    }

    const fetchCategories = async () => {
        try {
            const res = await fetch('/api/categories?includeSub=true')
            const data = await res.json()
            if (data.success) {
                setCategories(data.data)
                if (data.data.length > 0) {
                    setActiveCategory(data.data[0])
                }
            }
        } catch (err) {
            console.error('Failed to fetch categories:', err)
        }
    }

    const handleLogout = async () => {
        await fetch('/api/auth/logout', { method: 'POST' })
        setUser(null)
        router.push('/login')
    }

    const isProvider = user?.userType === 'provider' || user?.roles.includes('PROVIDER')

    return (
        <nav className="bg-white border-b sticky top-0 z-[100]">
            <div className="max-w-7xl mx-auto px-4">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold text-lg">V</span>
                        </div>
                        <span className="text-xl font-bold text-gray-900">VBay</span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-6 h-full">
                        <div
                            className="relative h-full flex items-center"
                            onMouseEnter={() => setMegamenuOpen(true)}
                            onMouseLeave={() => setMegamenuOpen(false)}
                        >
                            <Link
                                href="/browse"
                                className={`text-gray-600 hover:text-gray-900 font-bold text-sm tracking-tight flex items-center gap-1 transition-colors ${pathname === '/browse' ? 'text-blue-600' : ''}`}
                            >
                                Browse Services
                                <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${megamenuOpen ? 'rotate-180' : ''}`} />
                            </Link>

                            {/* MEGA MENU */}
                            <AnimatePresence>
                                {megamenuOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10, scale: 0.98 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.98 }}
                                        transition={{ duration: 0.2 }}
                                        className="absolute top-full right-0 w-[680px] bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden mt-1 z-50"
                                    >
                                        <div className="flex h-[380px]">
                                            {/* Category Side (Left) */}
                                            <div className="w-1/3 bg-gray-50 border-r py-4 overflow-y-auto">
                                                <div className="px-5 mb-3">
                                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Main Categories</span>
                                                </div>
                                                <div className="space-y-0.5">
                                                    {categories.map((cat) => (
                                                        <button
                                                            key={cat.id}
                                                            onMouseEnter={() => setActiveCategory(cat)}
                                                            onClick={() => {
                                                                router.push(`/browse?category=${cat.slug}`)
                                                                setMegamenuOpen(false)
                                                            }}
                                                            className={`w-full text-left px-5 py-2.5 text-sm flex items-center justify-between transition-all ${activeCategory?.id === cat.id
                                                                ? 'bg-white text-blue-600 font-bold border-l-4 border-blue-600 shadow-sm'
                                                                : 'text-gray-600 font-semibold hover:bg-gray-100'
                                                                }`}
                                                        >
                                                            {cat.name}
                                                            <ChevronRight className={`w-4 h-4 transition-opacity ${activeCategory?.id === cat.id ? 'opacity-100' : 'opacity-0'}`} />
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* SubCategory Side (Right) */}
                                            <div className="flex-1 p-6 overflow-y-auto">
                                                {activeCategory && (
                                                    <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                                                        <div className="flex items-center justify-between mb-6">
                                                            <div>
                                                                <h3 className="text-xl font-bold text-gray-900">{activeCategory.name}</h3>
                                                                <div className="w-10 h-1 bg-blue-600 rounded-full mt-1.5" />
                                                            </div>
                                                            <Link
                                                                href={`/browse?category=${activeCategory.slug}`}
                                                                onClick={() => setMegamenuOpen(false)}
                                                                className="text-[10px] font-bold text-blue-600 uppercase tracking-widest hover:text-blue-800 flex items-center gap-1 group"
                                                            >
                                                                View All <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                                                            </Link>
                                                        </div>

                                                        {activeCategory.subCategories && activeCategory.subCategories.length > 0 ? (
                                                            <div className="grid grid-cols-2 gap-3">
                                                                {activeCategory.subCategories.map((sub) => (
                                                                    <Link
                                                                        key={sub.id}
                                                                        href={`/browse?category=${activeCategory.slug}&sub=${sub.slug}`}
                                                                        onClick={() => setMegamenuOpen(false)}
                                                                        className="group p-3 rounded-xl hover:bg-blue-50 border border-transparent hover:border-blue-100 transition-all"
                                                                    >
                                                                        <div className="flex items-center gap-3">
                                                                            <div className="w-7 h-7 rounded-lg bg-gray-100 group-hover:bg-blue-600 transition-colors flex items-center justify-center shrink-0">
                                                                                <Sparkles className="w-3.5 h-3.5 text-gray-400 group-hover:text-white" />
                                                                            </div>
                                                                            <span className="font-semibold text-gray-700 text-sm group-hover:text-blue-700 leading-tight">{sub.name}</span>
                                                                        </div>
                                                                    </Link>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <div className="flex flex-col items-center justify-center h-full text-center py-5">
                                                                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                                                                    <Sparkles className="w-6 h-6 text-gray-300" />
                                                                </div>
                                                                <p className="text-gray-400 font-semibold text-xs italic">No sub-services found.</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <div className="bg-gray-900 px-4 py-2.5 text-center">
                                            <p className="text-[9px] font-semibold text-gray-400 uppercase tracking-[0.2em]">1,000+ Services Available on VBay</p>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {user ? (
                            <>
                                {isProvider ? (
                                    <>
                                        <Link
                                            href="/provider/dashboard"
                                            className={`text-gray-600 hover:text-gray-900 font-medium ${pathname?.startsWith('/provider') ? 'text-blue-600' : ''}`}
                                        >
                                            Dashboard
                                        </Link>
                                        <Link
                                            href="/provider/leads"
                                            className={`text-gray-600 hover:text-gray-900 font-medium`}
                                        >
                                            Leads
                                        </Link>
                                        <Link
                                            href="/messages"
                                            className={`text-gray-600 hover:text-gray-900 font-medium ${pathname === '/messages' ? 'text-blue-600' : ''}`}
                                        >
                                            Messages
                                        </Link>
                                        <Link
                                            href="/dashboard"
                                            className={`text-gray-600 hover:text-gray-900 font-medium ${pathname === '/dashboard' ? 'text-blue-600' : ''}`}
                                        >
                                            My Requests
                                        </Link>
                                    </>
                                ) : (
                                    <>
                                        <Link
                                            href="/dashboard"
                                            className={`text-gray-600 hover:text-gray-900 font-medium ${pathname === '/dashboard' ? 'text-blue-600' : ''}`}
                                        >
                                            My Requests
                                        </Link>
                                        <Link
                                            href="/bookings"
                                            className={`text-gray-600 hover:text-gray-900 font-medium ${pathname === '/bookings' ? 'text-blue-600' : ''}`}
                                        >
                                            My Bookings
                                        </Link>
                                        <Link
                                            href="/messages"
                                            className={`text-gray-600 hover:text-gray-900 font-medium ${pathname === '/messages' ? 'text-blue-600' : ''}`}
                                        >
                                            Messages
                                        </Link>
                                    </>
                                )}

                                <div className="flex items-center gap-3 pl-4 border-l">
                                    <UserDropdown
                                        user={{
                                            id: user.id,
                                            name: user.name,
                                            email: user.email,
                                            userType: user.userType,
                                            image: user.image,
                                            profilePhotoUrl: user.profilePhotoUrl
                                        }}
                                        onLogout={handleLogout}
                                    />
                                    {isProvider && (
                                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-bold uppercase tracking-wider">
                                            Pro
                                        </span>
                                    )}
                                </div>
                            </>
                        ) : (
                            <div className="flex items-center gap-4">
                                <Link
                                    href="/login"
                                    className="text-gray-600 hover:text-gray-900 font-medium"
                                >
                                    Login
                                </Link>
                                <Link
                                    href="/register"
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                                >
                                    Get Started
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="md:hidden p-2"
                    >
                        {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>

                {/* Mobile Menu */}
                <AnimatePresence>
                    {mobileMenuOpen && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="md:hidden py-4 border-t overflow-hidden"
                        >
                            <div className="space-y-2">
                                <Link
                                    href="/browse"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="block px-4 py-2 text-gray-900 font-bold hover:bg-gray-50 rounded-lg"
                                >
                                    Browse Services
                                </Link>

                                {user ? (
                                    <>
                                        {isProvider ? (
                                            <>
                                                <Link
                                                    href="/provider/dashboard"
                                                    onClick={() => setMobileMenuOpen(false)}
                                                    className="block px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg"
                                                >
                                                    Dashboard
                                                </Link>
                                                <Link
                                                    href="/provider/leads"
                                                    onClick={() => setMobileMenuOpen(false)}
                                                    className="block px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg"
                                                >
                                                    Leads
                                                </Link>
                                                <Link
                                                    href="/messages"
                                                    onClick={() => setMobileMenuOpen(false)}
                                                    className="block px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg"
                                                >
                                                    Messages
                                                </Link>
                                            </>
                                        ) : (
                                            <>
                                                <Link
                                                    href="/dashboard"
                                                    onClick={() => setMobileMenuOpen(false)}
                                                    className="block px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg"
                                                >
                                                    My Requests
                                                </Link>
                                                <Link
                                                    href="/bookings"
                                                    onClick={() => setMobileMenuOpen(false)}
                                                    className="block px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg"
                                                >
                                                    My Bookings
                                                </Link>
                                            </>
                                        )}
                                        <div className="pt-2 border-t">
                                            <button
                                                onClick={handleLogout}
                                                className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                                            >
                                                Logout
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <Link
                                            href="/login"
                                            onClick={() => setMobileMenuOpen(false)}
                                            className="block px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg"
                                        >
                                            Login
                                        </Link>
                                        <Link
                                            href="/register"
                                            onClick={() => setMobileMenuOpen(false)}
                                            className="block px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg text-center mx-4"
                                        >
                                            Get Started
                                        </Link>
                                    </>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </nav>
    )
}
