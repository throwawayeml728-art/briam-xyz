import { NextRequest, NextResponse } from 'next/server'
import { ACCESS_COOKIE, ACCESS_MAX_AGE, accessToken, constantTimeEqual } from '@/lib/site-auth'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  const expected = process.env.SITE_PASSWORD
  if (!expected) {
    return NextResponse.json({ ok: true })
  }

  let password = ''
  try {
    const body = await request.json()
    if (body && typeof body.password === 'string') password = body.password
  } catch {
    password = ''
  }

  const match = await constantTimeEqual(password, expected)
  if (!match) {
    return NextResponse.json({ error: 'Incorrect password.' }, { status: 401 })
  }

  const res = NextResponse.json({ ok: true })
  res.cookies.set(ACCESS_COOKIE, await accessToken(expected), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: ACCESS_MAX_AGE,
  })
  return res
}
