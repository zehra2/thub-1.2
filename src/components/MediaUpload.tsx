'use client'

import { useState, useRef } from 'react'
import { Upload, X, Image as ImageIcon, Film, Loader2 } from 'lucide-react'
import Image from 'next/image'

interface MediaUploadProps {
    onUploadComplete: (url: string, type: 'image' | 'video', metadata?: any) => void
    folder?: string
    accept?: string
    maxSizeMB?: number
    className?: string
}

export default function MediaUpload({
    onUploadComplete,
    folder = 'uploads',
    accept = 'image/*,video/*',
    maxSizeMB = 10,
    className = '',
}: MediaUploadProps) {
    const [uploading, setUploading] = useState(false)
    const [progress, setProgress] = useState(0)
    const [error, setError] = useState<string | null>(null)
    const [preview, setPreview] = useState<string | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        // Validate size
        if (file.size > maxSizeMB * 1024 * 1024) {
            setError(`File size must be less than ${maxSizeMB}MB`)
            return
        }

        setError(null)
        setUploading(true)
        setProgress(0)

        // Create local preview if image
        if (file.type.startsWith('image/')) {
            const objectUrl = URL.createObjectURL(file)
            setPreview(objectUrl)
        } else if (file.type.startsWith('video/')) {
            // For video, usually no preview until uploaded or generated
            setPreview(null)
        }

        try {
            const formData = new FormData()
            formData.append('file', file)
            formData.append('folder', folder)

            // Use XHR for progress
            const xhr = new XMLHttpRequest()
            xhr.open('POST', '/api/upload', true)

            xhr.upload.onprogress = (event) => {
                if (event.lengthComputable) {
                    const percentComplete = (event.loaded / event.total) * 100
                    setProgress(percentComplete)
                }
            }

            xhr.onload = () => {
                if (xhr.status === 200) {
                    const response = JSON.parse(xhr.responseText)
                    if (response.success) {
                        onUploadComplete(response.data.url, response.data.type, response.data)
                        setUploading(false)
                        setProgress(100)
                    } else {
                        setError(response.error || 'Upload failed')
                        setUploading(false)
                    }
                } else {
                    setError('Upload failed')
                    setUploading(false)
                }
            }

            xhr.onerror = () => {
                setError('Network error')
                setUploading(false)
            }

            xhr.send(formData)

        } catch (err) {
            console.error(err)
            setError('Upload failed')
            setUploading(false)
        }
    }

    const clearSelection = () => {
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
        setPreview(null)
        setError(null)
        setProgress(0)
    }

    return (
        <div className={`w-full ${className}`}>
            <div
                onClick={() => fileInputRef.current?.click()}
                className={`
                    border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-colors
                    ${error ? 'border-red-300 bg-red-50' : 'border-gray-300 hover:border-blue-500 hover:bg-blue-50/50'}
                    ${uploading ? 'pointer-events-none opacity-70' : ''}
                `}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept={accept}
                    onChange={handleFileSelect}
                    disabled={uploading}
                />

                {uploading ? (
                    <div className="flex flex-col items-center w-full">
                        <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-3" />
                        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden max-w-[200px]">
                            <div
                                className="h-full bg-blue-500 transition-all duration-300 ease-out"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                        <p className="text-xs text-gray-500 mt-2">{Math.round(progress)}% Uploading...</p>
                    </div>
                ) : preview ? (
                    <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-gray-100 group">
                        <Image
                            src={preview}
                            alt="Preview"
                            fill
                            className="object-cover"
                            unoptimized
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <p className="text-white text-sm font-medium">Click to change</p>
                        </div>
                        <button
                            onClick={(e) => { e.stopPropagation(); clearSelection(); }}
                            className="absolute top-2 right-2 p-1 bg-white/90 rounded-full shadow-sm hover:bg-white text-gray-600"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center mb-3 text-blue-500">
                            <Upload className="w-6 h-6" />
                        </div>
                        <p className="text-sm font-medium text-gray-700">Click to upload media</p>
                        <p className="text-xs text-gray-400 mt-1">
                            Images or Videos up to {maxSizeMB}MB
                        </p>
                    </>
                )}
            </div>

            {error && (
                <p className="text-xs text-red-500 mt-2 flex items-center gap-1">
                    <X className="w-3 h-3" /> {error}
                </p>
            )}
        </div>
    )
}
