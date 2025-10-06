import { NextRequest, NextResponse } from 'next/server'
// FIX 1: Change the import statement for Nodemailer
import * as nodemailer from 'nodemailer'

interface QuoteSummary {
  meters: number
  platform: string
  hw: string
  sim: string
  install: string
  scada: string
  sld: string
  rt: string
  five: string
  reports: string
  priority: string
  discount: string
  gst: string
  total: string
  monthly: string
}

interface EmailRequest {
  customerEmail: string
  customerName: string
  company: string
  phone: string
  message: string
  quoteSummary: QuoteSummary
  calculatorType: string
}

export async function POST(request: NextRequest) {
  try {
    const body: EmailRequest = await request.json()
    const {
      customerEmail,
      customerName,
      company,
      phone,
      message,
      quoteSummary,
      calculatorType
    } = body

    // Validate required fields
    if (!customerEmail || !customerName || !quoteSummary) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // FIX 2: Correct the function name from createTransporter to createTransport
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER, // your email address
        pass: process.env.SMTP_PASS, // your email password or app password
      },
    })

    // Generate customer email HTML
    const customerEmailHTML = generateCustomerEmailHTML(
      customerName,
      company,
      quoteSummary,
      calculatorType
    )

    // Generate internal email HTML
    const internalEmailHTML = generateInternalEmailHTML(
      customerName,
      customerEmail,
      company,
      phone,
      message,
      quoteSummary,
      calculatorType
    )

    // Send email to customer
    const customerEmailResult = await transporter.sendMail({
      from: `"SenseLive EMS" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
      to: customerEmail,
      subject: `Your SenseLive EMS Quote - ${quoteSummary.total}`,
      html: customerEmailHTML,
    })

    // Send email to internal team
    const internalEmailResult = await transporter.sendMail({
      from: `"SenseLive EMS" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
      to: process.env.INTERNAL_EMAIL || process.env.SMTP_USER,
      subject: `New Quote Request - ${customerName} (${company || 'No Company'})`,
      html: internalEmailHTML,
    })

    return NextResponse.json({
      success: true,
      message: 'Emails sent successfully',
      customerEmailId: customerEmailResult.messageId,
      internalEmailId: internalEmailResult.messageId,
    })
  } catch (error) {
    console.error('Error sending email:', error)
    return NextResponse.json(
      // Provide a more specific error message in development
      { error: 'Failed to send email', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

function generateCustomerEmailHTML(
  customerName: string,
  company: string,
  quoteSummary: QuoteSummary,
  calculatorType: string
): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Your SenseLive EMS Quote</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f8fafc; }
        .container { max-width: 600px; margin: 0 auto; background-color: white; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); }
        .header { background: linear-gradient(135deg, #059669, #047857); color: white; padding: 30px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; font-weight: 700; }
        .content { padding: 30px; }
        .quote-summary { background-color: #f8fafc; border-radius: 8px; padding: 20px; margin: 20px 0; }
        .quote-item { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
        .quote-item:last-child { border-bottom: none; }
        .quote-item.total { font-weight: 700; font-size: 18px; color: #059669; background-color: #ecfdf5; margin: 10px -10px -10px -10px; padding: 15px 10px; border-radius: 6px; }
        .contact-info { background-color: #eff6ff; border-radius: 8px; padding: 20px; margin: 20px 0; }
        .footer { background-color: #f1f5f9; padding: 20px; text-align: center; color: #64748b; font-size: 14px; }
        .btn { display: inline-block; background: linear-gradient(135deg, #059669, #047857); color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 10px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🏭 SenseLive EMS</h1>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">Your Personalized Quote</p>
        </div>
        
        <div class="content">
          <h2>Dear ${customerName},</h2>
          
          <p>Thank you for your interest in SenseLive EMS! We're excited to provide you with a comprehensive quote for your energy management system needs.</p>
          
          <div class="quote-summary">
            <h3 style="margin-top: 0; color: #059669;">📋 Quote Summary (${calculatorType})</h3>
            <div class="quote-item">
              <span>Energy Meters:</span>
              <span>${quoteSummary.meters}</span>
            </div>
            <div class="quote-item">
              <span>Platform Subscription:</span>
              <span>${quoteSummary.platform}</span>
            </div>
            <div class="quote-item">
              <span>Hardware (Gateways):</span>
              <span>${quoteSummary.hw}</span>
            </div>
            <div class="quote-item">
              <span>SIM Cards:</span>
              <span>${quoteSummary.sim}</span>
            </div>
            <div class="quote-item">
              <span>Installation:</span>
              <span>${quoteSummary.install}</span>
            </div>
            <div class="quote-item">
              <span>SCADA System Design:</span>
              <span>${quoteSummary.scada}</span>
            </div>
            <div class="quote-item">
              <span>SLD Design:</span>
              <span>${quoteSummary.sld}</span>
            </div>
            <div class="quote-item">
              <span>Alert System Setup:</span>
              <span>${quoteSummary.rt}</span>
            </div>
            <div class="quote-item">
              <span>Premium Data Logging:</span>
              <span>${quoteSummary.five}</span>
            </div>
            <div class="quote-item">
              <span>Premium Reports:</span>
              <span>${quoteSummary.reports}</span>
            </div>
            <div class="quote-item">
              <span>Priority Support:</span>
              <span>${quoteSummary.priority}</span>
            </div>
            <div class="quote-item">
              <span>Discount Applied:</span>
              <span>${quoteSummary.discount}</span>
            </div>
            <div class="quote-item">
              <span>GST (18%):</span>
              <span>${quoteSummary.gst}</span>
            </div>
            <div class="quote-item total">
              <span>💰 TOTAL INVESTMENT:</span>
              <span>${quoteSummary.total}</span>
            </div>
          </div>
          
          <div class="contact-info">
            <h3 style="color: #2563eb; margin-top: 0;">📞 Next Steps</h3>
            <p>Our team will review your requirements and contact you within 24 hours to discuss:</p>
            <ul>
              <li>Detailed technical specifications</li>
              <li>Installation timeline</li>
              <li>Payment terms and options</li>
              <li>Any custom requirements</li>
            </ul>
          </div>
          
          <p>If you have any questions about this quote, please don't hesitate to contact us.</p>
          
          <p>Best regards,<br>
          <strong>SenseLive</strong></p>
        </div>
        
        <div class="footer">
          <p><strong>SenseLive</strong><br>
          Professional IIoT Solutions</p>
          <p>📧 contact@senselive.com | 📞 +91-9604070622 | 🌐 www.senselive.io</p>
        </div>
      </div>
    </body>
    </html>
  `
}

function generateInternalEmailHTML(
  customerName: string,
  customerEmail: string,
  company: string,
  phone: string,
  message: string,
  quoteSummary: QuoteSummary,
  calculatorType: string
): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Quote Request - ${customerName}</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f8fafc; }
        .container { max-width: 600px; margin: 0 auto; background-color: white; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); }
        .header { background: linear-gradient(135deg, #dc2626, #b91c1c); color: white; padding: 20px; text-align: center; }
        .header h1 { margin: 0; font-size: 20px; font-weight: 700; }
        .content { padding: 20px; }
        .customer-info { background-color: #fef3c7; border-radius: 8px; padding: 15px; margin: 15px 0; }
        .quote-summary { background-color: #f8fafc; border-radius: 8px; padding: 15px; margin: 15px 0; }
        .quote-item { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #e5e7eb; font-size: 14px; }
        .quote-item:last-child { border-bottom: none; }
        .quote-item.total { font-weight: 700; font-size: 16px; color: #dc2626; background-color: #fef2f2; margin: 8px -8px -8px -8px; padding: 10px 8px; border-radius: 6px; }
        .priority { background-color: #fef2f2; border-left: 4px solid #dc2626; padding: 10px; margin: 15px 0; }
        .footer { background-color: #f1f5f9; padding: 15px; text-align: center; color: #64748b; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🚨 New Quote Request</h1>
          <p style="margin: 5px 0 0 0; opacity: 0.9;">Action Required</p>
        </div>
        
        <div class="content">
          <div class="customer-info">
            <h3 style="margin-top: 0; color: #92400e;">👤 Customer Information</h3>
            <p><strong>Name:</strong> ${customerName}</p>
            <p><strong>Email:</strong> <a href="mailto:${customerEmail}">${customerEmail}</a></p>
            ${company ? `<p><strong>Company:</strong> ${company}</p>` : ''}
            ${phone ? `<p><strong>Phone:</strong> <a href="tel:${phone}">${phone}</a></p>` : ''}
          </div>
          
          ${message ? `
          <div class="priority">
            <h4 style="margin-top: 0; color: #dc2626;">💬 Customer Message:</h4>
            <p style="margin-bottom: 0;">${message}</p>
          </div>
          ` : ''}
          
          <div class="quote-summary">
            <h3 style="margin-top: 0; color: #059669;">📊 Quote Details (${calculatorType})</h3>
            <div class="quote-item">
              <span>Energy Meters:</span>
              <span>${quoteSummary.meters}</span>
            </div>
            <div class="quote-item">
              <span>Platform Subscription:</span>
              <span>${quoteSummary.platform}</span>
            </div>
            <div class="quote-item">
              <span>Hardware (Gateways):</span>
              <span>${quoteSummary.hw}</span>
            </div>
            <div class="quote-item">
              <span>SIM Cards:</span>
              <span>${quoteSummary.sim}</span>
            </div>
            <div class="quote-item">
              <span>Installation:</span>
              <span>${quoteSummary.install}</span>
            </div>
            <div class="quote-item">
              <span>SCADA System Design:</span>
              <span>${quoteSummary.scada}</span>
            </div>
            <div class="quote-item">
              <span>SLD Design:</span>
              <span>${quoteSummary.sld}</span>
            </div>
            <div class="quote-item">
              <span>Alert System Setup:</span>
              <span>${quoteSummary.rt}</span>
            </div>
            <div class="quote-item">
              <span>Premium Data Logging:</span>
              <span>${quoteSummary.five}</span>
            </div>
            <div class="quote-item">
              <span>Premium Reports:</span>
              <span>${quoteSummary.reports}</span>
            </div>
            <div class="quote-item">
              <span>Priority Support:</span>
              <span>${quoteSummary.priority}</span>
            </div>
            <div class="quote-item">
              <span>Discount Applied:</span>
              <span>${quoteSummary.discount}</span>
            </div>
            <div class="quote-item">
              <span>GST (18%):</span>
              <span>${quoteSummary.gst}</span>
            </div>
            <div class="quote-item total">
              <span>💰 TOTAL VALUE:</span>
              <span>${quoteSummary.total}</span>
            </div>
          </div>
          
          <div class="priority">
            <h4 style="margin-top: 0; color: #dc2626;">⚡ Action Required:</h4>
            <p style="margin-bottom: 0;">Contact customer within 24 hours to discuss requirements and move forward with the proposal.</p>
          </div>
        </div>
        
        <div class="footer">
          <p>Generated automatically by SenseLive EMS Quote System</p>
        </div>
      </div>
    </body>
    </html>
  `
}
