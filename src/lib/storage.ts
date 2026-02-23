import { prisma } from './db/prisma'

export async function getCurrentStorageProvider() {
    const setting = await prisma.appSetting.findUnique({
        where: { key: 'mediaStorageProvider' },
    })
    return setting?.value || 'cloudinary'
}
