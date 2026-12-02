import { useState, useEffect, lazy, Suspense } from 'react'
import { OsProvider } from '#store/OsProvider'
import { WindowProvider } from '#store/WindowProvider'
import { ContentProvider } from '#store/ContentProvider'
import Desktop from '#components/Desktop'

// The CMS (auth + MFA + editing UI) is a separate route — load it on demand so
// it stays out of the initial portfolio bundle.
const AdminDashboard = lazy(() => import('#components/AdminDashboard'))

const isAdminRoute = () =>
  window.location.pathname === '/admin' || window.location.hash === '#/admin'

const App = () => {
  const [adminMode, setAdminMode] = useState(isAdminRoute)

  useEffect(() => {
    const sync = () => setAdminMode(isAdminRoute())
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    return () => {
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('popstate', sync)
    }
  }, [])

  const exitAdmin = () => {
    if (window.location.pathname === '/admin') {
      window.history.pushState({}, '', '/')
    } else {
      window.location.hash = ''
    }
    setAdminMode(false)
  }

  return (
    <ContentProvider>
      <OsProvider>
        <WindowProvider>
          {adminMode ? (
            <Suspense
              fallback={
                <div className="cms-auth">
                  <div className="cms-auth__card cms-mfa">
                    <p>Loading CMS…</p>
                  </div>
                </div>
              }
            >
              <AdminDashboard onExit={exitAdmin} />
            </Suspense>
          ) : (
            <Desktop />
          )}
        </WindowProvider>
      </OsProvider>
    </ContentProvider>
  )
}

export default App