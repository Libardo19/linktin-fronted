'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, MapPin, Clock, Briefcase, DollarSign, CalendarDays, Pencil, Pause, Play, XCircle, Trash2, Check, X, Users } from 'lucide-react'
import { GlobalNavigation } from '@/components/linktin/Navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { ofertaService } from '@/services/oferta.service'
import { matchService } from '@/services/match.service'
import * as f from '@/utils/formato'

export default function DetalleOfertaEmpresaPage() {
  const { id_oferta } = useParams()
  const router = useRouter()
  const [oferta, setOferta] = useState(null)
  const [candidatos, setCandidatos] = useState([])
  const [error, setError] = useState(null)
  const [aviso, setAviso] = useState(null)
  const [ocupado, setOcupado] = useState(false)

  const cargar = useCallback(async () => {
    try {
      const [o, c] = await Promise.all([ofertaService.getById(id_oferta), matchService.feedEmpresa(id_oferta)])
      setOferta(o)
      setCandidatos(c || [])
    } catch (err) {
      const status = err.response?.status
      setError(status === 404 ? 'La oferta no existe' : status === 403 ? 'Esta oferta no pertenece a tu empresa' : 'No se pudo cargar la oferta')
    }
  }, [id_oferta])

  useEffect(() => { cargar() }, [cargar])

  const ejecutar = async (accion, mensajeOk) => {
    setOcupado(true)
    setAviso(null)
    try {
      await accion()
      setAviso({ tipo: 'ok', texto: mensajeOk })
      await cargar()
    } catch (err) {
      setAviso({ tipo: 'error', texto: err.response?.data?.message || 'No se pudo completar la acción' })
    } finally {
      setOcupado(false)
    }
  }

  const cambiarEstado = (estado) =>
    ejecutar(() => ofertaService.cambiarEstado(id_oferta, estado), `Oferta ${f.estadoOferta(estado).toLowerCase()}`)

  const eliminar = async () => {
    if (!window.confirm('¿Eliminar esta oferta y sus postulaciones? Esta acción no se puede deshacer.')) return
    setOcupado(true)
    try {
      await ofertaService.remove(id_oferta)
      router.push('/dashboardempresa/ofertas')
    } catch (err) {
      setAviso({ tipo: 'error', texto: err.response?.data?.message || 'No se pudo eliminar' })
      setOcupado(false)
    }
  }

  const responder = (idMatch, aceptar) =>
    ejecutar(
      () => (aceptar ? matchService.aceptar(idMatch) : matchService.rechazar(idMatch)),
      aceptar ? 'Candidato aceptado: ya pueden conversar en Mensajes' : 'Candidato rechazado'
    )

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50">
        <GlobalNavigation activeTab="jobs" type="empresa" />
        <main className="max-w-[900px] mx-auto px-4 pt-24">
          <Card><CardContent className="p-8 text-center space-y-3">
            <p className="text-red-600">{error}</p>
            <Link href="/dashboardempresa/ofertas"><Button variant="outline">Ir a mis ofertas</Button></Link>
          </CardContent></Card>
        </main>
      </div>
    )
  }

  if (!oferta) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    )
  }

  const pendientes = candidatos.filter((c) => c.estadoEmpresa === 'pendiente')
  const aceptados = candidatos.filter((c) => c.estadoEmpresa === 'aceptado')

  return (
    <div className="min-h-screen bg-slate-50">
      <GlobalNavigation activeTab="jobs" type="empresa" />
      <main className="max-w-[1100px] mx-auto px-4 py-6 pt-20 space-y-6">
        <Link href="/dashboardempresa/ofertas" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900">
          <ArrowLeft className="h-4 w-4" /> Mis ofertas
        </Link>

        {aviso && (
          <div className={`p-3 rounded-lg text-sm border ${aviso.tipo === 'ok' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
            {aviso.texto}
          </div>
        )}

        <Card>
          <CardContent className="p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-2xl font-bold text-slate-900">{oferta.titulo}</h1>
                  <Badge variant={oferta.estado === 'activa' ? 'success' : oferta.estado === 'pausada' ? 'secondary' : 'destructive'}>
                    {f.estadoOferta(oferta.estado)}
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-1 mt-2 text-sm text-slate-500">
                  <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{oferta.direccion || oferta.perfil_empresa?.ubicacion || 'Sin ubicación'}</span>
                  <span className="flex items-center gap-1"><Clock className="h-4 w-4" />{f.modalidad(oferta.modalidad)}</span>
                  <span className="flex items-center gap-1"><Briefcase className="h-4 w-4" />{f.tipoEmpleo(oferta.tipo_empleo)}</span>
                  <span className="flex items-center gap-1"><DollarSign className="h-4 w-4" />{f.pago(oferta.pago)}</span>
                  <span className="flex items-center gap-1"><CalendarDays className="h-4 w-4" />Publicada {f.fecha(oferta.fecha_publicacion)}{oferta.fecha_cierre ? ` · cierra ${f.fecha(oferta.fecha_cierre)}` : ''}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href={`/dashboardempresa/ofertas/${id_oferta}/editar`}>
                  <Button variant="outline" size="sm"><Pencil className="h-4 w-4 mr-1" />Editar</Button>
                </Link>
                {oferta.estado === 'activa' ? (
                  <Button variant="outline" size="sm" disabled={ocupado} onClick={() => cambiarEstado('pausada')}><Pause className="h-4 w-4 mr-1" />Pausar</Button>
                ) : (
                  <Button variant="outline" size="sm" disabled={ocupado} onClick={() => cambiarEstado('activa')}><Play className="h-4 w-4 mr-1" />Activar</Button>
                )}
                {oferta.estado !== 'cerrada' && (
                  <Button variant="outline" size="sm" disabled={ocupado} onClick={() => cambiarEstado('cerrada')}><XCircle className="h-4 w-4 mr-1" />Cerrar</Button>
                )}
                <Button variant="destructive" size="sm" disabled={ocupado} onClick={eliminar}><Trash2 className="h-4 w-4 mr-1" />Eliminar</Button>
              </div>
            </div>

            <section>
              <h2 className="text-sm font-semibold text-slate-900 mb-1">Descripción</h2>
              <p className="text-sm text-slate-700 whitespace-pre-line">{oferta.descripcion}</p>
            </section>
            {oferta.requisitos && (
              <section>
                <h2 className="text-sm font-semibold text-slate-900 mb-1">Requisitos</h2>
                <p className="text-sm text-slate-700 whitespace-pre-line">{oferta.requisitos}</p>
              </section>
            )}
            <section>
              <h2 className="text-sm font-semibold text-slate-900 mb-2">Habilidades requeridas</h2>
              <div className="flex flex-wrap gap-2">
                {oferta.habilidades_ofertas?.length ? oferta.habilidades_ofertas.map((h) => (
                  <span key={h.id_habiOfertas} className="px-2.5 py-1 bg-blue-50 text-blue-700 text-xs rounded-md">
                    {h.habilidad?.nombre} · {f.nivel(h.nivelRequerido)}{h.obligatoria ? ' · obligatoria' : ''}
                  </span>
                )) : <p className="text-sm text-slate-400">Sin habilidades: la compatibilidad de los candidatos será 0. Edita la oferta para agregarlas.</p>}
              </div>
            </section>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="h-5 w-5 text-slate-400" />
              Candidatos postulados ({candidatos.length})
              <span className="text-sm font-normal text-slate-500">· {pendientes.length} pendientes · {aceptados.length} aceptados</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-slate-100">
            {candidatos.length === 0 && <p className="text-sm text-slate-500 py-4">Aún no hay postulaciones para esta oferta.</p>}
            {candidatos.map((m) => {
              const p = m.usuario?.perfil_candidato
              return (
                <div key={m.id_match} className="py-4 flex flex-col sm:flex-row sm:items-center gap-3">
                  <Avatar src={p?.foto_url} alt={f.nombreCandidato(p)} fallback={(p?.nombres || 'C')[0]} className="h-10 w-10" />
                  <div className="flex-1 min-w-0">
                    <Link href={`/dashboardempresa/matches/${m.id_match}`} className="font-medium text-slate-900 hover:text-blue-600">
                      {f.nombreCandidato(p)}
                    </Link>
                    <p className="text-xs text-slate-500 truncate">
                      {p?.ubicacion || 'Sin ubicación'} · {(p?.habilidadEmpleados || []).map((h) => h.habilidad?.nombre).join(', ') || 'Sin habilidades'}
                    </p>
                  </div>
                  <div className="text-center w-24">
                    <p className="text-lg font-semibold text-blue-600">{Math.round(Number(m.compatibilidad))}%</p>
                    <p className="text-xs text-slate-500">compatibilidad</p>
                  </div>
                  {m.estadoEmpresa === 'pendiente' ? (
                    <div className="flex gap-2">
                      <Button size="sm" variant="success" disabled={ocupado} onClick={() => responder(m.id_match, true)}><Check className="h-4 w-4 mr-1" />Aceptar</Button>
                      <Button size="sm" variant="outline" disabled={ocupado} onClick={() => responder(m.id_match, false)}><X className="h-4 w-4 mr-1" />Rechazar</Button>
                    </div>
                  ) : (
                    <Badge variant={m.estadoEmpresa === 'aceptado' ? 'success' : 'destructive'}>{f.estadoMatch(m.estadoEmpresa)}</Badge>
                  )}
                </div>
              )
            })}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
