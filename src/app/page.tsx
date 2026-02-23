'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useEffect, FormEvent } from 'react'
import {
  Hammer, Sparkles, Camera, Music, Dumbbell, Car, Palette, Wrench,
  Search, ArrowRight, Star, Shield, Clock
} from 'lucide-react'
import ContactUs from '@/components/ContactUs'
import SearchAutocomplete from '@/components/request/SearchAutocomplete'
import RequestModal from '@/components/request/RequestModal'

export default function LandingPage() {
  const router = useRouter()
  const [searchService, setSearchService] = useState('')
  const [searchZip, setSearchZip] = useState('')
  const [featuredPros, setFeaturedPros] = useState<any[]>([])
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null)
  const [categories, setCategories] = useState<any[]>([
    { name: 'Home Improvement', icon: Hammer, slug: 'home-improvement' },
    { name: 'House Cleaning', icon: Sparkles, slug: 'cleaning' },
    { name: 'Photography', icon: Camera, slug: 'photography' },
    { name: 'Music Lessons', icon: Music, slug: 'music-lessons' },
    { name: 'Personal Training', icon: Dumbbell, slug: 'personal-training' },
    { name: 'Auto Repair', icon: Car, slug: 'auto-repair' },
    { name: 'Painting', icon: Palette, slug: 'painting' },
    { name: 'Plumbing', icon: Wrench, slug: 'plumbing' },
  ])

  useEffect(() => {
    // Fetch categories
    const initialHardcodedCategories = [
      { name: 'Home Improvement', icon: Hammer, slug: 'home-improvement' },
      { name: 'House Cleaning', icon: Sparkles, slug: 'cleaning' },
      { name: 'Photography', icon: Camera, slug: 'photography' },
      { name: 'Music Lessons', icon: Music, slug: 'music-lessons' },
      { name: 'Personal Training', icon: Dumbbell, slug: 'personal-training' },
      { name: 'Auto Repair', icon: Car, slug: 'auto-repair' },
      { name: 'Painting', icon: Palette, slug: 'painting' },
      { name: 'Plumbing', icon: Wrench, slug: 'plumbing' },
    ];

    fetch('/api/categories')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          // Merge with icons if names match
          const merged = data.data.map((c: any) => {
            const found = initialHardcodedCategories.find(h => h.name.toLowerCase() === c.name.toLowerCase() || h.slug === c.slug)
            return { ...c, icon: found?.icon || Sparkles }
          })
          setCategories(merged)
        }
      })
      .catch(err => console.error(err))

    fetch('/api/providers/featured')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setFeaturedPros(data.data)
        }
      })
      .catch(err => console.error(err))
  }, [])

  const handleSearch = (e: FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (searchService) params.set('search', searchService)
    if (searchZip) params.set('zip', searchZip)
    router.push(`/categories?${params.toString()}`)
  }

  return (
    <>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 text-white py-24 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-72 h-72 bg-white rounded-full -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full translate-x-1/3 translate-y-1/3" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
            Find trusted local pros<br />for any project
          </h1>
          <p className="text-xl md:text-2xl mb-12 max-w-3xl mx-auto text-blue-100">
            Get things done with Vbay — home repairs, cleaning, events, lessons, wellness, and more.
          </p>

          <div className="max-w-4xl mx-auto">
            <SearchAutocomplete />
          </div>

          {/* Trust Indicators */}
          <div className="mt-12 flex flex-wrap justify-center gap-8 text-blue-100">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              <span>Verified Professionals</span>
            </div>
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5" />
              <span>4.8/5 Average Rating</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              <span>Quick Response Times</span>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Popular Categories</h2>
            <p className="text-xl text-gray-600">Browse services and find the perfect pro</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {categories.map((cat: any) => (
              <button
                key={cat.id || cat.name}
                onClick={() => setSelectedCategoryId(cat.id)}
                className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 text-center group transform hover:-translate-y-1 w-full"
              >
                <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-600 transition-colors">
                  {cat.icon ? <cat.icon className="w-8 h-8 text-blue-600 group-hover:text-white transition-colors" /> : <Sparkles className="w-8 h-8 text-blue-600 group-hover:text-white transition-colors" />}
                </div>
                <p className="font-semibold text-lg text-gray-900">{cat.name}</p>
              </button>
            ))}
          </div>

          {selectedCategoryId && (
            <RequestModal
              categoryId={selectedCategoryId}
              onClose={() => setSelectedCategoryId(null)}
            />
          )}

          <div className="text-center mt-10">
            <Link
              href="/browse"
              className="text-blue-600 hover:text-blue-700 font-semibold text-lg inline-flex items-center gap-2"
            >
              View all services
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Pros Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold mb-12 text-center">Top Rated Pros</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredPros.length > 0 ? featuredPros.map(pro => (
              <Link href={`/pros/${pro.id}`} key={pro.id} className="group block bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-xl transition-all hover:border-blue-100 hover:-translate-y-1 duration-300">
                {/* Avatar */}
                <div className="flex flex-col items-center">
                  <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-gray-50 mb-4 bg-gray-200 shadow-inner relative">
                    {pro.profilePhoto ? (
                      <img src={pro.profilePhoto} alt={pro.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-gray-400 select-none">
                        {pro.name ? pro.name.charAt(0).toUpperCase() : '?'}
                      </div>
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-1 text-center line-clamp-1 group-hover:text-blue-600 transition-colors">
                    {pro.name}
                  </h3>
                  <div className="flex items-center gap-1 text-sm text-gray-600 mb-3">
                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                    <span className="font-bold text-gray-900">{typeof pro.rating === 'number' ? pro.rating.toFixed(1) : 'New'}</span>
                    <span>({pro.reviewCount})</span>
                  </div>

                  {/* Services */}
                  <div className="flex flex-wrap gap-2 justify-center mb-4 min-h-[32px]">
                    {pro.categories && pro.categories.slice(0, 2).map((cat: string) => (
                      <span key={cat} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium whitespace-nowrap">
                        {cat}
                      </span>
                    ))}
                    {pro.categories && pro.categories.length > 2 && (
                      <span className="px-2 py-1 bg-gray-50 text-gray-500 rounded-full text-xs font-medium">+{pro.categories.length - 2}</span>
                    )}
                  </div>

                  {/* Price & Location */}
                  <div className="w-full pt-4 border-t border-gray-100 flex items-center justify-between text-sm">
                    <div className="text-gray-500 truncate max-w-[50%]" title={pro.location}>
                      {pro.location || 'Local Pro'}
                    </div>
                    <div className="font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded">
                      {pro.startingPrice ? `$${pro.startingPrice}+` : 'Contact us'}
                    </div>
                  </div>
                </div>
              </Link>
            )) : (
              <div className="col-span-full text-center py-10 text-gray-500">
                Loading top professionals...
              </div>
            )}
          </div>

          <div className="text-center mt-10">
            <Link
              href="/pros/search" // Assuming search page exists or reuse categories
              className="text-blue-600 hover:text-blue-700 font-semibold text-lg inline-flex items-center gap-2"
            >
              Find more pros
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">How Vbay Works</h2>
            <p className="text-xl text-gray-600">Get your project done in 3 easy steps</p>
          </div>

          <div className="grid md:grid-cols-3 gap-12">
            <div className="text-center group">
              <div className="relative mb-8">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl flex items-center justify-center mx-auto text-3xl font-bold text-white shadow-lg transform group-hover:scale-110 transition-transform">
                  1
                </div>
              </div>
              <h3 className="text-2xl font-bold mb-3">Tell us what you need</h3>
              <p className="text-gray-600 text-lg">Post your job details in minutes. Describe your project and set your budget.</p>
            </div>

            <div className="text-center group">
              <div className="relative mb-8">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl flex items-center justify-center mx-auto text-3xl font-bold text-white shadow-lg transform group-hover:scale-110 transition-transform">
                  2
                </div>
              </div>
              <h3 className="text-2xl font-bold mb-3">Get matched with pros</h3>
              <p className="text-gray-600 text-lg">Receive quotes from qualified, background-checked professionals in your area.</p>
            </div>

            <div className="text-center group">
              <div className="relative mb-8">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl flex items-center justify-center mx-auto text-3xl font-bold text-white shadow-lg transform group-hover:scale-110 transition-transform">
                  3
                </div>
              </div>
              <h3 className="text-2xl font-bold mb-3">Hire the best</h3>
              <p className="text-gray-600 text-lg">Compare reviews, prices, and hire the right pro. Get it done!</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Ready to get started?</h2>
          <p className="text-xl text-blue-100 mb-10">Join thousands of happy customers who found the perfect pro on Vbay</p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Link
              href="/request"
              className="bg-white text-blue-600 px-10 py-4 rounded-xl font-semibold text-lg hover:bg-gray-100 transition-all transform hover:scale-105 inline-flex items-center justify-center gap-2"
            >
              Post a Job - It&apos;s Free
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/register?userType=provider"
              className="border-2 border-white px-10 py-4 rounded-xl font-semibold text-lg hover:bg-white/10 transition-colors"
            >
              Start Earning as a Pro
            </Link>
          </div>
        </div>
      </section>

      {/* Contact Us Section */}
      <ContactUs />

      {/* Stats Section */}
      <section className="py-16 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-blue-400">50K+</div>
              <div className="text-gray-400 mt-2">Active Professionals</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-blue-400">500K+</div>
              <div className="text-gray-400 mt-2">Projects Completed</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-blue-400">4.8</div>
              <div className="text-gray-400 mt-2">Average Rating</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-blue-400">100+</div>
              <div className="text-gray-400 mt-2">Service Categories</div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
