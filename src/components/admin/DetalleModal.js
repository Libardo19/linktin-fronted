'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { adminService } from '@/services/admin.service'
import { ofertaService } from '@/services/oferta.service'
import * as f from '@/utils/formato'

const Fila = ({ etiqueta, children }) => (
  <div className="grid grid-cols-3 gap-2 text-sm py-1">
    <span className="text-slate-500">{etiqueta}</span>
    <span className="col-span-2 text-slate-900 break-words">{children || '—'}</span>
  </div>
)

// Guarda el resultado junto con el id pedido: al cambiar de id el dato anterior deja de mostrarse
function useCarga(abierto, cargar, dep) {
  const [res, setRes] = useState({ dep: null, datos: null, error: null })
  useEffect(() => {
    if (!abierto || !dep) return
    let vigente = true
    cargar(dep)
      .then((datos) => vigente && setRes({ dep, datos, error: null }))
      .catch((err) => vigente && setRes({ dep, datos: null, error: err.response?.data?.message || 'No se pudo cargar el detalle' }))
    return () => { vigente = false }
  }, [abierto, dep]) // eslint-disable-line react-hooks/exhaustive-deps
  return res.dep === dep ? res : { datos: null, error: null }
}

const Cargando = ({ error }) =>
  error ? <p className="text-sm text-red-600 py-4">{error}</p> : (
    <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600" /></div>
  )

/** Detalle de un usuario (candidato, empresa o admin) para el panel de administración. */
export function DetalleUsuarioModal({ idUsuario, onClose }) {
  const { datos: u, error } = useCarga(!!idUsuario, adminService.getUsuario, idUsuario)
  const c = u?.perfil_candidato
  const e = u?.perfil_empresa

  return (
    <Dialog open={!!idUsuario} onClose={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{c ? f.nombreCandidato(c) : e?.nombre || u?.email || 'Usuario'}</DialogTitle>
        </DialogHeader>
        {!u ? <Cargando error={error} /> : (
          <div className="mt-3 space-y-4 max-h-[60vh] overflow-y-auto pr-1">
            <div>
              <Fila etiqueta="Correo">{u.email}</Fila>
              <Fila etiqueta="Tipo"><Badge variant="secondary">{u.tipo}</Badge></Fila>
              <Fila etiqueta="Estado"><Badge variant={u.activo ? 'success' : 'destructive'}>{u.activo ? 'activo' : 'suspendido'}</Badge></Fila>
              <Fila etiqueta="Registro">{f.fecha(u.fecha_creacion)}</Fila>
              <Fila etiqueta="Actividad">{u._count.matches} postulaciones · {u._count.resenas_recibidas} reseñas recibidas · {u._count.reportes_recibidos} reportes</Fila>
            </div>
            {c && (
              <div className="border-t border-slate-100 pt-3">
                <Fila etiqueta="Ubicación">{c.ubicacion}</Fila>
                <Fila etiqueta="Reputación">{c.reputacion ? `${Number(c.reputacion).toFixed(1)} / 5` : 'Sin reseñas'}</Fila>
                <Fila etiqueta="Biografía">{c.biografia}</Fila>
                <Fila etiqueta="Habilidades">{c.habilidadEmpleados.map((h) => `${h.habilidad.nombre} (${f.nivel(h.nivel).toLowerCase()})`).join(', ')}</Fila>
                <Fila etiqueta="Experiencia">{c.experiencia_candidatos.map((x) => `${x.cargo} en ${x.empresa} (${x.anio_inicio}–${x.anio_fin || 'actual'})`).join('; ')}</Fila>
                <Fila etiqueta="Educación">{c.educacion_candidatos.map((x) => `${x.titulo}, ${x.institucion}`).join('; ')}</Fila>
                <Fila etiqueta="Enlaces">{[c.github_url, c.portafolio_url].filter(Boolean).join(' · ')}</Fila>
              </div>
            )}
            {e && (
              <div className="border-t border-slate-100 pt-3">
                <Fila etiqueta="Sector">{e.sector?.nombre}</Fila>
                <Fila etiqueta="Ubicación">{e.ubicacion}</Fila>
                <Fila etiqueta="Sitio web">{e.website}</Fila>
                <Fila etiqueta="Descripción">{e.descripcion}</Fila>
                <Fila etiqueta="Ofertas">{e._count.ofertas}</Fila>
              </div>
            )}
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cerrar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** Detalle de una oferta para el panel de administración. */
export function DetalleOfertaModal({ idOferta, onClose }) {
  const { datos: o, error } = useCarga(!!idOferta, ofertaService.getById, idOferta)

  return (
    <Dialog open={!!idOferta} onClose={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{o?.titulo || 'Oferta'}</DialogTitle>
        </DialogHeader>
        {!o ? <Cargando error={error} /> : (
          <div className="mt-3 space-y-1 max-h-[60vh] overflow-y-auto pr-1">
            <Fila etiqueta="Empresa">{o.perfil_empresa?.nombre}</Fila>
            <Fila etiqueta="Estado"><Badge variant={o.estado === 'activa' ? 'success' : 'secondary'}>{f.estadoOferta(o.estado)}</Badge></Fila>
            <Fila etiqueta="Modalidad">{f.modalidad(o.modalidad)}</Fila>
            <Fila etiqueta="Tipo de empleo">{f.tipoEmpleo(o.tipo_empleo)}</Fila>
            <Fila etiqueta="Ubicación">{o.direccion}</Fila>
            <Fila etiqueta="Salario">{f.pago(o.pago)}</Fila>
            <Fila etiqueta="Publicada">{f.fecha(o.fecha_publicacion)}{o.fecha_cierre ? ` · cierra ${f.fecha(o.fecha_cierre)}` : ''}</Fila>
            <Fila etiqueta="Postulaciones">{o._count?.matches ?? 0}</Fila>
            <Fila etiqueta="Habilidades">{o.habilidades_ofertas.map((h) => `${h.habilidad.nombre} (${f.nivel(h.nivelRequerido).toLowerCase()}${h.obligatoria ? ', obligatoria' : ''})`).join(', ')}</Fila>
            <Fila etiqueta="Descripción"><span className="whitespace-pre-line">{o.descripcion}</span></Fila>
            {o.requisitos && <Fila etiqueta="Requisitos"><span className="whitespace-pre-line">{o.requisitos}</span></Fila>}
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cerrar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
