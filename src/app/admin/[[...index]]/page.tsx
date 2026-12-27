'use client'

import dynamic from 'next/dynamic'

// Keep the editor and its plugins out of the shared Cloudflare Worker.
const Studio = dynamic(() => import('./studio'), { ssr: false })

export default function AdminPage() {
  return <Studio />
}
