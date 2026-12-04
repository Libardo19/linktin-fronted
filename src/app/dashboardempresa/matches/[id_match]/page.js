'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, MapPin, Star, Code2, Globe, FileText, MessageCircle, Check, X, Briefcase, GraduationCap } from 'lucide-react'
import { GlobalNavigation } from '@/components/linktin/Navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import ResenaModal from '@/components/resenas/ResenaModal'
import { matchService } from '@/services/match.service'
import { storageService } from '@/services/storage.service'
import { resenaService } from '@/services/resena.service'
import * as f from '@/utils/formato'

export default function DetalleMatchEmpresaPage() {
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
      setError(s === 404 ? 'La postulación no existe' : s === 403 ? 'Esta postulación no pertenece a tus ofertas' : 'No se pudo cargar la postulación')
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

  const verCv = async () => {
    try {
      const url = await storageService.getCvUrl(match.usuario.id_usuarios)
      window.open(url, '_blank', 'noopener')
    } catch (err) {
      setAviso({ tipo: 'error', texto: err.response?.data?.message || 'No se pudo abrir la hoja de vida' })
    }
  }

  const enviarResena = ({ raiting, comentario }) =>
    accion(async () => {
      await resenaService.create(match.id_match, raiting, comentario)
      setResenaAbierta(false)
    }, 'Reseña enviada')

  if (error || !match) {
    return (
      <div className="min-h-screen bg-slate-50">
        <GlobalNavigation activeTab="match" type="empresa" />
        <main className="max-w-[900px] mx-auto px-4 pt-24">
          {error ? (
            <Card><CardContent className="p-8 text-center space-y-3">
              <p className="text-red-600">{error}</p>
              <Link href="/dashboardempresa/matches"><Button variant="outline">Ir a candidatos</Button></Link>
            </CardContent></Card>
          ) : (
            <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
          )}
        </main>
      </div>
    )
  }

  const p = match.usuario?.perfil_candidato || {}
  const nombre = f.nombreCandidato(p)
  const retirado = match.estadoUsuario === 'rechazado'

  return (
    <div className="min-h-screen bg-slate-50">
      <GlobalNavigation activeTab="match" type="empresa" />
      <main className="max-w-[1100px] mx-auto px-4 py-6 pt-20 space-y-6">
        <Link href={`/dashboardempresa/ofertas/${match.oferta.id_ofertas}`} className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900">
          <ArrowLeft className="h-4 w-4" /> {match.oferta.titulo}
        </Link>

        {aviso && (
          <div className={`p-3 rounded-lg text-sm border ${aviso.tipo === 'ok' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-red-50 border-red-200 text-red-700'}`}>{aviso.texto}</div>
        )}

        <Card>
          <CardContent className="p-6 flex flex-col md:flex-row gap-6">
            <Avatar src={p.foto_url} alt={nombre} fallback={(p.nombres || 'C')[0]} className="h-20 w-20 text-2xl" />
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold text-slate-900">{nombre}</h1>
                {retirado ? <Badge variant="secondary">Postulación retirada</Badge> : <Badge variant={match.estadoEmpresa === 'aceptado' ? 'success' : match.estadoEmpresa === 'rechazado' ? 'destructive' : 'warning'}>{f.estadoMatch(match.estadoEmpresa)}</Badge>}
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-500">
                <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{p.ubicacion || 'Sin ubicación'}</span>
                <span className="flex items-center gap-1"><Star className="h-4 w-4" />{p.reputacion ? `${Number(p.reputacion).toFixed(1)} / 5` : 'Sin reseñas'}</span>
                <span>Postuló el {f.fecha(match.fechaMatch)}</span>
              </div>
              {p.biografia && <p className="text-sm text-slate-700">{p.biografia}</p>}
              <div className="flex flex-wrap gap-3 text-sm">
                {p.github_url && <a href={p.github_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-blue-600 hover:underline"><Code2 className="h-4 w-4" />GitHub</a>}
                {p.portafolio_url && <a href={p.portafolio_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-blue-600 hover:underline"><Globe className="h-4 w-4" />Portafolio</a>}
                {p.tieneCv && <button type="button" onClick={verCv} className="flex items-center gap-1 text-blue-600 hover:underline"><FileText className="h-4 w-4" />Hoja de vida</button>}
              </div>
            </div>
            <div className="text-center md:w-40 shrink-0">
              <p className="text-4xl font-bold text-blue-600">{Math.round(Number(match.compatibilidad))}%</p>
              <p className="text-xs text-slate-500">compatibilidad</p>
              <div className="mt-4 flex flex-col gap-2">
                {!retirado && match.estadoEmpresa === 'pendiente' && (
                  <>
                    <Button variant="success" size="sm" disabled={ocupado} onClick={() => accion(() => matchService.aceptar(match.id_match), 'Candidato aceptado: ya pueden conversar')}><Check className="h-4 w-4 mr-1" />Aceptar</Button>
                    <Button variant="outline" size="sm" disabled={ocupado} onClick={() => accion(() => matchService.rechazar(match.id_match), 'Candidato rechazado')}><X className="h-4 w-4 mr-1" />Rechazar</Button>
                  </>
                )}
                {match.estadoEmpresa === 'aceptado' && (
                  <Link href="/dashboardempresa/mensajes"><Button size="sm" className="w-full"><MessageCircle className="h-4 w-4 mr-1" />Enviar mensaje</Button></Link>
                )}
                {match.puedeResenar && !match.miResena && (
                  <Button variant="outline" size="sm" onClick={() => setResenaAbierta(true)}><Star className="h-4 w-4 mr-1" />Dejar reseña</Button>
                )}
                {match.miResena && <p className="text-xs text-slate-500">Tu reseña: {Number(match.miResena.raiting)} ★</p>}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Habilidades del candidato vs. la oferta</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {match.oferta.habilidades_ofertas.map((req) => {
                const tiene = p.habilidadEmpleados?.find((h) => h.habilidad?.nombre === req.habilidad?.nombre)
                return (
                  <div key={req.habilidad?.nombre} className="flex items-center justify-between text-sm">
                    <span>{req.habilidad?.nombre}{req.obligatoria ? ' *' : ''} <span className="text-slate-400">(pide {f.nivel(req.nivelRequerido).toLowerCase()})</span></span>
                    <span className={tiene ? 'text-emerald-600' : 'text-red-500'}>{tiene ? f.nivel(tiene.nivel) : 'No la tiene'}</span>
                  </div>
                )
              })}
              {match.oferta.habilidades_ofertas.length === 0 && <p className="text-sm text-slate-400">La oferta no tiene habilidades requeridas.</p>}
              <div className="pt-2 flex flex-wrap gap-2">
                {p.habilidadEmpleados?.map((h) => (
                  <span key={h.habilidad?.nombre} className="px-2 py-0.5 bg-slate-100 text-slate-700 text-xs rounded-md">{h.habilidad?.nombre} · {f.nivel(h.nivel)}</span>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Experiencia y educación</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              {p.experiencia_candidatos?.map((e, i) => (
                <div key={`e${i}`} className="flex gap-2"><Briefcase className="h-4 w-4 text-slate-400 mt-0.5" /><div><p className="font-medium">{e.cargo}</p><p className="text-slate-500">{e.empresa} · {e.anio_inicio}–{e.anio_fin || 'actual'}</p></div></div>
              ))}
              {p.educacion_candidatos?.map((e, i) => (
                <div key={`d${i}`} className="flex gap-2"><GraduationCap className="h-4 w-4 text-slate-400 mt-0.5" /><div><p className="font-medium">{e.titulo}</p><p className="text-slate-500">{e.institucion} · {e.anio_inicio}–{e.anio_fin || 'actual'}</p></div></div>
              ))}
              {!p.experiencia_candidatos?.length && !p.educacion_candidatos?.length && <p className="text-slate-400">El candidato no ha registrado experiencia ni educación.</p>}
            </CardContent>
          </Card>
        </div>
      </main>

      <ResenaModal isOpen={resenaAbierta} onClose={() => setResenaAbierta(false)} onSubmit={enviarResena} targetName={nombre} loading={ocupado} />
    </div>
  )
}
