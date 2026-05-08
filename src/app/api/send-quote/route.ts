import { NextRequest, NextResponse } from 'next/server';
import React from 'react';
import { renderToBuffer } from '@react-pdf/renderer';
import QuotePDF from '@/components/pdf/QuotePDF';
import { sendRepNotification, sendCustomerQuote } from '@/lib/email';
import type { FullQuoteData } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as FullQuoteData;

    if (!body.contact || !body.enclosure || !body.breakdown) {
      return NextResponse.json({ error: 'Invalid quote data' }, { status: 400 });
    }

    if (!process.env.RESEND_API_KEY) {
      return NextResponse.json({ error: 'Email service not configured' }, { status: 500 });
    }

    if (!process.env.DDS_REP_EMAIL) {
      return NextResponse.json({ error: 'DDS rep email not configured' }, { status: 500 });
    }

    // Generate PDF buffer server-side
    // Cast required because react-pdf's renderToBuffer type expects DocumentProps directly
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const pdfBuffer = await renderToBuffer(React.createElement(QuotePDF, { quote: body }) as any);

    // Send both emails in parallel
    await Promise.all([
      sendRepNotification(body),
      sendCustomerQuote(body, pdfBuffer),
    ]);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[send-quote] Error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to send quote' },
      { status: 500 }
    );
  }
}
