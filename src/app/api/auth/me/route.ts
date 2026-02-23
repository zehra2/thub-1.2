import { NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth/session'

export async function GET() {
    try {
        const session = await getServerSession()

        if (!session?.user) {
            return NextResponse.json({ success: false, data: null })
        }

        return NextResponse.json({
            success: true,
            data: session.user
        })
    } catch {
        return NextResponse.json({ success: false, data: null })
    }
}
