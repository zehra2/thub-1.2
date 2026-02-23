'use client'

import { useState, useEffect } from 'react'
import { Play } from 'lucide-react'

interface SocialEmbedProps {
    url: string
    className?: string
}

export default function SocialEmbed({ url, className = '' }: SocialEmbedProps) {
    const [embedUrl, setEmbedUrl] = useState<string | null>(null)
    const [platform, setPlatform] = useState<string | null>(null)

    useEffect(() => {
        if (!url) return

        let finalUrl = null
        let detectedPlatform = null

        try {
            const urlObj = new URL(url)
            const hostname = urlObj.hostname

            if (hostname.includes('youtube.com') || hostname.includes('youtu.be')) {
                detectedPlatform = 'youtube'
                let videoId = urlObj.searchParams.get('v')
                if (!videoId && hostname.includes('youtu.be')) {
                    videoId = urlObj.pathname.slice(1)
                }
                if (videoId) {
                    finalUrl = `https://www.youtube.com/embed/${videoId}`
                }
            } else if (hostname.includes('instagram.com')) {
                detectedPlatform = 'instagram'
                // Basic check for post/reel
                if (url.includes('/p/') || url.includes('/reel/')) {
                    // Remove query params and add /embed
                    const cleanUrl = url.split('?')[0].replace(/\/$/, '')
                    finalUrl = `${cleanUrl}/embed`
                }
            } else if (hostname.includes('tiktok.com')) {
                detectedPlatform = 'tiktok'
                // TikTok requires oEmbed or their script. 
                // Using iframe directly is blocked usually?
                // For MVP, try embed endpoint or just link.
                // Standard TikTok embed requires script: <script async src="https://www.tiktok.com/embed.js"></script>
                //iframe src is https://www.tiktok.com/embed/v2/{video_id}?lang=en-US
                const videoIdMatch = url.match(/video\/(\d+)/)
                if (videoIdMatch) {
                    finalUrl = `https://www.tiktok.com/embed/v2/${videoIdMatch[1]}?lang=en-US`
                }
            }
        } catch (e) {
            console.error('Invalid URL', e)
        }

        setEmbedUrl(finalUrl)
        setPlatform(detectedPlatform)
    }, [url])

    if (!embedUrl) {
        return (
            <div className={`aspect-video bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 ${className}`}>
                <p className="text-sm">Invalid or unsupported URL</p>
            </div>
        )
    }

    if (platform === 'instagram') {
        return (
            <div className={`aspect-[4/5] w-full max-w-[400px] mx-auto overflow-hidden rounded-lg border border-gray-200 ${className}`}>
                <iframe
                    src={embedUrl}
                    className="w-full h-full"
                    frameBorder="0"
                    scrolling="no"
                    allowTransparency={true}
                />
            </div>
        )
    }

    return (
        <div className={`aspect-video w-full rounded-lg overflow-hidden bg-black ${className}`}>
            <iframe
                src={embedUrl}
                className="w-full h-full"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
            />
        </div>
    )
}
