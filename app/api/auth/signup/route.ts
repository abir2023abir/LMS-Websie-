import { cookies } from 'next/headers';
import { isDemoEmail } from '@/lib/demo-shared';
import { NextResponse } from 'next/server';
import { ROLES, createProfile, profileByEmail, publicProfile, requestGuardianLink, type Role } from '@/lib/accounts';
import { verifyAdminSession } from '@/lib/auth-server';
import { setUserSession } from '@/lib/user-session';
import { attachDeviceCookie, checkDevice } from '@/lib/device-guard';
import { clientIp } from '@/lib/login-limit';
import { rateLimited, TOO_MANY } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  if (rateLimited(request, 'signup', 8, 60 * 60 * 1000)) return NextResponse.json(TOO_MANY, { status: 429 });
  try {
    const body = await request.json();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const password = String(body.password || '');
    const phone = String(body.phone || '').trim();
    const role = body.role as Role;
    const studentEmail = String(body.linkedStudentEmail || '').trim();

    if (!name) return NextResponse.json({ success: false, message: 'Please enter your full name.' }, { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ success: false, code: 'auth/invalid-email', message: 'Please provide a valid email address.' }, { status: 400 });
    }
    if (isDemoEmail(email)) return NextResponse.json({ success: false, code: 'auth/invalid-email', message: 'This email address cannot be used.' }, { status: 400 });
    if (password.length < 6) {
      return NextResponse.json({ success: false, code: 'auth/weak-password', message: 'Password must be at least 6 characters.' }, { status: 400 });
    }
    if (!ROLES.includes(role)) return NextResponse.json({ success: false, message: 'Pick a role.' }, { status: 400 });
    if (role === 'Student' && (!phone || !/^\+?[\d\s().-]{7,20}$/.test(phone) || phone.replace(/\D/g, '').length < 7)) {
      return NextResponse.json({ success: false, message: 'Enter a valid phone number. It is required for student accounts.' }, { status: 400 });
    }
    const adminSession = verifyAdminSession((await cookies()).get('admin_session')?.value);
    if (role !== 'Student' && !adminSession) {
      return NextResponse.json(
        { success: false, message: 'Only student accounts can be created here. Staff accounts are set up by an administrator.' },
        { status: 403 },
      );
    }
    if (role === 'Guardian' && !studentEmail) {
      return NextResponse.json({ success: false, message: 'Enter the email of the student this guardian is linked to.' }, { status: 400 });
    }

    if (await profileByEmail(email)) {
      return NextResponse.json(
        { success: false, code: 'auth/email-already-in-use', message: 'An account with this email already exists.' },
        { status: 409 },
      );
    }

    const profile = await createProfile({ email, name, password, role, phone });
    if (role === 'Guardian') await requestGuardianLink(profile.id, studentEmail);

    const response = NextResponse.json({ success: true, profile: publicProfile(profile) });
    setUserSession(response, profile.id);
    // A new student account is tied to the device it was created on (single-device rule).
    // An account an admin creates for someone else is tied on that person's first sign-in instead.
    if (role === 'Student') {
      const device = await checkDevice(request, profile, clientIp(request));
      if (device.ok) attachDeviceCookie(response, device.deviceId);
    }
    return response;
  } catch (error: any) {
    const duplicate = error.message === 'duplicate';
    return NextResponse.json(
      {
        success: false,
        code: duplicate ? 'auth/email-already-in-use' : undefined,
        message: duplicate ? 'An account with this email already exists.' : error.message || 'Could not create the account.',
      },
      { status: duplicate ? 409 : 500 },
    );
  }
}
