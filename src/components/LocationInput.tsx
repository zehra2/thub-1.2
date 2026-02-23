'use client'

import { useState, useEffect } from 'react'
import { MapPin } from 'lucide-react'
import AutoDetectLocation, { LocationData } from './AutoDetectLocation'

// US States list
const US_STATES = [
    { code: 'AL', name: 'Alabama' },
    { code: 'AK', name: 'Alaska' },
    { code: 'AZ', name: 'Arizona' },
    { code: 'AR', name: 'Arkansas' },
    { code: 'CA', name: 'California' },
    { code: 'CO', name: 'Colorado' },
    { code: 'CT', name: 'Connecticut' },
    { code: 'DE', name: 'Delaware' },
    { code: 'FL', name: 'Florida' },
    { code: 'GA', name: 'Georgia' },
    { code: 'HI', name: 'Hawaii' },
    { code: 'ID', name: 'Idaho' },
    { code: 'IL', name: 'Illinois' },
    { code: 'IN', name: 'Indiana' },
    { code: 'IA', name: 'Iowa' },
    { code: 'KS', name: 'Kansas' },
    { code: 'KY', name: 'Kentucky' },
    { code: 'LA', name: 'Louisiana' },
    { code: 'ME', name: 'Maine' },
    { code: 'MD', name: 'Maryland' },
    { code: 'MA', name: 'Massachusetts' },
    { code: 'MI', name: 'Michigan' },
    { code: 'MN', name: 'Minnesota' },
    { code: 'MS', name: 'Mississippi' },
    { code: 'MO', name: 'Missouri' },
    { code: 'MT', name: 'Montana' },
    { code: 'NE', name: 'Nebraska' },
    { code: 'NV', name: 'Nevada' },
    { code: 'NH', name: 'New Hampshire' },
    { code: 'NJ', name: 'New Jersey' },
    { code: 'NM', name: 'New Mexico' },
    { code: 'NY', name: 'New York' },
    { code: 'NC', name: 'North Carolina' },
    { code: 'ND', name: 'North Dakota' },
    { code: 'OH', name: 'Ohio' },
    { code: 'OK', name: 'Oklahoma' },
    { code: 'OR', name: 'Oregon' },
    { code: 'PA', name: 'Pennsylvania' },
    { code: 'RI', name: 'Rhode Island' },
    { code: 'SC', name: 'South Carolina' },
    { code: 'SD', name: 'South Dakota' },
    { code: 'TN', name: 'Tennessee' },
    { code: 'TX', name: 'Texas' },
    { code: 'UT', name: 'Utah' },
    { code: 'VT', name: 'Vermont' },
    { code: 'VA', name: 'Virginia' },
    { code: 'WA', name: 'Washington' },
    { code: 'WV', name: 'West Virginia' },
    { code: 'WI', name: 'Wisconsin' },
    { code: 'WY', name: 'Wyoming' },
    { code: 'DC', name: 'Washington D.C.' },
]

export interface LocationInputData {
    city: string
    state: string
    zipCode: string
    country: string
    latitude?: number
    longitude?: number
}

interface LocationInputProps {
    value: LocationInputData
    onChange: (value: LocationInputData) => void
    required?: boolean
    disabled?: boolean
    showAutoDetect?: boolean
    googleMapsApiKey?: string
    className?: string
}

export function LocationInput({
    value,
    onChange,
    required = false,
    disabled = false,
    showAutoDetect = true,
    googleMapsApiKey,
    className = '',
}: LocationInputProps) {
    const [internalValue, setInternalValue] = useState<LocationInputData>(value)

    useEffect(() => {
        setInternalValue(value)
    }, [value])

    const handleChange = (field: keyof LocationInputData, val: string) => {
        const newValue = { ...internalValue, [field]: val }
        setInternalValue(newValue)
        onChange(newValue)
    }

    const handleLocationDetected = (location: LocationData) => {
        const newValue = {
            city: location.city,
            state: location.state,
            zipCode: location.zipCode,
            country: location.country,
            latitude: location.latitude,
            longitude: location.longitude,
        }
        setInternalValue(newValue)
        onChange(newValue)
    }

    return (
        <div className={`space-y-4 ${className}`}>
            {/* Auto-detect button */}
            {showAutoDetect && (
                <AutoDetectLocation
                    onLocationDetected={handleLocationDetected}
                    googleMapsApiKey={googleMapsApiKey}
                    buttonText="Detect my location"
                />
            )}

            {/* Location fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* City */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        City {required && <span className="text-red-500">*</span>}
                    </label>
                    <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                            type="text"
                            value={internalValue.city}
                            onChange={(e) => handleChange('city', e.target.value)}
                            placeholder="e.g., New York"
                            required={required}
                            disabled={disabled}
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
                        />
                    </div>
                </div>

                {/* State */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        State {required && <span className="text-red-500">*</span>}
                    </label>
                    <select
                        value={internalValue.state}
                        onChange={(e) => handleChange('state', e.target.value)}
                        required={required}
                        disabled={disabled}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
                    >
                        <option value="">Select state</option>
                        {US_STATES.map((s) => (
                            <option key={s.code} value={s.code}>
                                {s.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Zip Code */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Zip Code {required && <span className="text-red-500">*</span>}
                    </label>
                    <input
                        type="text"
                        value={internalValue.zipCode}
                        onChange={(e) => handleChange('zipCode', e.target.value)}
                        placeholder="e.g., 10001"
                        required={required}
                        disabled={disabled}
                        maxLength={10}
                        pattern="[0-9-]*"
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
                    />
                </div>

                {/* Country (read-only for now, default USA) */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Country
                    </label>
                    <input
                        type="text"
                        value={internalValue.country || 'USA'}
                        onChange={(e) => handleChange('country', e.target.value)}
                        disabled={true}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl bg-gray-50 text-gray-600"
                    />
                </div>
            </div>

            {/* Hidden lat/lng for form submission */}
            {internalValue.latitude && internalValue.longitude && (
                <p className="text-xs text-gray-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    Coordinates: {internalValue.latitude.toFixed(4)}, {internalValue.longitude.toFixed(4)}
                </p>
            )}
        </div>
    )
}

export default LocationInput
