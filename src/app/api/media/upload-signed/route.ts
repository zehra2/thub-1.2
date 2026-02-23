import { NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth/session'
import { getCurrentStorageProvider } from '@/lib/storage'
import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
})

export async function POST(request: Request) {
    const session = await getServerSession()
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { fileType, fileName } = await request.json()
    const provider = await getCurrentStorageProvider()

    if (provider === 'cloudinary') {
        const timestamp = Math.round(new Date().getTime() / 1000)

        // Create signature
        const signature = cloudinary.utils.api_sign_request(
            { timestamp, folder: 'vbay-media' },
            process.env.CLOUDINARY_API_SECRET!
        )

        return NextResponse.json({
            provider: 'cloudinary',
            signature,
            timestamp,
            cloudName: process.env.CLOUDINARY_CLOUD_NAME,
            apiKey: process.env.CLOUDINARY_API_KEY,
            folder: 'vbay-media',
        })
    }

    // Vercel Blob (future implementation or if configured)
    // const token = await createPutToken(...)
    return NextResponse.json({ provider: 'vercel-blob', token: 'placeholder-token' })
}
