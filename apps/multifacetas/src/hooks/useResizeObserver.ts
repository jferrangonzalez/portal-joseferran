import { useEffect, useRef, useState } from 'react'

export function useResizeObserver<T extends HTMLElement>(): [React.RefObject<T | null>, { width: number; height: number }] {
  const ref = useRef<T | null>(null)
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 })

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect
        setDimensions({ width, height })
      }
    })

    observer.observe(el)

    // Set initial size immediately
    const { width, height } = el.getBoundingClientRect()
    if (width > 0 && height > 0) {
      setDimensions({ width, height })
    }

    return () => {
      observer.disconnect()
    }
  }, [])

  return [ref, dimensions]
}
