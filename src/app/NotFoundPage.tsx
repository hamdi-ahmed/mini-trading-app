import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <section className="page-content">
      <p className="eyebrow">Page not found</p>
      <h1 className="page-title">We couldn&apos;t find that page</h1>
      <p className="page-description">The address may be incorrect or the page may have moved.</p>
      <Link className="text-link mt-6 inline-block" to="/">Return to market</Link>
    </section>
  )
}
