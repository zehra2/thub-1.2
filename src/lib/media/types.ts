export interface MediaUploadResult {
    url: string
    type: 'image' | 'video'
    width?: number
    height?: number
    format?: string
    publicId: string
    thumbnailUrl?: string
    duration?: number
}

export interface MediaProvider {
    upload(file: File | Blob, folder: string): Promise<MediaUploadResult>
    delete(publicId: string): Promise<void>
}
