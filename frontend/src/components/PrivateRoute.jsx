import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../hooks/useAuthStore'
import LoadingSpinner from '../components/LoadingSpinner'

export default function PrivateRoute({ children }) {
  const { isAuthenticated, loading } = useAuthStore()

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <LoadingSpinner size={48} />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return children
}
