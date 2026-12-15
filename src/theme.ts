import { useEffect, useState } from 'react'

export type Theme = 'dark' | 'light'
const KEY = 'op-presets.theme'

const initial = (): Theme =>
  (localStorage.getItem(KEY) as Theme | null) ?? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(initial)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem(KEY, theme)
  }, [theme])
  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))] as const
}
