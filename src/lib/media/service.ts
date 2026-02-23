import { MediaProvider, MediaUploadResult } from './types'
import { CloudinaryProvider } from './providers/cloudinary'
import { VercelBlobProvider } from './providers/vercel-blob'
import { prisma } from '@/lib/db/prisma'

export async function getMediaProvider(): Promise<MediaProvider> {
    const setting = await prisma.appSetting.findUnique({
        where: { key: 'mediaStorageProvider' },
    })

    // Default to Cloudinary if not set
    const provider = setting?.value || 'cloudinary'

    if (provider === 'vercel-blob') {
        return new VercelBlobProvider()
    }

    return new CloudinaryProvider()
}

export async function uploadMedia(file: File | Blob, folder: string): Promise<MediaUploadResult> {
    const provider = await getMediaProvider()
    return provider.upload(file, folder)
}

export async function deleteMedia(publicId: string): Promise<void> {
    const provider = await getMediaProvider()
    return provider.delete(publicId)
}
