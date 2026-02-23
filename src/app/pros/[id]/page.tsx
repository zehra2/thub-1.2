import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { prisma } from '@/lib/db/prisma'
import { Star, MapPin, CheckCircle, Shield, Briefcase, Clock, Calendar, MessageCircle, DollarSign } from 'lucide-react'
import SocialEmbed from '@/components/SocialEmbed'

async function getProvider(id: string) {
    // If id is not a CUID (provider.id), try to find by userId?
    // Usually standard route is /pros/[providerId]
    const provider = await prisma.provider.findUnique({
        where: { id },
        include: {
            user: true,
            categories: {
                include: { category: true }
            },
            providerServices: {
                include: { service: true },
                where: { isActive: true }
            },
            media: true,
        }
    })
    return provider
}

async function getProviderReviews(providerId: string) {
    return await prisma.review.findMany({
        where: { booking: { providerId } },
        include: { reviewer: true },
        orderBy: { createdAt: 'desc' },
        take: 5
    })
}

function formatPricing(ps: any) {
    const { pricingType, price, priceMin, priceMax, unit } = ps
    const unitLabel = unit ? `/${unit}` : ''

    switch (pricingType) {
        case 'HOURLY':
            if (priceMin && priceMax) return `$${priceMin} - $${priceMax}/hr`
            return `$${price}/hr`
        case 'FIXED':
            if (priceMin && priceMax) return `$${priceMin} - $${priceMax}`
            return `$${price}${unitLabel}`
        case 'STARTING':
            return `From $${price}${unitLabel}`
        case 'PROJECT':
            return 'Custom Quote'
        default:
            return `$${price}${unitLabel}`
    }
}

