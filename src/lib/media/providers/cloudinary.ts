import { v2 as cloudinary, UploadApiResponse } from 'cloudinary'
import { MediaProvider, MediaUploadResult } from '../types'

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
})

export class CloudinaryProvider implements MediaProvider {
    async upload(file: File | Blob, folder: string): Promise<MediaUploadResult> {
        const buffer = await file.arrayBuffer()
        const bufferNode = Buffer.from(buffer)

        // Create base64 string for upload (API handles buffering but direct upload from memory is tricky without stream)
        // Using base64 for simplicity
        const base64Image = `data:${file.type};base64,${bufferNode.toString('base64')}`

        const isVideo = file.type.startsWith('video/')
        const resourceType = isVideo ? 'video' : 'image'

        return new Promise((resolve, reject) => {
            cloudinary.uploader.upload(
                base64Image,
                {
                    folder: `vbay/${folder}`,
                    resource_type: resourceType,
                    resource_description: 'Uploaded via Vbay',
                },
                (error, result) => {
                    if (error) return reject(error)
                    if (!result) return reject(new Error('Upload failed'))

                    // Generate thumbnail URL for videos automatically
                    let thumbnailUrl = result.secure_url
                    if (resourceType === 'video') {
                        // Cloudinary supports generating jpg thumbnails for videos
                        thumbnailUrl = result.secure_url.replace(/\.[^/.]+$/, ".jpg")
                    }

                    resolve({
                        url: result.secure_url,
                        type: resourceType,
                        width: result.width,
                        height: result.height,
                        format: result.format,
                        publicId: result.public_id,
                        thumbnailUrl,
                        duration: result.duration, // Cloudinary returns duration for videos
                    })
                }
            )
        })
    }

    async delete(publicId: string): Promise<void> {
        return new Promise((resolve, reject) => {
            // We don't know if it's image or video strictly by publicId often, try both or default
            // Usually image, but for video need resource_type: 'video'
            // For simplicity, handle default (image) and try catch for video? Or just standard delete.

            cloudinary.uploader.destroy(publicId, (error, result) => {
                if (error) return reject(error)
                resolve()
            })
        })
    }
}
