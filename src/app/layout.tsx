import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import Link from 'next/link'
import Navbar from '@/components/Navbar'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'VBay Marketplace - Find Local Service Professionals',
  description: 'Connect with trusted local pros for home services, events, lessons, and more.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Navbar />

        <main className="min-h-screen">
          {children}
        </main>

        <footer className="bg-gray-900 text-white mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-lg">V</span>
                  </div>
                  <span className="text-xl font-bold">VBay</span>
                </div>
                <p className="text-gray-400">Connecting customers with local professionals.</p>
              </div>
              <div>
                <h4 className="font-semibold mb-4">Customers</h4>
                <ul className="space-y-2 text-gray-400">
                  <li><Link href="/categories" className="hover:text-white transition-colors">Browse services</Link></li>
                  <li><Link href="/request" className="hover:text-white transition-colors">Post a request</Link></li>
                  <li><Link href="/dashboard" className="hover:text-white transition-colors">My requests</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-4">Professionals</h4>
                <ul className="space-y-2 text-gray-400">
                  <li><Link href="/register?userType=provider" className="hover:text-white transition-colors">Join as pro</Link></li>
                  <li><Link href="/provider/dashboard" className="hover:text-white transition-colors">Pro dashboard</Link></li>
                  <li><Link href="/provider/leads" className="hover:text-white transition-colors">View leads</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-4">Company</h4>
                <ul className="space-y-2 text-gray-400">
                  <li><Link href="/" className="hover:text-white transition-colors">About</Link></li>
                  <li><Link href="/" className="hover:text-white transition-colors">Contact</Link></li>
                  <li><Link href="/" className="hover:text-white transition-colors">Terms of Service</Link></li>
                </ul>
              </div>
            </div>
            <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
              © 2026 VBay Marketplace. All rights reserved.
            </div>
          </div>
        </footer>
      </body>
    </html>
  )
}
