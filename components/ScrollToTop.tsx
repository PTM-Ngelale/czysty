'use client'

import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'

/** Round button, bottom right. Shows once the first screen has been scrolled past. */
export default function ScrollToTop() {
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > window.innerHeight * 0.8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function toTop() {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' })
  }

  return (
    <button
      type="button"
      onClick={toTop}
      aria-label="Back to top"
      className={`fixed bottom-5 right-5 z-40 grid h-12 w-12 place-items-center rounded-full border-2 border-white bg-czysty-green text-white shadow-lg transition duration-200 hover:bg-czysty-green2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-czysty-green motion-reduce:transition-none ${
        shown ? 'visible opacity-100' : 'invisible translate-y-2 opacity-0'
      }`}
    >
      <ArrowUp size={20} aria-hidden="true" />
    </button>
  )
}
