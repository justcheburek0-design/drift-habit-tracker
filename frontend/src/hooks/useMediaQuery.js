/* eslint-disable */
// Media query hook
import { useState, useEffect } from 'react'
import { BREAKPOINTS } from '../utils/constants'

export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia(query).matches
    }
    return false
  })

  useEffect(() => {
    const mql = window.matchMedia(query)
    const handler = (e) => setMatches(e.matches)
    mql.addEventListener('change', handler)
    return () => mql.removeEventListener('change', handler)
  }, [query])

  return matches
}

export function useIsMobile() {
  return useMediaQuery(`(max-width: ${BREAKPOINTS.MD}px)`)
}

export function useIsTablet() {
  return useMediaQuery(`(max-width: ${BREAKPOINTS.LG}px)`)
}

export function useIsDesktop() {
  return useMediaQuery(`(min-width: ${BREAKPOINTS.LG}px)`)
}
