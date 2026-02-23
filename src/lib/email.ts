import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

interface EmailParams {
    to: string[]
    subject: string
    html: string
}

import { prisma } from './db/prisma'

export async function sendEmail({ to, subject, html }: EmailParams) {
    if (!process.env.RESEND_API_KEY) {
        console.log('RESEND_API_KEY not set, skipping email:', { to, subject })
        return null
    }

    try {
        const result = await resend.emails.send({
            from: process.env.FROM_EMAIL || 'VBay Marketplace <noreply@vbay.com>',
            to,
            subject,
            html,
        })
        console.log('Email sent:', result)
        return result
    } catch (error) {
        console.error('Failed to send email:', error)
        return null
    }
}

/**
 * Sends an email only if the user has opted-in via notificationPreferences
 */
export async function sendUserEmail(userId: string, preferenceKey: string, params: EmailParams) {
    try {
        const user = await (prisma.user.findUnique as any)({
            where: { id: userId },
            select: { notificationPreferences: true }
        })

        const prefs = (user?.notificationPreferences as any) || {}

        // Critical account support emails are always sent unless preference explicitly exists and is false
        // (Though usually we'd hardcode true for things like 'accountSupport')
        if (prefs[preferenceKey] === false) {
            console.log(`Email skipped: User ${userId} has disabled ${preferenceKey}`)
            return null
        }

        return sendEmail(params)
    } catch (error) {
        console.error('Error in sendUserEmail:', error)
        return sendEmail(params) // Fallback to sending if check fails
    }
}

