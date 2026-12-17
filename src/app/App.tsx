import { useLayoutEffect } from 'react'
import { useLocation, useRoutes } from 'react-router'
import { appRoutes } from './routes'

export default function App() {
  const { key, hash } = useLocation()
  const element = useRoutes(appRoutes)

  useLayoutEffect(() => {
    const previousScrollRestoration = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    if (!hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    return () => {
      window.history.scrollRestoration = previousScrollRestoration
    }
  }, [key, hash])

  return element
}
