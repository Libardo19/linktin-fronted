'use client'

import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { connectSocket } from '@/services/socket.service'
import { notificacionesService } from '@/services/notificaciones.service'
import { useAuth } from './AuthContext'

const NotificationContext = createContext(null)

export function NotificationProvider({ children }) {
  const [unreadCount, setUnreadCount] = useState(0)
  const { usuario } = useAuth()
  const usuarioId = usuario?.id
  const solicitud = useRef(0)
  const invalidarSolicitud = useCallback(() => { ++solicitud.current }, [])

  const fetchUnreadCount = useCallback(async () => {
    if (!usuarioId) return
    const actual = ++solicitud.current
    try {
      const { noLeidas } = await notificacionesService.getResumen({ limit: 1 })
      if (solicitud.current === actual) setUnreadCount(noLeidas)
    } catch {
    }
  }, [usuarioId])

  useEffect(() => {
    if (!usuarioId) return
    let activo = true
    queueMicrotask(() => {
      if (activo) fetchUnreadCount()
    })

    const socket = connectSocket()
    socket?.on('nueva_notificacion', fetchUnreadCount)
    socket?.on('connect', fetchUnreadCount)

    return () => {
      activo = false
      invalidarSolicitud()
      socket?.off('nueva_notificacion', fetchUnreadCount)
      socket?.off('connect', fetchUnreadCount)
    }
  }, [fetchUnreadCount, invalidarSolicitud, usuarioId])

  return (
    <NotificationContext.Provider value={{ unreadCount: usuarioId ? unreadCount : 0, fetchUnreadCount }}>
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const context = useContext(NotificationContext)
  if (!context) throw new Error('useNotifications debe usarse dentro de <NotificationProvider>')
  return context
}