// Email Templates
export const emailTemplates = {
    welcome: (name: string) => ({
        subject: 'Welcome to VBay Marketplace!',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="text-align: center; margin-bottom: 30px;">
                    <h1 style="color: #2563eb; margin: 0;">VBay</h1>
                    <p style="color: #6b7280; margin: 5px 0;">Marketplace</p>
                </div>
                <h2 style="color: #111827;">Welcome, ${name}!</h2>
                <p style="color: #4b5563; line-height: 1.6;">
                    Thank you for joining VBay Marketplace. We're excited to have you on board!
                </p>
                <p style="color: #4b5563; line-height: 1.6;">
                    You can now browse services, request quotes from professionals, and manage your bookings all in one place.
                </p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/categories" 
                       style="background: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold;">
                        Browse Services
                    </a>
                </div>
                <p style="color: #9ca3af; font-size: 14px; text-align: center;">
                    If you have any questions, feel free to contact our support team.
                </p>
            </div>
        `,
    }),

    providerWelcome: (name: string, businessName: string) => ({
        subject: 'Welcome to VBay Pro!',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="text-align: center; margin-bottom: 30px;">
                    <h1 style="color: #2563eb; margin: 0;">VBay</h1>
                    <p style="color: #6b7280; margin: 5px 0;">Marketplace</p>
                </div>
                <h2 style="color: #111827;">Welcome to VBay Pro, ${name}!</h2>
                <p style="color: #4b5563; line-height: 1.6;">
                    Congratulations on creating your provider account for <strong>${businessName}</strong>!
                </p>
                <p style="color: #4b5563; line-height: 1.6;">
                    Complete your profile to start receiving leads from customers in your area.
                </p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/provider/dashboard" 
                       style="background: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold;">
                        Go to Dashboard
                    </a>
                </div>
            </div>
        `,
    }),

    newLead: (providerName: string, requestTitle: string, zipCode: string, categoryName: string) => ({
        subject: `New Lead: ${requestTitle}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="text-align: center; margin-bottom: 30px;">
                    <h1 style="color: #2563eb; margin: 0;">VBay</h1>
                    <p style="color: #6b7280; margin: 5px 0;">Marketplace</p>
                </div>
                <h2 style="color: #111827;">New Lead for You!</h2>
                <p style="color: #4b5563; line-height: 1.6;">
                    Hi ${providerName}, you have a new lead matching your services!
                </p>
                <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                    <h3 style="color: #111827; margin-top: 0;">${requestTitle}</h3>
                    <p style="color: #6b7280; margin: 5px 0;">📍 Location: ${zipCode}</p>
                    <p style="color: #6b7280; margin: 5px 0;">📁 Category: ${categoryName}</p>
                </div>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/provider/leads" 
                       style="background: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold;">
                        View Lead
                    </a>
                </div>
                <p style="color: #9ca3af; font-size: 14px; text-align: center;">
                    Respond quickly to increase your chances of winning this job!
                </p>
            </div>
        `,
    }),

    quoteReceived: (userName: string, providerName: string, requestTitle: string, price: number) => ({
        subject: `New Quote for "${requestTitle}"`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="text-align: center; margin-bottom: 30px;">
                    <h1 style="color: #2563eb; margin: 0;">VBay</h1>
                    <p style="color: #6b7280; margin: 5px 0;">Marketplace</p>
                </div>
                <h2 style="color: #111827;">You Received a Quote!</h2>
                <p style="color: #4b5563; line-height: 1.6;">
                    Hi ${userName}, you received a new quote for your request.
                </p>
                <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                    <h3 style="color: #111827; margin-top: 0;">${requestTitle}</h3>
                    <p style="color: #6b7280; margin: 5px 0;">👷 From: ${providerName}</p>
                    <p style="color: #16a34a; font-size: 24px; font-weight: bold; margin: 10px 0;">$${price.toFixed(2)}</p>
                </div>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard" 
                       style="background: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold;">
                        View Quote
                    </a>
                </div>
            </div>
        `,
    }),

    bookingConfirmed: (name: string, isProvider: boolean, serviceName: string, date: string, price: number, otherPartyName: string) => ({
        subject: `Booking Confirmed: ${serviceName}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="text-align: center; margin-bottom: 30px;">
                    <h1 style="color: #2563eb; margin: 0;">VBay</h1>
                    <p style="color: #6b7280; margin: 5px 0;">Marketplace</p>
                </div>
                <div style="text-align: center; margin-bottom: 20px;">
                    <span style="background: #dcfce7; color: #16a34a; padding: 8px 16px; border-radius: 20px; font-weight: bold;">
                        ✓ Booking Confirmed
                    </span>
                </div>
                <h2 style="color: #111827; text-align: center;">${serviceName}</h2>
                <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                    <p style="color: #6b7280; margin: 5px 0;">📅 Date: ${date}</p>
                    <p style="color: #6b7280; margin: 5px 0;">💰 Price: $${price.toFixed(2)}</p>
                    <p style="color: #6b7280; margin: 5px 0;">${isProvider ? '👤 Customer' : '👷 Provider'}: ${otherPartyName}</p>
                </div>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/${isProvider ? 'provider/bookings' : 'bookings'}" 
                       style="background: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold;">
                        View Booking
                    </a>
                </div>
            </div>
        `,
    }),

    reviewReminder: (userName: string, providerName: string, serviceName: string, bookingId: string) => ({
        subject: `How was your experience with ${providerName}?`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="text-align: center; margin-bottom: 30px;">
                    <h1 style="color: #2563eb; margin: 0;">VBay</h1>
                    <p style="color: #6b7280; margin: 5px 0;">Marketplace</p>
                </div>
                <h2 style="color: #111827;">How was your experience?</h2>
                <p style="color: #4b5563; line-height: 1.6;">
                    Hi ${userName}, your booking for <strong>${serviceName}</strong> with ${providerName} has been completed.
                </p>
                <p style="color: #4b5563; line-height: 1.6;">
                    We'd love to hear about your experience! Your review helps other customers and the provider.
                </p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/bookings/${bookingId}/review" 
                       style="background: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold;">
                        Leave a Review
                    </a>
                </div>
                <div style="text-align: center;">
                    <span style="color: #fbbf24; font-size: 32px;">⭐⭐⭐⭐⭐</span>
                </div>
            </div>
        `,
    }),
}
