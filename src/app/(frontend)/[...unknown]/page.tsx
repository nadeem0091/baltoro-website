import { notFound } from 'next/navigation'

/**
 * Any address that matches nothing else. Calling notFound() here shows the
 * BALTORO 404 page inside the site layout, instead of the plain default one.
 */
export default function UnknownPage() {
  notFound()
}
