import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../hooks/useAuthStore'

export default function PublicRoute({ children }) {
  const { isAuthenticated } = useAuthStore()

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}
