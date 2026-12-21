import { NextRequest, NextResponse } from 'next/server';
import { createContactEnquiry } from '@/lib/cms-db';
import { rateLimited, TOO_MANY } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  if (rateLimited(request, 'contact', 5, 10 * 60 * 1000)) return NextResponse.json({ error: TOO_MANY.message }, { status: 429 });
  try {
    const data = await request.json();
    // Plain text only, with sensible limits, so a script cannot fill the inbox with huge or broken entries.
    const name = typeof data?.name === 'string' ? data.name.trim().slice(0, 120) : '';
    const email = typeof data?.email === 'string' ? data.email.trim().slice(0, 200) : '';
    const message = typeof data?.message === 'string' ? data.message.trim().slice(0, 3000) : '';

    if (!name || !email || !message) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
    }

    const id = await createContactEnquiry({
      name,
      email,
      message,
      status: 'pending',
    });

    return NextResponse.json({ success: true, id });
  } catch (error) {
    console.error('Error creating contact enquiry:', error);
    return NextResponse.json({ error: 'Failed to create contact enquiry' }, { status: 500 });
  }
}
