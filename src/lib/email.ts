import { Resend } from 'resend';
import type { FullQuoteData } from './types';

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM_ADDRESS = 'DDS Acoustical Specialties <noreply@ddsacoustical.com>';

export async function sendRepNotification(quote: FullQuoteData): Promise<void> {
  const { contact: c, enclosure: e, breakdown: b } = quote;

  const panelLabel =
    e.panelType === 'barrierSeptumComposite'
      ? 'Barrier Septum Composite'
      : 'Barrier Backed Composite';

  const sideLengthDetails = Object.entries(e.sideLengths)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${k}: ${v} ft`)
    .join(', ');

  const lineItemRows = b.lineItems
    .map(
      (li) =>
        `<tr style="border-bottom:1px solid #eee;">
          <td style="padding:6px 8px;">${li.label}</td>
          <td style="padding:6px 8px;text-align:right;">${li.area != null ? li.area.toFixed(1) + ' sqft' : li.quantity}</td>
          <td style="padding:6px 8px;text-align:right;">$${li.unitPrice.toFixed(2)}</td>
          <td style="padding:6px 8px;text-align:right;">$${li.total.toFixed(2)}</td>
        </tr>`
    )
    .join('');

  const html = `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#1a2744;">
      <div style="background:#1a2744;color:white;padding:20px 24px;border-radius:8px 8px 0 0;">
        <h2 style="margin:0;">New Quote Request</h2>
        <p style="margin:4px 0 0;opacity:0.8;">Quote #${quote.quoteNumber} — ${new Date(quote.quoteDate).toLocaleDateString()}</p>
      </div>
      <div style="border:1px solid #e2e8f0;border-top:none;padding:24px;border-radius:0 0 8px 8px;">
        <h3 style="color:#1a2744;border-bottom:1px solid #e2e8f0;padding-bottom:8px;">Contact</h3>
        <p style="margin:4px 0;">${c.firstName} ${c.lastName} — ${c.companyName}</p>
        <p style="margin:4px 0;">${c.email} | ${c.phone}</p>
        ${c.address ? `<p style="margin:4px 0;">${c.address}</p>` : ''}
        ${c.vendorRep ? `<p style="margin:4px 0;">Rep: ${c.vendorRep}</p>` : ''}

        <h3 style="color:#1a2744;border-bottom:1px solid #e2e8f0;padding-bottom:8px;margin-top:20px;">Enclosure Configuration</h3>
        <p style="margin:4px 0;"><strong>Type:</strong> ${e.sideCount}-Sided | <strong>Panel:</strong> ${panelLabel}</p>
        <p style="margin:4px 0;"><strong>Height:</strong> ${e.height} ft | <strong>Mounting:</strong> ${e.mountingMethod} | <strong>Color:</strong> ${e.color}</p>
        <p style="margin:4px 0;"><strong>Dimensions:</strong> ${sideLengthDetails}</p>
        ${e.hasRoof ? '<p style="margin:4px 0;"><strong>Includes Roof</strong></p>' : ''}

        <h3 style="color:#1a2744;border-bottom:1px solid #e2e8f0;padding-bottom:8px;margin-top:20px;">Pricing</h3>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <thead>
            <tr style="background:#f8fafc;">
              <th style="padding:8px;text-align:left;">Item</th>
              <th style="padding:8px;text-align:right;">Qty / Area</th>
              <th style="padding:8px;text-align:right;">Unit Price</th>
              <th style="padding:8px;text-align:right;">Total</th>
            </tr>
          </thead>
          <tbody>${lineItemRows}</tbody>
          <tfoot>
            <tr style="background:#1a2744;color:white;">
              <td colspan="3" style="padding:10px 8px;font-weight:bold;">TOTAL</td>
              <td style="padding:10px 8px;text-align:right;font-weight:bold;">$${b.total.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  `;

  await resend.emails.send({
    from: FROM_ADDRESS,
    to: process.env.DDS_REP_EMAIL!,
    subject: `New Quote Request — ${c.companyName} — #${quote.quoteNumber}`,
    html,
  });
}

export async function sendCustomerQuote(quote: FullQuoteData, pdfBuffer: Buffer): Promise<void> {
  const { contact: c } = quote;

  const html = `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#1a2744;">
      <div style="background:#1a2744;color:white;padding:20px 24px;border-radius:8px 8px 0 0;">
        <h2 style="margin:0;">Your Enclosure Quote</h2>
        <p style="margin:4px 0 0;opacity:0.8;">Quote #${quote.quoteNumber}</p>
      </div>
      <div style="border:1px solid #e2e8f0;border-top:none;padding:24px;border-radius:0 0 8px 8px;">
        <p>Dear ${c.firstName},</p>
        <p>Thank you for your interest in DDS Acoustical Specialties noise barrier curtain panel enclosures.</p>
        <p>Please find your customized quote attached to this email. A DDS representative will follow up with you shortly.</p>
        <p>This quote is valid for 30 days from the date of issue.</p>
        <p style="margin-top:24px;">Best regards,<br/><strong>DDS Acoustical Specialties</strong></p>
      </div>
    </div>
  `;

  await resend.emails.send({
    from: FROM_ADDRESS,
    to: c.email,
    subject: `Your Quote from DDS Acoustical Specialties — #${quote.quoteNumber}`,
    html,
    attachments: [
      {
        filename: `DDS-Quote-${quote.quoteNumber}.pdf`,
        content: pdfBuffer,
      },
    ],
  });
}
