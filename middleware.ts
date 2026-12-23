import { NextRequest, NextResponse } from 'next/server'
import { ACCESS_COOKIE, accessToken, constantTimeEqual, safeNextPath } from '@/lib/site-auth'

function isPublicPath(pathname: string): boolean {
  return (
    pathname === '/unlock' ||
    pathname === '/api/unlock' ||
    pathname.startsWith('/_next/static/') ||
    pathname.startsWith('/_next/image') ||
    pathname === '/favicon.ico' ||
    pathname === '/icon.png' ||
    pathname === '/robots.txt'
  )
}

export async function middleware(request: NextRequest) {
  const password = process.env.SITE_PASSWORD
  // Gate disabled when no password is configured.
  if (!password) return NextResponse.next()

  const { pathname, search } = request.nextUrl
  const cookie = request.cookies.get(ACCESS_COOKIE)?.value
  const expected = await accessToken(password)
  const authed = !!cookie && (await constantTimeEqual(cookie, expected))

  if (pathname === '/unlock') {
    if (authed) {
      const next = safeNextPath(request.nextUrl.searchParams.get('next'))
      return NextResponse.redirect(new URL(next, request.url), 307)
    }
    return NextResponse.next()
  }

  if (isPublicPath(pathname)) return NextResponse.next()
  if (authed) return NextResponse.next()

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const target = safeNextPath(`${pathname}${search}`)
  const url = new URL('/unlock', request.url)
  if (target !== '/') url.searchParams.set('next', target)
  return NextResponse.redirect(url, 307)
}

export const config = {
  // Run on everything except Next's static assets (kept explicit in isPublicPath too).
  matcher: ['/((?!_next/static/|_next/image).*)'],
}
