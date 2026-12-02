import { createContext, useContext } from 'react'

export const OsContext = createContext(null)

export const useOs = () => useContext(OsContext)