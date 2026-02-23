import { put, del } from '@vercel/blob'
import { MediaProvider, MediaUploadResult } from '../types'

export class VercelBlobProvider implements MediaProvider {
    async upload(file: File | Blob, folder: string): Promise<MediaUploadResult> {
        const filename = (file as any).name || 'upload'
        const path = `vbay/${folder}/${filename}`

        // Vercel Blob works with File/Blob directly
        const blob = await put(path, file, { access: 'public' })

        const isVideo = file.type.startsWith('video/')

        // Vercel Blob doesn't automatically generate thumbnails like Cloudinary
        // We would need a separate process or serverless function
        // For now, return same URL for image, or generic placeholder for video if needed

        return {
            url: blob.url,
            type: isVideo ? 'video' : 'image',
            publicId: blob.url, // URL is the ID
            thumbnailUrl: isVideo ? undefined : blob.url,
            // No width/height/duration metadata without processing
        }
    }

    async delete(publicId: string): Promise<void> {
        await del(publicId)
    }
}
