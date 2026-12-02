import { useState, useEffect } from 'react'
import { OsContext } from './osContext'

const STORAGE_KEY = 'portfolio-os'

export function OsProvider({ children }) {
  const [os, setOs] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) || 'mac'
    } catch {
      return 'mac'
    }
  })
  const [appsOpen, setAppsOpen] = useState(false)

  useEffect(() => {
    document.documentElement.dataset.os = os
    try {
      localStorage.setItem(STORAGE_KEY, os)
    } catch {
      /* ignore */
    }
  }, [os])

  const changeOs = (next) => {
    setAppsOpen(false)
    setOs(next)
  }

  const toggle = () => {
    setAppsOpen(false)
    setOs((prev) => (prev === 'mac' ? 'linux' : 'mac'))
  }

  return (
    <OsContext.Provider value={{ os, setOs: changeOs, toggle, appsOpen, setAppsOpen }}>
      {children}
    </OsContext.Provider>
  )
}