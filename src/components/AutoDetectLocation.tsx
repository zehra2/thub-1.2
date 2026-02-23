'use client'

import { useState, useCallback } from 'react'
import { MapPin, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react'

export interface LocationData {
    city: string
    state: string
    zipCode: string
    country: string
    latitude: number
    longitude: number
    fullAddress?: string
}

interface AutoDetectLocationProps {
    onLocationDetected: (location: LocationData) => void
    googleMapsApiKey?: string
    className?: string
    buttonText?: string
}

// IP Geolocation fallback APIs
const IP_GEO_APIS = [
    {
        name: 'ipapi.co',
        url: 'https://ipapi.co/json/',
        parse: (data: any): LocationData | null => {
            if (data.error) return null
            return {
                city: data.city || '',
                state: data.region_code || data.region || '',
                zipCode: data.postal || '',
                country: data.country_name || 'USA',
                latitude: data.latitude,
                longitude: data.longitude,
            }
        }
    },
    {
        name: 'ip-api.com',
        url: 'http://ip-api.com/json/',
        parse: (data: any): LocationData | null => {
            if (data.status !== 'success') return null
            return {
                city: data.city || '',
                state: data.region || '',
                zipCode: data.zip || '',
                country: data.country || 'USA',
                latitude: data.lat,
                longitude: data.lon,
            }
        }
    }
]

export function AutoDetectLocation({
    onLocationDetected,
    googleMapsApiKey,
    className = '',
    buttonText = 'Use my current location',
}: AutoDetectLocationProps) {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)

    // Reverse geocode coordinates to address using Google Geocoding API
    const reverseGeocode = useCallback(async (lat: number, lng: number): Promise<Partial<LocationData>> => {
        if (!googleMapsApiKey) {
            console.log('No Google Maps API key, skipping reverse geocoding')
            return {}
        }

        try {
            const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${googleMapsApiKey}`
            const response = await fetch(url)
            const data = await response.json()

            if (data.status === 'OK' && data.results.length > 0) {
                const result = data.results[0]
                const components = result.address_components

                let city = ''
                let state = ''
                let zipCode = ''
                let country = ''

                for (const comp of components) {
                    if (comp.types.includes('locality')) {
                        city = comp.long_name
                    }
                    if (comp.types.includes('administrative_area_level_1')) {
                        state = comp.short_name
                    }
                    if (comp.types.includes('postal_code')) {
                        zipCode = comp.long_name
                    }
                    if (comp.types.includes('country')) {
                        country = comp.long_name
                    }
                }

                return {
                    city,
                    state,
                    zipCode,
                    country: country || 'USA',
                    fullAddress: result.formatted_address,
                }
            }
        } catch (err) {
            console.error('Reverse geocoding error:', err)
        }
        return {}
    }, [googleMapsApiKey])

    // Get location from IP geolocation APIs
    const getLocationFromIP = useCallback(async (): Promise<LocationData | null> => {
        for (const api of IP_GEO_APIS) {
            try {
                console.log(`Trying IP geolocation: ${api.name}`)
                const response = await fetch(api.url, {
                    signal: AbortSignal.timeout(5000)
                })
                const data = await response.json()
                const location = api.parse(data)
                if (location && location.latitude && location.longitude) {
                    console.log(`Got location from ${api.name}:`, location)
                    return location
                }
            } catch (err) {
                console.log(`${api.name} failed:`, err)
            }
        }
        return null
    }, [])

    // Get location using browser geolocation API
    const getBrowserLocation = useCallback((): Promise<GeolocationPosition> => {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation is not supported by your browser'))
                return
            }

            navigator.geolocation.getCurrentPosition(
                resolve,
                reject,
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 300000, // 5 minutes cache
                }
            )
        })
    }, [])

    const detectLocation = useCallback(async () => {
        setLoading(true)
        setError(null)
        setSuccess(false)

        let location: LocationData | null = null

        // Try browser geolocation first
        try {
            console.log('Attempting browser geolocation...')
            const position = await getBrowserLocation()
            const { latitude, longitude } = position.coords
            console.log(`Browser geolocation success: ${latitude}, ${longitude}`)

            // Reverse geocode to get address details
            const addressDetails = await reverseGeocode(latitude, longitude)

            location = {
                city: addressDetails.city || '',
                state: addressDetails.state || '',
                zipCode: addressDetails.zipCode || '',
                country: addressDetails.country || 'USA',
                latitude,
                longitude,
                fullAddress: addressDetails.fullAddress,
            }
        } catch (err: any) {
            console.log('Browser geolocation failed:', err.message)

            // Fallback to IP geolocation
            console.log('Falling back to IP geolocation...')
            location = await getLocationFromIP()
        }

        setLoading(false)

        if (location && location.latitude && location.longitude) {
            setSuccess(true)
            onLocationDetected(location)
            // Reset success after 3 seconds
            setTimeout(() => setSuccess(false), 3000)
        } else {
            setError('Could not detect your location. Please enter it manually.')
        }
    }, [getBrowserLocation, reverseGeocode, getLocationFromIP, onLocationDetected])

    return (
        <div className={`${className}`}>
            <button
                type="button"
                onClick={detectLocation}
                disabled={loading}
                className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${success
                        ? 'bg-green-100 text-green-700 border border-green-300'
                        : 'bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200'
                    } disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto`}
            >
                {loading ? (
                    <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Detecting...
                    </>
                ) : success ? (
                    <>
                        <CheckCircle2 className="w-4 h-4" />
                        Location detected!
                    </>
                ) : (
                    <>
                        <MapPin className="w-4 h-4" />
                        {buttonText}
                    </>
                )}
            </button>

            {error && (
                <div className="flex items-center gap-2 mt-2 text-sm text-red-600">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{error}</span>
                </div>
            )}
        </div>
    )
}

export default AutoDetectLocation
