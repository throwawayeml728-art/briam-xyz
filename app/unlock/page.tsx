import type { Metadata } from 'next'
import UnlockForm from './UnlockForm'
import { safeNextPath } from '@/lib/site-auth'
import './unlock.css'

export const metadata: Metadata = {
  title: { absolute: 'fifthdegree' },
  robots: { index: false, follow: false },
}

export default function UnlockPage({ searchParams }: { searchParams?: { next?: string | string[] } }) {
  const raw = Array.isArray(searchParams?.next) ? searchParams?.next[0] : searchParams?.next
  const next = safeNextPath(raw)

  return (
    <main id="main" className="unlock">
      <div className="unlock-card">
        <span className="unlock-mark" aria-hidden="true">5</span>
        <h1 className="unlock-title">fifthdegree</h1>
        <p className="unlock-sub">This site is private. Enter the password to continue.</p>
        <UnlockForm next={next} />
      </div>
    </main>
  )
}
