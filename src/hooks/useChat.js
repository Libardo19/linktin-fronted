'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { chatService } from '@/services/chat.service'
import {
  connectSocket, joinConversacion, sendMessage, marcarLeidos,
  emitTyping, emitStopTyping,
} from '@/services/socket.service'

/**
 * Estado de una conversación en tiempo real.
 * - Se une a la sala cuando el socket está conectado y vuelve a unirse tras una reconexión
 *   (antes, si la conversación se abría antes de conectar, nunca se registraban los eventos).
 * - Historial paginado: los mensajes anteriores se piden por REST con `cargarMas`.
 * - Marca como leídos los mensajes recibidos y refleja cuándo el otro leyó los propios.
 */
export function useChat(conversacionId, usuarioId) {
  const [conectado, setConectado] = useState(false)
  const [mensajes, setMensajes] = useState([])
  const [hayMas, setHayMas] = useState(false)
  const [cargandoMas, setCargandoMas] = useState(false)
  const [otroEscribiendo, setOtroEscribiendo] = useState(false)
  const [error, setError] = useState(null)
  const socketRef = useRef(null)
  const typingTimeout = useRef(null)
  const otroTypingTimeout = useRef(null)

  // Estado de la conexión del socket compartido
  useEffect(() => {
    const socket = connectSocket()
    socketRef.current = socket
    if (!socket) return
    const onConnect = () => setConectado(true)
    const onDisconnect = () => setConectado(false)
    setConectado(socket.connected)
    socket.on('connect', onConnect)
    socket.on('disconnect', onDisconnect)
    return () => {
      socket.off('connect', onConnect)
      socket.off('disconnect', onDisconnect)
    }
  }, [])

  // Eventos de la conversación activa (se registran aunque el socket aún no haya conectado)
  useEffect(() => {
    const socket = socketRef.current
    if (!socket || !conversacionId) return

    setMensajes([])
    setHayMas(false)
    setOtroEscribiendo(false)
    setError(null)

    const onHistorial = (lista, meta) => {
      if (meta?.conversacionId && meta.conversacionId !== conversacionId) return
      setMensajes(lista || [])
      setHayMas(!!meta?.hayMas)
    }
    const onNuevo = (msg) => {
      if (msg.conversacionId !== conversacionId) return
      setMensajes((prev) => (prev.some((m) => m.id_mensajes === msg.id_mensajes) ? prev : [...prev, msg]))
      if (msg.id_usuario !== usuarioId) {
        setOtroEscribiendo(false)
        marcarLeidos(conversacionId)
      }
    }
    const onLeidos = ({ conversacionId: id, por }) => {
      if (id !== conversacionId || por === usuarioId) return
      setMensajes((prev) => prev.map((m) => (m.id_usuario === usuarioId ? { ...m, leido: true } : m)))
    }
    const onEscribiendo = ({ userId }) => {
      if (userId === usuarioId) return
      setOtroEscribiendo(true)
      clearTimeout(otroTypingTimeout.current)
      otroTypingTimeout.current = setTimeout(() => setOtroEscribiendo(false), 3000)
    }
    const onDejo = ({ userId }) => { if (userId !== usuarioId) setOtroEscribiendo(false) }
    const onError = ({ message }) => setError(message)

    socket.on('historial_mensajes', onHistorial)
    socket.on('nuevo_mensaje', onNuevo)
    socket.on('mensajes_leidos', onLeidos)
    socket.on('usuario_escribiendo', onEscribiendo)
    socket.on('usuario_dejo_escribir', onDejo)
    socket.on('error_chat', onError)

    return () => {
      socket.off('historial_mensajes', onHistorial)
      socket.off('nuevo_mensaje', onNuevo)
      socket.off('mensajes_leidos', onLeidos)
      socket.off('usuario_escribiendo', onEscribiendo)
      socket.off('usuario_dejo_escribir', onDejo)
      socket.off('error_chat', onError)
      clearTimeout(otroTypingTimeout.current)
    }
  }, [conversacionId, usuarioId])

  // Unirse a la sala cada vez que hay conexión (primera vez y reconexiones)
  useEffect(() => {
    if (conectado && conversacionId) joinConversacion(conversacionId)
  }, [conectado, conversacionId])

  const cargarMas = useCallback(async () => {
    if (!conversacionId || !mensajes.length || cargandoMas) return
    setCargandoMas(true)
    try {
      const r = await chatService.getMensajes(conversacionId, { antesDe: mensajes[0].id_mensajes })
      setMensajes((prev) => [...r.mensajes, ...prev])
      setHayMas(r.hayMas)
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudieron cargar mensajes anteriores')
    } finally {
      setCargandoMas(false)
    }
  }, [conversacionId, mensajes, cargandoMas])

  const enviar = useCallback((texto) => {
    const contenido = texto.trim()
    if (!contenido || !conversacionId) return false
    setError(null)
    sendMessage(conversacionId, contenido, (ack) => {
      if (ack && !ack.ok) setError(ack.message || 'No se pudo enviar el mensaje')
    })
    emitStopTyping(conversacionId)
    return true
  }, [conversacionId])

  const avisarEscritura = useCallback(() => {
    if (!conversacionId) return
    emitTyping(conversacionId)
    clearTimeout(typingTimeout.current)
    typingTimeout.current = setTimeout(() => emitStopTyping(conversacionId), 2000)
  }, [conversacionId])

  return { conectado, mensajes, hayMas, cargandoMas, cargarMas, enviar, avisarEscritura, otroEscribiendo, error }
}
