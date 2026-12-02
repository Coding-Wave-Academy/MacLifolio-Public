import { useReducer, useCallback } from 'react'
import { WindowContext } from './windowContext'
import { INITIAL_Z_INDEX } from '#constants'

const initialState = {
  windows: {},
  order: [],
  topZ: INITIAL_Z_INDEX,
}

function reducer(state, action) {
  switch (action.type) {
    case 'OPEN': {
      const { id, data } = action
      const topZ = state.topZ + 1
      const existing = state.windows[id]
      const windows = {
        ...state.windows,
        [id]: {
          isOpen: true,
          minimized: false,
          zIndex: topZ,
          data: data !== undefined ? data : existing?.data ?? null,
        },
      }
      const order = [...state.order.filter((w) => w !== id), id]
      return { windows, order, topZ }
    }
    case 'CLOSE': {
      if (!state.windows[action.id]) return state
      const windows = {
        ...state.windows,
        [action.id]: { ...state.windows[action.id], isOpen: false, minimized: false },
      }
      const order = state.order.filter((w) => w !== action.id)
      return { ...state, windows, order }
    }
    case 'MINIMIZE': {
      const { id } = action
      if (!state.windows[id]?.isOpen) return state
      const windows = {
        ...state.windows,
        [id]: { ...state.windows[id], minimized: true },
      }
      return { ...state, windows }
    }
    case 'FOCUS': {
      const { id } = action
      if (!state.windows[id]?.isOpen) return state
      const topZ = state.topZ + 1
      const windows = {
        ...state.windows,
        [id]: { ...state.windows[id], minimized: false, zIndex: topZ },
      }
      const order = [...state.order.filter((w) => w !== id), id]
      return { windows, order, topZ }
    }
    case 'CLOSE_ALL': {
      return { ...initialState }
    }
    default:
      return state
  }
}

export function WindowProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  const openWindow = useCallback((id, data) => dispatch({ type: 'OPEN', id, data }), [])
  const closeWindow = useCallback((id) => dispatch({ type: 'CLOSE', id }), [])
  const minimizeWindow = useCallback((id) => dispatch({ type: 'MINIMIZE', id }), [])
  const focusWindow = useCallback((id) => dispatch({ type: 'FOCUS', id }), [])
  const closeAllWindows = useCallback(() => dispatch({ type: 'CLOSE_ALL' }), [])

  const isOpen = (id) => Boolean(state.windows[id]?.isOpen)
  const isMinimized = (id) => Boolean(state.windows[id]?.minimized)
  const getWindow = (id) => state.windows[id]
  const visibleOrder = state.order.filter((id) => !state.windows[id]?.minimized)
  const activeWindow = visibleOrder.length ? visibleOrder[visibleOrder.length - 1] : null

  const value = {
    windows: state.windows,
    order: state.order,
    activeWindow,
    openWindow,
    closeWindow,
    minimizeWindow,
    focusWindow,
    closeAllWindows,
    isOpen,
    isMinimized,
    getWindow,
  }

  return <WindowContext.Provider value={value}>{children}</WindowContext.Provider>
}