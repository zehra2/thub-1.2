import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { z } from 'zod'

// Schema for updating settings
const updateSchema = z.object({
    key: z.string(),
    value: z.string(),
})

export async function GET(request: NextRequest) {
    try {
        // In a real app, check admin authentication here
        // const session = await getSession(request)
        // if (!session || session.user.role !== 'ADMIN') return ...

        const settings = await prisma.appSetting.findMany()
        return NextResponse.json({ success: true, data: settings })
    } catch (error) {
        console.error('Error fetching settings:', error)
        return NextResponse.json({ success: false, error: 'Failed to fetch settings' }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    try {
        // Check admin auth

        const body = await request.json()
        const validation = updateSchema.safeParse(body)

        if (!validation.success) {
            return NextResponse.json({ success: false, error: 'Invalid input' }, { status: 400 })
        }

        const { key, value } = validation.data

        const setting = await prisma.appSetting.upsert({
            where: { key },
            update: { value },
            create: { key, value, label: key }, // Use key as label if new
        })

        return NextResponse.json({ success: true, data: setting })
    } catch (error) {
        console.error('Error updating setting:', error)
        return NextResponse.json({ success: false, error: 'Failed to update setting' }, { status: 500 })
    }
}
