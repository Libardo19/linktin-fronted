'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'

const PANEL = {
  candidato: '/dashboardcandidato',
  empresa: '/dashboardempresa',
  admin: '/dashboardadmin',
}

/**
 * Muestra el panel solo cuando la sesión está verificada contra el backend (/api/auth/me)
 * y el usuario tiene el rol esperado. Complementa a proxy.js, que filtra antes de renderizar.
 */
export default function RoleGuard({ rol, children }) {
  const { usuario, cargando } = useAuth()
  const router = useRouter()
  const permitido = usuario?.tipo === rol

  useEffect(() => {
    if (cargando || permitido) return
    router.replace(usuario ? PANEL[usuario.tipo] || '/' : '/auth/login')
  }, [cargando, permitido, usuario, router])

  if (!permitido) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    )
  }
  return children
}
