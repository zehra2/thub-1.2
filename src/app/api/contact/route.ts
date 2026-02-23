import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY!)

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, email, type, message } = body

    // Validation
    if (!name || !email || !type || !message) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 })
    }

    const typeLabel = type === 'customer' ? 'Looking for Service' : 'Service Provider'

    // Send email to admin
    await resend.emails.send({
      from: process.env.EMAIL_FROM || 'onboarding@resend.dev',
      to: process.env.ADMIN_EMAIL || 'admin@vbaymarketplace.com',
      reply_to: email,
      subject: `New Contact Form Submission - ${typeLabel}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">New Contact Form Message</h1>
          </div>
          
          <div style="background: white; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px;">
            <div style="margin-bottom: 20px;">
              <strong style="color: #374151; display: block; margin-bottom: 5px;">Name:</strong>
              <p style="color: #1f2937; margin: 0; font-size: 16px;">${name}</p>
            </div>

            <div style="margin-bottom: 20px;">
              <strong style="color: #374151; display: block; margin-bottom: 5px;">Email:</strong>
              <p style="color: #1f2937; margin: 0; font-size: 16px;">
                <a href="mailto:${email}" style="color: #3B82F6; text-decoration: none;">${email}</a>
              </p>
            </div>

            <div style="margin-bottom: 20px;">
              <strong style="color: #374151; display: block; margin-bottom: 5px;">Type:</strong>
              <span style="display: inline-block; background: #DBEAFE; color: #1E40AF; padding: 6px 12px; border-radius: 6px; font-weight: 600; font-size: 14px;">
                ${typeLabel}
              </span>
            </div>

            <div style="margin-bottom: 20px;">
              <strong style="color: #374151; display: block; margin-bottom: 8px;">Message:</strong>
              <div style="background: #F9FAFB; padding: 16px; border-radius: 8px; border-left: 4px solid #3B82F6;">
                <p style="color: #1f2937; margin: 0; line-height: 1.6; white-space: pre-wrap;">${message}</p>
              </div>
            </div>

            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
              <a href="mailto:${email}" style="display: inline-block; background: linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%); color: white; padding: 12px 32px; text-decoration: none; border-radius: 8px; font-weight: 600;">
                Reply to ${name}
              </a>
            </div>
          </div>

          <div style="text-align: center; margin-top: 20px; color: #6B7280; font-size: 12px;">
            <p>Sent from VBay Marketplace Contact Form</p>
          </div>
        </div>
      `,
    })

    // Send confirmation email to user
    await resend.emails.send({
      from: process.env.EMAIL_FROM || 'onboarding@resend.dev',
      to: email,
      subject: 'We received your message - VBay Marketplace',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">Thank You for Contacting Us!</h1>
          </div>
          
          <div style="background: white; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px;">
            <p style="color: #1f2937; font-size: 16px; line-height: 1.6;">Hi ${name},</p>
            
            <p style="color: #1f2937; font-size: 16px; line-height: 1.6;">
              We've received your message and our team will get back to you within 24 hours.
            </p>

            <div style="background: #F3F4F6; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <strong style="color: #374151; display: block; margin-bottom: 10px;">Your Message:</strong>
              <p style="color: #4B5563; margin: 0; line-height: 1.6; white-space: pre-wrap;">${message}</p>
            </div>

            <p style="color: #1f2937; font-size: 16px; line-height: 1.6;">
              In the meantime, feel free to explore our platform:
            </p>

            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}" style="display: inline-block; background: linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%); color: white; padding: 12px 32px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 0 10px 10px 0;">
                Browse Services
              </a>
              <a href="${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/register?type=provider" style="display: inline-block; background: white; color: #3B82F6; padding: 12px 32px; text-decoration: none; border-radius: 8px; font-weight: 600; border: 2px solid #3B82F6;">
                Become a Provider
              </a>
            </div>

            <p style="color: #6B7280; font-size: 14px; margin-top: 30px;">
              Best regards,<br>
              <strong style="color: #1f2937;">The VBay Marketplace Team</strong>
            </p>
          </div>

          <div style="text-align: center; margin-top: 20px; color: #6B7280; font-size: 12px;">
            <p>© 2024 VBay Marketplace. All rights reserved.</p>
          </div>
        </div>
      `,
    })

    return NextResponse.json({ success: true, message: 'Message sent successfully' })
  } catch (error: any) {
    console.error('Contact form error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to send message' },
      { status: 500 }
    )
  }
}