export default async function ProviderProfile(props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    const provider = await getProvider(params.id)
    const reviews = await getProviderReviews(params.id)

    if (!provider) {
        notFound()
    }

    const { user, categories, media, providerServices } = provider
    const isVerified = provider.verificationStatus === 'verified'

    // Group media by type
    const images = media.filter(m => m.type === 'image')
    const videos = media.filter(m => m.type === 'video')
    const embeds = media.filter(m => m.type === 'embed')

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Cover / Header */}
            <div className="bg-white border-b sticky top-0 z-30 shadow-sm">
                <div className="max-w-6xl mx-auto px-4 py-6 md:py-8">
                    <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-start">
                        {/* Profile Photo */}
                        <div className="relative w-28 h-28 md:w-40 md:h-40 flex-shrink-0 mx-auto md:mx-0">
                            <div className="rounded-full overflow-hidden border-4 border-white shadow-lg w-full h-full relative bg-gray-200">
                                {provider.profilePhoto ? (
                                    <Image
                                        src={provider.profilePhoto}
                                        alt={provider.businessName || user.name}
                                        fill
                                        className="object-cover"
                                        unoptimized
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-4xl font-bold bg-gradient-to-br from-gray-100 to-gray-200">
                                        {provider.businessName?.charAt(0) || user.name.charAt(0)}
                                    </div>
                                )}
                            </div>
                            {isVerified && (
                                <div className="absolute bottom-1 right-1 bg-blue-500 text-white p-1.5 rounded-full border-2 border-white shadow-sm" title="Verified Pro">
                                    <Shield className="w-4 h-4 fill-current" />
                                </div>
                            )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 text-center md:text-left">
                            <div className="mb-2">
                                <h1 className="text-3xl font-bold text-gray-900 inline-flex items-center gap-2 justify-center md:justify-start">
                                    {provider.businessName || user.name}
                                    {provider.tier === 'TIER_1_PREMIUM' && (
                                        <span className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-white text-xs px-2 py-0.5 rounded-full font-bold shadow-sm">PREMIUM</span>
                                    )}
                                </h1>
                            </div>

                            {provider.headline && (
                                <p className="text-lg text-gray-600 mb-4 font-medium">{provider.headline}</p>
                            )}

                            <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm text-gray-600 mb-6">
                                <div className="flex items-center gap-1.5 bg-yellow-50 px-3 py-1 rounded-full text-yellow-800 border border-yellow-100">
                                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                                    <span className="font-bold">{provider.avgRating?.toFixed(1) || 'new'}</span>
                                    <span>({provider.totalReviews || 0} reviews)</span>
                                </div>
                                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 border border-gray-200">
                                    <MapPin className="w-4 h-4 text-gray-500" />
                                    <span>
                                        {user.city ? `${user.city}, ${user.state}` : `Area: ${provider.serviceRadiusMiles} miles`}
                                    </span>
                                </div>
                                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                                    <Briefcase className="w-4 h-4" />
                                    <span>{provider.totalJobsCompleted || 0} hires</span>
                                </div>
                            </div>

                            <div className="flex justify-center md:justify-start gap-3">
                                <Link
                                    href={`/book/${provider.id}`}
                                    className="inline-flex items-center gap-2 px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all shadow-lg shadow-blue-200 hover:shadow-blue-300 transform hover:-translate-y-0.5"
                                >
                                    Check Availability
                                </Link>
                                <button className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold rounded-xl transition-colors">
                                    <MessageCircle className="w-5 h-5" />
                                    Message
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 py-8 grid md:grid-cols-3 gap-8">
                {/* Main Content */}
                <div className="md:col-span-2 space-y-8">
                    {/* About */}
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                            <span className="w-1 h-6 bg-blue-600 rounded-full"></span>
                            About {user.name.split(' ')[0]}
                        </h2>
                        <div className="prose prose-blue max-w-none text-gray-600 whitespace-pre-line leading-relaxed">
                            {provider.bio || 'No bio provided yet.'}
                        </div>
                    </div>

                    {/* Services & Pricing */}
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                            <span className="w-1 h-6 bg-green-500 rounded-full"></span>
                            Services & Pricing
                        </h2>
                        <div className="grid sm:grid-cols-2 gap-4">
                            {providerServices.map((ps: any) => (
                                <div key={ps.id} className="border border-gray-200 rounded-xl p-5 hover:border-blue-300 hover:bg-blue-50/30 transition-all group">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="font-bold text-gray-900 group-hover:text-blue-700 transition-colors">{ps.service.name}</h3>
                                        <div className="bg-green-100 text-green-800 text-xs font-bold px-2 py-1 rounded uppercase tracking-wider">
                                            {ps.pricingType}
                                        </div>
                                    </div>
                                    {ps.description && (
                                        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{ps.description}</p>
                                    )}
                                    <div className="flex items-center gap-1 text-lg font-bold text-gray-900">
                                        <div className="w-8 h-8 rounded-full bg-green-50 text-green-600 flex items-center justify-center">
                                            <DollarSign className="w-4 h-4" />
                                        </div>
                                        {formatPricing(ps)}
                                    </div>
                                </div>
                            ))}
                            {providerServices.length === 0 && (
                                <div className="col-span-full text-center py-8 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                                    <Briefcase className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                                    No services with pricing listed.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Portfolio / Media */}
                    {(images.length > 0 || videos.length > 0 || embeds.length > 0) && (
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                                <span className="w-1 h-6 bg-purple-500 rounded-full"></span>
                                Portfolio
                            </h2>

                            {/* Images Grid */}
                            {images.length > 0 && (
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
                                    {images.map((img) => (
                                        <div key={img.id} className="aspect-square relative rounded-xl overflow-hidden bg-gray-100 group cursor-pointer shadow-sm hover:shadow-md transition-all">
                                            <Image
                                                src={img.url}
                                                alt="Portfolio"
                                                fill
                                                className="object-cover group-hover:scale-105 transition-transform duration-500"
                                                unoptimized
                                            />
                                            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Videos / Embeds */}
                            <div className="space-y-6">
                                {[...videos, ...embeds].map((mediaItem) => (
                                    <div key={mediaItem.id} className="rounded-xl overflow-hidden shadow-sm border border-gray-100">
                                        {mediaItem.embedData ? (
                                            <SocialEmbed url={mediaItem.url || ''} />
                                        ) : mediaItem.type === 'video' ? (
                                            <video
                                                src={mediaItem.url}
                                                controls
                                                className="w-full bg-black aspect-video"
                                                poster={mediaItem.thumbnailUrl || undefined}
                                            />
                                        ) : (
                                            // Fallback for simple link embeds?
                                            <SocialEmbed url={mediaItem.url || ''} />
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Reviews */}
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                            <span className="w-1 h-6 bg-yellow-500 rounded-full"></span>
                            Reviews
                        </h2>
                        {reviews.length > 0 ? (
                            <div className="space-y-8">
                                {reviews.map((review: any) => (
                                    <div key={review.id} className="border-b last:border-0 pb-8 last:pb-0">
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center text-blue-700 font-bold">
                                                    {review.reviewer.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-gray-900">{review.reviewer.name}</div>
                                                    <div className="text-gray-400 text-xs">
                                                        {new Date(review.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded-lg">
                                                {[...Array(5)].map((_, i) => (
                                                    <Star
                                                        key={i}
                                                        className={`w-3.5 h-3.5 ${i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                        <h4 className="font-medium text-gray-900 mb-2">{review.title}</h4>
                                        <p className="text-gray-600 italic">"{review.comment}"</p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                                <Star className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                                <p className="text-gray-500 font-medium">No reviews yet</p>
                                <p className="text-sm text-gray-400">Be the first to review this pro!</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    {/* Service Areas Map */}
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <MapPin className="w-5 h-5 text-red-500" />
                            Service Area
                        </h3>
                        {/* Map Placeholder */}
                        <div className="aspect-[4/3] bg-blue-50 rounded-xl border border-blue-100 flex flex-col items-center justify-center text-blue-400 mb-4 overflow-hidden relative group">
                            <div className="absolute inset-0 bg-[url('https://maps.googleapis.com/maps/api/staticmap?center=40.714728,-73.998672&zoom=12&size=400x400&key=YOUR_API_KEY')] bg-cover opacity-50 grayscale group-hover:grayscale-0 transition-all"></div>
                            {/* Since no API key, show generic placeholder */}
                            <MapPin className="w-12 h-12 mb-2 relative z-10" />
                            <span className="text-sm font-medium relative z-10">Map View</span>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-start gap-3">
                                <div className="mt-1 min-w-[20px]">
                                    <MapPin className="w-4 h-4 text-gray-400" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-900">Base Location</p>
                                    <p className="text-sm text-gray-600">{user.city ? `${user.city}, ${user.state}` : 'Location hidden'}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="mt-1 min-w-[20px]">
                                    <CheckCircle className="w-4 h-4 text-green-500" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-900">Service Radius</p>
                                    <p className="text-sm text-gray-600">Travels up to {provider.serviceRadiusMiles} miles</p>
                                </div>
                            </div>
                            {provider.serviceZipCodes.length > 0 && (
                                <div className="pt-3 border-t border-gray-100">
                                    <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Zip Codes Covered</p>
                                    <div className="flex flex-wrap gap-1">
                                        {provider.serviceZipCodes.slice(0, 10).map((zip: string) => (
                                            <span key={zip} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded">
                                                {zip}
                                            </span>
                                        ))}
                                        {provider.serviceZipCodes.length > 10 && (
                                            <span className="px-2 py-0.5 bg-gray-50 text-gray-400 text-xs rounded">+{provider.serviceZipCodes.length - 10} more</span>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Business Hours */}
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <Clock className="w-5 h-5 text-blue-500" />
                            Business Hours
                        </h3>
                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between items-center pb-2 border-b border-gray-50">
                                <span className="text-gray-600">Mon - Fri</span>
                                <span className="font-medium text-green-700">9:00 AM - 6:00 PM</span>
                            </div>
                            <div className="flex justify-between items-center pb-2 border-b border-gray-50">
                                <span className="text-gray-600">Saturday</span>
                                <span className="font-medium text-orange-600">10:00 AM - 4:00 PM</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-600">Sunday</span>
                                <span className="font-medium text-red-500 bg-red-50 px-2 py-0.5 rounded">Closed</span>
                            </div>
                        </div>
                    </div>

                    {/* Trust Badges */}
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
                        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <Shield className="w-5 h-5 text-blue-600" />
                            Trust & Safety
                        </h3>
                        <ul className="space-y-3">
                            <li className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-4 h-4 text-green-500" />
                                <span>Identity Verified</span>
                            </li>
                            <li className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-4 h-4 text-green-500" />
                                <span>Background Checked</span>
                            </li>
                            <li className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-4 h-4 text-green-500" />
                                <span>License Verified</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    )
}
