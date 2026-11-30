'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { chatService } from '@/services/chat.service'
import { connectSocket } from '@/services/socket.service'
import { useChat } from '@/hooks/useChat'
import { GlobalNavigation } from '@/components/linktin/Navigation'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Search, Send, Building2, User, MessageCircle, Star, Check, CheckCheck, WifiOff } from 'lucide-react'
import { matchService } from '@/services/match.service'
import { resenaService } from '@/services/resena.service'
import ResenaModal from '@/components/resenas/ResenaModal'

function getOtherUser(conv, userId) {
  return conv.participantes?.find(p => p.id_usuarios !== userId)
}

function getOtherName(conv, userId) {
  const other = getOtherUser(conv, userId)
  if (!other) return 'Usuario'
  if (other.perfil_candidato) {
    return `${other.perfil_candidato.nombres} ${other.perfil_candidato.apellidos}`.trim() || other.email
  }
  if (other.perfil_empresa) return other.perfil_empresa.nombre
  return other.email || 'Usuario'
}

function getOtherIcon(conv, userId) {
  return getOtherUser(conv, userId)?.perfil_empresa ? Building2 : User
}

function formatTime(dateStr) {
  const d = new Date(dateStr)
  const days = Math.floor((new Date() - d) / 86400000)
  if (days === 0) return d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })
  if (days === 1) return 'Ayer'
  return d.toLocaleDateString('es-CO')
}

function formatMsgTime(dateStr) {
  const d = new Date(dateStr)
  const days = Math.floor((new Date() - d) / 86400000)
  const time = d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })
  if (days === 0) return `Hoy, ${time}`
  if (days === 1) return `Ayer, ${time}`
  return `${d.toLocaleDateString('es-CO')}, ${time}`
}

/**
 * Pantalla de mensajes compartida por candidatos y empresas.
 * tipo: 'candidato' | 'empresa' (cambia la navegación y cómo se busca el match para reseñar).
 */
