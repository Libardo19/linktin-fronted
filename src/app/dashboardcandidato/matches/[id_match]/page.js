'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, MapPin, Clock, Briefcase, DollarSign, CalendarDays, Building2, Globe, MessageCircle, Undo2, Star } from 'lucide-react'
import { GlobalNavigation } from '@/components/linktin/Navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import ResenaModal from '@/components/resenas/ResenaModal'
import { matchService } from '@/services/match.service'
import { resenaService } from '@/services/resena.service'
import * as f from '@/utils/formato'

export default function DetalleMatchCandidatoPage() {
  const { id_match } = useParams()
  const [match, setMatch] = useState(null)
  const [error, setError] = useState(null)
  const [aviso, setAviso] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const [resenaAbierta, setResenaAbierta] = useState(false)

  const cargar = useCallback(async () => {
    try {
      setMatch(await matchService.getDetalle(id_match))
    } catch (err) {
      const s = err.response?.status
      setError(s === 404 ? 'La postulación no existe' : s === 403 ? 'Esta postulación no es tuya' : 'No se pudo cargar la postulación')
    }
  }, [id_match])

  useEffect(() => { cargar() }, [cargar])

  const accion = async (fn, ok) => {
    setOcupado(true)
    setAviso(null)
    try {
      await fn()
      setAviso({ tipo: 'ok', texto: ok })
      await cargar()
    } catch (err) {
      setAviso({ tipo: 'error', texto: err.response?.data?.message || 'No se pudo completar la acción' })
    } finally {
      setOcupado(false)
    }
  }

  const retirar = () => {
    if (!window.confirm('¿Retirar tu postulación? La empresa dejará de verte como candidato para esta oferta.')) return
    accion(() => matchService.retirarLike(match.id_match), 'Postulación retirada')
  }

  if (error || !match) {
    return (
      <div className="min-h-screen bg-slate-50">
        <GlobalNavigation activeTab="match" type="candidato" />
        <main className="max-w-[900px] mx-auto px-4 pt-24">
          {error ? (
            <Card><CardContent className="p-8 text-center space-y-3">
              <p className="text-red-600">{error}</p>
              <Link href="/dashboardcandidato/matches"><Button variant="outline">Ir a mis matches</Button></Link>
            </CardContent></Card>
          ) : (
            <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
          )}
        </main>
      </div>
    )
  }

  const o = match.oferta
  const empresa = o.perfil_empresa
  const estado = f.estadoPostulacion(match)
  const misHabilidades = new Map((match.usuario?.perfil_candidato?.habilidadEmpleados || []).map((h) => [h.habilidad?.nombre, h.nivel]))

  return (
    <div className="min-h-screen bg-slate-50">
      <GlobalNavigation activeTab="match" type="candidato" />
      <main className="max-w-[1100px] mx-auto px-4 py-6 pt-20 space-y-6">
        <Link href="/dashboardcandidato/matches" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900">
          <ArrowLeft className="h-4 w-4" /> Mis matches
        </Link>

        {aviso && (
          <div className={`p-3 rounded-lg text-sm border ${aviso.tipo === 'ok' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-red-50 border-red-200 text-red-700'}`}>{aviso.texto}</div>
        )}

        <Card>
          <CardContent className="p-6 flex flex-col md:flex-row gap-6">
            <Avatar src={empresa.logo_url} alt={empresa.nombre} fallback={(empresa.nombre || 'E')[0]} className="h-16 w-16 text-xl" />
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold text-slate-900">{o.titulo}</h1>
                <Badge variant={estado.variante}>{estado.texto}</Badge>
                {o.estado !== 'activa' && <Badge variant="secondary">Oferta {f.estadoOferta(o.estado).toLowerCase()}</Badge>}
              </div>
              <p className="text-sm text-slate-600 flex items-center gap-1"><Building2 className="h-4 w-4" />{empresa.nombre}{empresa.sector?.nombre ? ` · ${empresa.sector.nombre}` : ''}</p>
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-500">
                <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{o.direccion || empresa.ubicacion || 'Sin ubicación'}</span>
                <span className="flex items-center gap-1"><Clock className="h-4 w-4" />{f.modalidad(o.modalidad)}</span>
                <span className="flex items-center gap-1"><Briefcase className="h-4 w-4" />{f.tipoEmpleo(o.tipo_empleo)}</span>
                <span className="flex items-center gap-1"><DollarSign className="h-4 w-4" />{f.pago(o.pago)}</span>
                <span className="flex items-center gap-1"><CalendarDays className="h-4 w-4" />Te postulaste el {f.fecha(match.fechaMatch)}</span>
              </div>
            </div>
            <div className="text-center md:w-44 shrink-0">
              <p className="text-4xl font-bold text-blue-600">{Math.round(Number(match.compatibilidad))}%</p>
              <p className="text-xs text-slate-500">compatibilidad</p>
              <div className="mt-4 flex flex-col gap-2">
                {match.estadoEmpresa === 'aceptado' && match.estadoUsuario === 'aceptado' && (
                  <Link href="/dashboardcandidato/mensajes"><Button size="sm" className="w-full"><MessageCircle className="h-4 w-4 mr-1" />Escribir a la empresa</Button></Link>
                )}
                {match.estadoUsuario === 'aceptado' && match.estadoEmpresa === 'pendiente' && (
                  <Button variant="outline" size="sm" disabled={ocupado} onClick={retirar}><Undo2 className="h-4 w-4 mr-1" />Retirar postulación</Button>
                )}
                {match.puedeResenar && !match.miResena && (
                  <Button variant="outline" size="sm" onClick={() => setResenaAbierta(true)}><Star className="h-4 w-4 mr-1" />Reseñar empresa</Button>
                )}
                {match.miResena && <p className="text-xs text-slate-500">Tu reseña: {Number(match.miResena.raiting)} ★</p>}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="md:col-span-2">
            <CardHeader><CardTitle className="text-base">Sobre la oferta</CardTitle></CardHeader>
            <CardContent className="space-y-4 text-sm text-slate-700">
              <p className="whitespace-pre-line">{o.descripcion}</p>
              {o.requisitos && (<div><p className="font-semibold text-slate-900 mb-1">Requisitos</p><p className="whitespace-pre-line">{o.requisitos}</p></div>)}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Habilidades que pide</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              {o.habilidades_ofertas.map((h) => {
                const mio = misHabilidades.get(h.habilidad?.nombre)
                return (
                  <div key={h.habilidad?.nombre} className="flex justify-between gap-2">
                    <span>{h.habilidad?.nombre}{h.obligatoria ? ' *' : ''} <span className="text-slate-400">({f.nivel(h.nivelRequerido).toLowerCase()})</span></span>
                    <span className={mio ? 'text-emerald-600' : 'text-red-500'}>{mio ? f.nivel(mio) : 'Te falta'}</span>
                  </div>
                )
              })}
              {o.habilidades_ofertas.length === 0 && <p className="text-slate-400">Sin habilidades específicas.</p>}
              {empresa.website && (
                <a href={empresa.website} target="_blank" rel="noopener noreferrer" className="pt-3 flex items-center gap-1 text-blue-600 hover:underline"><Globe className="h-4 w-4" />Sitio de la empresa</a>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      <ResenaModal
        isOpen={resenaAbierta}
        onClose={() => setResenaAbierta(false)}
        onSubmit={({ raiting, comentario }) => accion(async () => { await resenaService.create(match.id_match, raiting, comentario); setResenaAbierta(false) }, 'Reseña enviada')}
        targetName={empresa.nombre}
        loading={ocupado}
      />
    </div>
  )
}
