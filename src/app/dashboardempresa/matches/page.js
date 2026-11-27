'use client'

import { useState, useEffect } from 'react'
import { GlobalNavigation } from '@/components/linktin/Navigation'
import { CompanySidebar } from '@/components/linktin/CompanySidebar'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Search, MapPin, Eye, CheckCircle, XCircle, Building2, Zap, Briefcase, Star, MessageCircle, ChevronDown, ChevronRight } from 'lucide-react'

import { matchService } from '@/services/match.service'
import { empresaService } from '@/services/empresa.service'
import { resenaService } from '@/services/resena.service'
import Link from 'next/link'
import ResenaModal from '@/components/resenas/ResenaModal'

const statusColors = {
  pendiente: 'bg-blue-100 text-blue-700',
  aceptado: 'bg-emerald-100 text-emerald-700',
  rechazado: 'bg-red-100 text-red-700',
}

const statusLabels = {
  pendiente: 'Pending',
  aceptado: 'Accepted',
  rechazado: 'Rejected',
}

const sectionsConfig = [
  { key: 'pendiente', label: 'Pending', color: 'text-blue-600', bgColor: 'bg-blue-50', borderColor: 'border-blue-200' },
  { key: 'aceptado', label: 'Accepted', color: 'text-emerald-600', bgColor: 'bg-emerald-50', borderColor: 'border-emerald-200' },
  { key: 'rechazado', label: 'Rejected', color: 'text-red-500', bgColor: 'bg-red-50', borderColor: 'border-red-200' },
]

