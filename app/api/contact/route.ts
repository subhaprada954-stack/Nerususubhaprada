import { NextResponse } from 'next/server';

interface ContactPayload {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ContactPayload;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { error: 'Please enter your name (2 to 100 characters).' },
        { status: 400 }
      );
    }

    if (email.length > 200 || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }

    if (subject.length < 3 || subject.length > 200) {
      return NextResponse.json(
        { error: 'Please enter a subject (3 to 200 characters).' },
        { status: 400 }
      );
    }

    if (message.length < 10 || message.length > 5000) {
      return NextResponse.json(
        { error: 'Please write a message between 10 and 5000 characters.' },
        { status: 400 }
      );
    }

    const resendApiKey = process.env.RESEND_API_KEY;
    const recipientEmail =
      process.env.CONTACT_RECIPIENT_EMAIL || 'subhaprada04@gmail.com';
    const fromEmail =
      process.env.CONTACT_FROM_EMAIL ||
      'Portfolio Contact <onboarding@resend.dev>';

    if (resendApiKey) {
      const resendResponse = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [recipientEmail],
          reply_to: email,
          subject: `[Portfolio] ${subject}`,
          text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`,
        }),
      });

      if (!resendResponse.ok) {
        const errorText = await resendResponse.text();
        console.error('Resend API error:', errorText);
        return NextResponse.json(
          {
            error:
              'Unable to deliver email right now. Please try emailing directly.',
          },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ok: true,
        delivered: true,
        message: 'Thank you! Your message has been sent successfully.',
      });
    }

    // Fallback when RESEND_API_KEY is not configured in environment variables
    return NextResponse.json({
      ok: true,
      delivered: false,
      message:
        'Message validated! Add RESEND_API_KEY in Vercel environment variables to enable automatic email delivery, or click the direct email button.',
    });
  } catch {
    return NextResponse.json(
      { error: 'Invalid request payload. Please try again.' },
      { status: 400 }
    );
  }
}
