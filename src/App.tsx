import { useEffect, useState } from 'react'
import PublicSearch from '@pages/PublicSearch'
import ProtectedDashboard from '@pages/ProtectedDashboard'
import AuthCallback from '@pages/AuthCallback'

function App() {
  const [currentRoute, setCurrentRoute] = useState('/')

  useEffect(() => {
    // Simple routing based on pathname
    setCurrentRoute(window.location.pathname)
  }, [])

  // OAuth callback route
  if (currentRoute === '/auth/callback') {
    return <AuthCallback />
  }

  // Protected dashboard route
  if (currentRoute === '/dashboard') {
    return <ProtectedDashboard />
  }

  // Default: public search (home page)
  return <PublicSearch />
}

export default App