export default function EmpresaMatchesPage() {
  const [perfil, setPerfil] = useState(null)
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [collapsed, setCollapsed] = useState({})
  const [misResenas, setMisResenas] = useState([])
  const [showResenaModal, setShowResenaModal] = useState(false)
  const [matchParaResena, setMatchParaResena] = useState(null)
  const [enviandoResena, setEnviandoResena] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const perfilData = await empresaService.getMiPerfil()
        setPerfil(perfilData)
        setLoading(false)

        matchService.getCandidatosEmpresa()
          .then(data => setMatches(data || []))
          .catch(err => console.error('Error al cargar matches:', err))

        resenaService.getMisResenas()
          .then(setMisResenas)
          .catch(() => {})
      } catch (err) {
        setError('Error al cargar perfil de empresa')
        console.error(err)
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const handleAccept = async (matchId) => {
    try {
      await matchService.aceptar(matchId)
      setMatches(prev => prev.map(m =>
        m.id_match === matchId ? { ...m, estadoEmpresa: 'aceptado' } : m
      ))
    } catch (err) {
      console.error('Error al aceptar:', err)
    }
  }

  /*
    Envía una reseña al backend y actualiza la lista local.
  */
  const handleEnviarResena = async ({ raiting, comentario }) => {
    if (!matchParaResena) return
    setEnviandoResena(true)
    try {
      const resena = await resenaService.create(matchParaResena.id_match, raiting, comentario)
      setMisResenas(prev => [...prev, resena])
      setShowResenaModal(false)
    } catch (err) {
      const msg = err.response?.data?.message || 'Error al enviar la reseña'
      alert(msg)
    } finally {
      setEnviandoResena(false)
    }
  }

  const handleReject = async (matchId) => {
    try {
      await matchService.rechazar(matchId)
      setMatches(prev => prev.map(m =>
        m.id_match === matchId ? { ...m, estadoEmpresa: 'rechazado' } : m
      ))
    } catch (err) {
      console.error('Error al rechazar:', err)
    }
  }

  const toggleSection = (key) => {
    setCollapsed(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const matchesPorEstado = {
    pendiente: matches.filter(m => m.estadoEmpresa === 'pendiente' || !m.estadoEmpresa),
    aceptado: matches.filter(m => m.estadoEmpresa === 'aceptado'),
    rechazado: matches.filter(m => m.estadoEmpresa === 'rechazado'),
  }

  const counts = {
    all: matches.length,
    pendiente: matchesPorEstado.pendiente.length,
    aceptado: matchesPorEstado.aceptado.length,
    rechazado: matchesPorEstado.rechazado.length,
  }

  const buscar = (match) => {
    if (!searchQuery) return true
    const name = match.usuario?.perfil_candidato
      ? `${match.usuario.perfil_candidato.nombres} ${match.usuario.perfil_candidato.apellidos}`
      : ''
    return name.toLowerCase().includes(searchQuery.toLowerCase())
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>Reintentar</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <GlobalNavigation activeTab="match" notificationCount={counts.pendiente} type="empresa" />
      
      <main className="max-w-[1440px] mx-auto px-4 py-6 pt-20">
        <div className="grid grid-cols-12 gap-6">
          {/* Left Sidebar */}
          <aside className="col-span-3">
            <CompanySidebar
              companyName={perfil?.nombre || 'Mi Empresa'}
              sector={perfil?.sector?.nombre || perfil?.industria || 'Tecnología'}
              location={perfil?.ubicacion || 'Colombia'}
              activeJobPosts={perfil?.ofertas?.length || 0}
              totalCandidates={matches.length}
              newMatches={counts.pendiente}
              profileCompletion={perfil?.biografia ? 85 : 45}
            />
          </aside>

          {/* Main Content */}
          <div className="col-span-9 space-y-6">
            {/* Header */}
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Candidate Matches</h1>
              <p className="text-sm text-slate-500 mt-1">
                {counts.pendiente} pending · {counts.aceptado} accepted · {counts.rechazado} rejected
              </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-4">
              {[
                { label: 'Total', value: counts.all, color: 'text-slate-900' },
                { label: 'Pending', value: counts.pendiente, color: 'text-blue-600' },
                { label: 'Accepted', value: counts.aceptado, color: 'text-emerald-600' },
                { label: 'Rejected', value: counts.rechazado, color: 'text-red-500' },
              ].map((stat) => (
                <Card key={stat.label}>
                  <CardContent className="p-4">
                    <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                    <p className="text-sm text-slate-500">{stat.label}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Search */}
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search candidates..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Matches by Status */}
            {sectionsConfig.map(({ key, label, color, bgColor, borderColor }) => {
              const items = matchesPorEstado[key].filter(buscar)
              const isCollapsed = collapsed[key]
              return (
                <Card key={key} className={`overflow-hidden border-l-4 ${borderColor}`}>
                  <button
                    onClick={() => toggleSection(key)}
                    className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg ${bgColor} flex items-center justify-center`}>
                        <span className={`text-sm font-bold ${color}`}>{items.length}</span>
                      </div>
                      <h2 className={`text-lg font-semibold ${color}`}>{label}</h2>
                    </div>
                    {isCollapsed
                      ? <ChevronRight className="h-5 w-5 text-slate-400" />
                      : <ChevronDown className="h-5 w-5 text-slate-400" />
                    }
                  </button>

                  {!isCollapsed && (
                    <CardContent className="p-0">
                      {items.length > 0 ? items.map((match) => {
                        const candidato = match.usuario?.perfil_candidato
                        const estadoActual = match.estadoEmpresa || match.estadoUsuario
                        return (
                          <div key={match.id_match} className="p-4 border-t border-slate-100 hover:bg-slate-50 transition-colors">
                            <div className="flex items-start gap-4">
                              {/* Avatar */}
                              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-100 to-blue-50 flex items-center justify-center flex-shrink-0">
                                <span className="text-lg font-bold text-blue-600">
                                  {candidato
                                    ? `${candidato.nombres?.[0] || ''}${candidato.apellidos?.[0] || ''}`
                                    : '??'
                                  }
                                </span>
                              </div>

                              {/* Info */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-3 flex-wrap">
                                  <h3 className="font-semibold text-slate-900">
                                    {candidato ? `${candidato.nombres} ${candidato.apellidos}` : 'Candidato'}
                                  </h3>
                                  <Badge className={statusColors[estadoActual] || 'bg-slate-100 text-slate-700'}>
                                    {statusLabels[estadoActual] || estadoActual}
                                  </Badge>
                                  {match.compatibilidad && (
                                    <span className="text-sm font-medium text-blue-600 flex items-center gap-1">
                                      <Zap className="h-3 w-3" />
                                      {Math.round(match.compatibilidad)}% match
                                    </span>
                                  )}
                                </div>
                                <p className="text-sm text-slate-600 mt-1">{candidato?.biografia?.substring(0, 60) || 'Sin biografía'}</p>

                                <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                                  {candidato?.ubicacion && (
                                    <span className="flex items-center gap-1">
                                      <MapPin className="h-3 w-3" />
                                      {candidato.ubicacion}
                                    </span>
                                  )}
                                  {match.oferta && (
                                    <span className="flex items-center gap-1">
                                      <Briefcase className="h-3 w-3" />
                                      {match.oferta.titulo}
                                    </span>
                                  )}
                                </div>

                                <div className="flex flex-wrap gap-1.5 mt-3">
                                  {match.oferta?.habilidades_ofertas?.slice(0, 4).map((h, i) => (
                                    <span
                                      key={i}
                                      className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-md"
                                    >
                                      {h.habilidad?.nombre || 'Skill'}
                                    </span>
                                  ))}
                                </div>
                              </div>

                              {/* Actions */}
                              <div className="flex flex-col gap-2">
                                <Button size="sm" variant="outline">
                                  <Eye className="h-4 w-4 mr-1" />
                                  Profile
                                </Button>
                                {match.estadoEmpresa === 'aceptado' && match.estadoUsuario === 'aceptado' ? (
                                  <div className="flex flex-col gap-2">
                                    <Link href={`/dashboardempresa/mensajes?userId=${match.usuario?.id_usuarios}`}>
                                      <Button size="sm" className="w-full gap-1">
                                        <MessageCircle className="h-4 w-4" />
                                        Chat
                                      </Button>
                                    </Link>
                                    {(() => {
                                      const ya = misResenas.find(r => r.match?.id_match === match.id_match)
                                      return (
                                        <Button
                                          size="sm"
                                          variant={ya ? 'ghost' : 'outline'}
                                          className={`w-full gap-1 ${ya ? 'text-emerald-600' : ''}`}
                                          onClick={() => {
                                            setMatchParaResena(match)
                                            setShowResenaModal(true)
                                          }}
                                        >
                                          <Star className={`h-3.5 w-3.5 ${ya ? 'fill-emerald-500' : ''}`} />
                                          {ya ? 'Reseñado' : 'Reseñar'}
                                        </Button>
                                      )
                                    })()}
                                  </div>
                                ) : match.estadoEmpresa === 'aceptado' ? (
                                  <span className="text-xs text-emerald-600 font-medium">Accepted</span>
                                ) : match.estadoEmpresa === 'rechazado' ? (
                                  <span className="text-xs text-red-500 font-medium">Rejected</span>
                                ) : (
                                  <div className="flex gap-2">
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className="text-emerald-600 hover:text-emerald-700"
                                      onClick={() => handleAccept(match.id_match)}
                                    >
                                      <CheckCircle className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className="text-red-500 hover:text-red-600"
                                      onClick={() => handleReject(match.id_match)}
                                    >
                                      <XCircle className="h-4 w-4" />
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      }) : (
                        <div className="p-8 text-center border-t border-slate-100">
                          <Building2 className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                          <p className="text-sm text-slate-500">No {label.toLowerCase()} candidates found</p>
                        </div>
                      )}
                    </CardContent>
                  )}
                </Card>
              )
            })}
          </div>
        </div>
      </main>
      {/* Modal de reseña */}
      <ResenaModal
        isOpen={showResenaModal}
        onClose={() => {
          setShowResenaModal(false)
          setMatchParaResena(null)
        }}
        onSubmit={handleEnviarResena}
        targetName={
          matchParaResena?.usuario?.perfil_candidato
            ? `${matchParaResena.usuario.perfil_candidato.nombres} ${matchParaResena.usuario.perfil_candidato.apellidos}`
            : 'Candidato'
        }
        loading={enviandoResena}
      />
    </div>
  )
}
