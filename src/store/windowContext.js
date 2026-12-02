import { createContext, useContext } from 'react'

export const WindowContext = createContext(null)

export const useWindows = () => useContext(WindowContext)