import { NextRequest, NextResponse } from 'next/server'
import { getMediaProvider } from '@/lib/media/service'
import { prisma } from '@/lib/db/prisma'

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData()
        const file = formData.get('file') as File | null
        const folder = formData.get('folder') as string || 'uploads'

        if (!file) {
            return NextResponse.json({ success: false, error: 'No file uploaded' }, { status: 400 })
        }

        const provider = await getMediaProvider()
        const result = await provider.upload(file, folder)

        // Save metadata to Media model if needed? Or let client handle association?
        // Usually, we return the upload result and let the calling context associate it with an entity (User, Provider, ServiceRequest)
        // But we might want to track uploads centrally in `Media` table immediately to prevent orphan files.

        // For now, return the result directly.
        return NextResponse.json({ success: true, data: result })

    } catch (error) {
        console.error('Upload error:', error)
        return NextResponse.json({ success: false, error: 'Upload failed' }, { status: 500 })
    }
}