export default function ChatPage({ tipo }) {
  const { usuario } = useAuth()
  const searchParams = useSearchParams()
  const [conversaciones, setConversaciones] = useState([])
  const [activeConv, setActiveConv] = useState(null)
  const [newMessage, setNewMessage] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [errorCarga, setErrorCarga] = useState(null)
  const [showResenaModal, setShowResenaModal] = useState(false)
  const [matchParaResena, setMatchParaResena] = useState(null)
  const [yaResenado, setYaResenado] = useState(null)
  const [enviandoResena, setEnviandoResena] = useState(false)
  const messagesEndRef = useRef(null)
  const contenedorRef = useRef(null)
  const ultimoIdRef = useRef(null)

  const { conectado, mensajes, hayMas, cargandoMas, cargarMas, enviar, avisarEscritura, otroEscribiendo, error } =
    useChat(activeConv?.id, usuario?.id)

  // Conversaciones (y apertura directa con ?userId=...)
  useEffect(() => {
    if (!usuario) return
    const load = async () => {
      try {
        const data = await chatService.getConversaciones()
        setConversaciones(data || [])
        const targetUserId = searchParams.get('userId')
        if (targetUserId) {
          const conv = await chatService.crearObtenerConversacion(targetUserId)
          setActiveConv(conv)
          setConversaciones(prev => (prev.some(c => c.id === conv.id) ? prev : [{ ...conv, noLeidos: 0 }, ...prev]))
        }
      } catch (err) {
        setErrorCarga(err.response?.data?.message || 'No se pudieron cargar las conversaciones')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [usuario, searchParams])

  // La lista se actualiza con los mensajes que llegan (también de conversaciones no abiertas)
  useEffect(() => {
    const socket = connectSocket()
    if (!socket) return
    const onActualizada = ({ conversacionId, mensaje }) => {
      setConversaciones(prev => {
        const existe = prev.some(c => c.id === conversacionId)
        if (!existe) {
          chatService.getConversaciones().then(d => setConversaciones(d || [])).catch(() => {})
          return prev
        }
        const lista = prev.map(c => c.id === conversacionId
          ? { ...c, mensajes: [mensaje], updatedAt: mensaje.fecha_envio, noLeidos: c.id === activeConv?.id ? 0 : (c.noLeidos || 0) + 1 }
          : c)
        return [...lista].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      })
    }
    const onNueva = () => chatService.getConversaciones().then(d => setConversaciones(d || [])).catch(() => {})
    socket.on('conversacion_actualizada', onActualizada)
    socket.on('nueva_conversacion', onNueva)
    return () => {
      socket.off('conversacion_actualizada', onActualizada)
      socket.off('nueva_conversacion', onNueva)
    }
  }, [activeConv?.id])

  // Último mensaje propio en la lista de la izquierda
  useEffect(() => {
    const ultimo = mensajes[mensajes.length - 1]
    if (!activeConv || !ultimo) return
    setConversaciones(prev => prev.map(c => c.id === activeConv.id ? { ...c, mensajes: [ultimo], noLeidos: 0 } : c))
  }, [mensajes, activeConv])

  // Desplazar al final solo cuando llega un mensaje nuevo (no al cargar anteriores)
  useEffect(() => {
    const ultimo = mensajes[mensajes.length - 1]?.id_mensajes
    if (ultimo && ultimo !== ultimoIdRef.current) {
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 50)
    }
    ultimoIdRef.current = ultimo
  }, [mensajes])

  // Match efectivo con el otro participante, para ofrecer la reseña
  useEffect(() => {
    if (!activeConv || !usuario) {
      setMatchParaResena(null)
      setYaResenado(null)
      return
    }
    const otro = getOtherUser(activeConv, usuario.id)
    if (!otro) return
    const cargarDatos = async () => {
      try {
        const [matches, resenas] = await Promise.all([
          tipo === 'empresa' ? matchService.getCandidatosEmpresa() : matchService.misMatches(),
          resenaService.getMisResenas(),
        ])
        const match = (matches || []).find(m =>
          (tipo === 'empresa' ? m.usuario?.id_usuarios : m.oferta?.perfil_empresa?.id_usuarios) === otro.id_usuarios
          && m.estadoUsuario === 'aceptado' && m.estadoEmpresa === 'aceptado'
        )
        setMatchParaResena(match || null)
        setYaResenado(match ? (resenas || []).find(r => r.match?.id_match === match.id_match) || null : null)
      } catch {
        setMatchParaResena(null)
        setYaResenado(null)
      }
    }
    cargarDatos()
  }, [activeConv, usuario, tipo])

  const handleEnviarResena = async ({ raiting, comentario }) => {
    if (!matchParaResena) return
    setEnviandoResena(true)
    try {
      setYaResenado(await resenaService.create(matchParaResena.id_match, raiting, comentario))
      setShowResenaModal(false)
    } catch (err) {
      alert(err.response?.data?.message || 'Error al enviar la reseña')
    } finally {
      setEnviandoResena(false)
    }
  }

  const handleSend = () => {
    if (enviar(newMessage)) setNewMessage('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleCargarMas = useCallback(async () => {
    const el = contenedorRef.current
    const alturaAntes = el?.scrollHeight || 0
    await cargarMas()
    // Mantener la posición de lectura tras anteponer mensajes
    requestAnimationFrame(() => { if (el) el.scrollTop += el.scrollHeight - alturaAntes })
  }, [cargarMas])

  const filtered = conversaciones.filter(c =>
    !searchQuery || getOtherName(c, usuario?.id).toLowerCase().includes(searchQuery.toLowerCase())
  )
  const otherName = activeConv ? getOtherName(activeConv, usuario?.id) : ''
  const OtherIcon = activeConv ? getOtherIcon(activeConv, usuario?.id) : (tipo === 'empresa' ? User : Building2)

  return (
    <div className="min-h-screen bg-slate-50">
      <GlobalNavigation activeTab="messages" type={tipo} />

      <main className="max-w-[1440px] mx-auto h-[calc(100vh-56px)] pt-14">
        <div className="flex h-full border-x border-slate-200 bg-white">
          <div className={`${activeConv ? 'hidden md:flex' : 'flex'} w-full md:w-[380px] border-r border-slate-200 flex-col`}>
            <div className="p-4 border-b border-slate-200">
              <h2 className="text-lg font-semibold text-slate-900 mb-3">Mensajes</h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input placeholder="Buscar conversaciones..." className="pl-9" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600" />
                </div>
              ) : errorCarga ? (
                <p className="p-4 text-sm text-red-600">{errorCarga}</p>
              ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                  <MessageCircle className="h-10 w-10 text-slate-300 mb-3" />
                  <p className="text-sm font-medium text-slate-600">No hay conversaciones</p>
                  <p className="text-xs text-slate-400 mt-1">
                    {searchQuery ? 'No se encontraron resultados' : 'Los mensajes aparecerán aquí cuando tengas matches aceptados'}
                  </p>
                </div>
              ) : (
                filtered.map((conv) => {
                  const isActive = activeConv?.id === conv.id
                  const Icon = getOtherIcon(conv, usuario?.id)
                  const lastMsg = conv.mensajes?.[0]
                  const unread = isActive ? 0 : conv.noLeidos || 0
                  return (
                    <button
                      type="button"
                      key={conv.id}
                      onClick={() => {
                        setActiveConv(conv)
                        setConversaciones(prev => prev.map(c => c.id === conv.id ? { ...c, noLeidos: 0 } : c))
                      }}
                      className={`w-full text-left flex items-start gap-3 p-4 border-b border-slate-100 hover:bg-slate-50 transition-colors ${isActive ? 'bg-blue-50' : ''}`}
                    >
                      <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                        <Icon className="h-6 w-6 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className={`truncate text-slate-900 ${unread ? 'font-semibold' : 'font-medium'}`}>{getOtherName(conv, usuario?.id)}</h4>
                          <span className="text-xs text-slate-400 whitespace-nowrap ml-2">{lastMsg ? formatTime(lastMsg.fecha_envio) : ''}</span>
                        </div>
                        <p className="text-sm text-slate-500 truncate mt-0.5">{lastMsg ? lastMsg.contenido : 'Sin mensajes aún'}</p>
                      </div>
                      {unread > 0 && <Badge variant="default" className="flex-shrink-0 ml-2">{unread}</Badge>}
                    </button>
                  )
                })
              )}
            </div>
          </div>

          <div className={`${activeConv ? 'flex' : 'hidden md:flex'} flex-1 flex-col min-w-0`}>
            {activeConv ? (
              <>
                <div className="p-4 border-b border-slate-200 flex items-center gap-3">
                  <button type="button" className="md:hidden text-sm text-blue-600" onClick={() => setActiveConv(null)}>← Volver</button>
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <OtherIcon className="h-5 w-5 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-slate-900 flex-1 truncate">{otherName}</h3>
                  {!conectado && (
                    <span className="flex items-center gap-1 text-xs text-amber-600"><WifiOff className="h-3.5 w-3.5" />Conectando…</span>
                  )}
                </div>

                {matchParaResena && (
                  <div className="px-4 pt-3 pb-1">
                    <div className={`rounded-lg border p-3 flex items-center justify-between ${yaResenado ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
                      <div className="flex items-center gap-2">
                        <Star className={`h-4 w-4 ${yaResenado ? 'text-emerald-500' : 'text-amber-500'}`} />
                        <p className={`text-sm font-medium ${yaResenado ? 'text-emerald-700' : 'text-amber-700'}`}>
                          {yaResenado ? `Reseñaste a ${otherName} con ${Number(yaResenado.raiting)} estrellas` : `Deja una reseña para ${otherName}`}
                        </p>
                      </div>
                      {!yaResenado && <Button size="sm" onClick={() => setShowResenaModal(true)}>Reseñar</Button>}
                    </div>
                  </div>
                )}

                <div ref={contenedorRef} className="flex-1 overflow-y-auto p-4 space-y-3">
                  {hayMas && (
                    <div className="flex justify-center">
                      <Button variant="outline" size="sm" disabled={cargandoMas} onClick={handleCargarMas}>
                        {cargandoMas ? 'Cargando…' : 'Cargar mensajes anteriores'}
                      </Button>
                    </div>
                  )}
                  {mensajes.length === 0 && !otroEscribiendo && (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                      <MessageCircle className="h-8 w-8 text-slate-300 mb-2" />
                      <p className="text-sm text-slate-400">No hay mensajes aún</p>
                      <p className="text-xs text-slate-300 mt-1">Envía el primer mensaje</p>
                    </div>
                  )}
                  {mensajes.map((msg) => {
                    const isSent = msg.id_usuario === usuario?.id
                    return (
                      <div key={msg.id_mensajes} className={`flex ${isSent ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] md:max-w-[70%] p-3 rounded-lg ${isSent ? 'bg-blue-600 text-white rounded-br-none' : 'bg-slate-100 text-slate-900 rounded-bl-none'}`}>
                          <p className="text-sm whitespace-pre-wrap break-words">{msg.contenido}</p>
                          <p className={`text-[10px] mt-1 flex items-center gap-1 ${isSent ? 'text-blue-200 justify-end' : 'text-slate-400'}`}>
                            {formatMsgTime(msg.fecha_envio)}
                            {isSent && (msg.leido
                              ? <CheckCheck className="h-3 w-3" aria-label="Leído" />
                              : <Check className="h-3 w-3" aria-label="Enviado" />)}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                  {otroEscribiendo && (
                    <div className="flex justify-start">
                      <div className="bg-slate-100 rounded-lg rounded-bl-none p-3">
                        <div className="flex gap-1">
                          <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                          <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                          <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <div className="p-4 border-t border-slate-200">
                  {error && <p className="text-xs text-red-600 mb-2">{error}</p>}
                  <div className="flex items-center gap-2">
                    <Input
                      placeholder="Escribe un mensaje..."
                      value={newMessage}
                      maxLength={2000}
                      onChange={(e) => { setNewMessage(e.target.value); avisarEscritura() }}
                      onKeyDown={handleKeyDown}
                      className="flex-1"
                    />
                    <Button onClick={handleSend} disabled={!newMessage.trim()} aria-label="Enviar">
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <MessageCircle className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                  <h3 className="text-lg font-semibold text-slate-600">Selecciona una conversación</h3>
                  <p className="text-sm text-slate-400 mt-1">Elige un chat del panel izquierdo para empezar</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <ResenaModal isOpen={showResenaModal} onClose={() => setShowResenaModal(false)} onSubmit={handleEnviarResena} targetName={otherName} loading={enviandoResena} />
    </div>
  )
}
