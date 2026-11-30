'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Label } from '@/components/ui/Label'
import { Plus, X } from 'lucide-react'
import { habilidadService } from '@/services/habilidades.service'

export const MODALIDADES = [
  { value: 'remoto', label: 'Remoto' },
  { value: 'presencial', label: 'Presencial' },
  { value: 'hibrido', label: 'Híbrido' },
]

export const TIPOS_EMPLEO = [
  { value: 'tiempo_completo', label: 'Tiempo completo' },
  { value: 'medio_tiempo', label: 'Medio tiempo' },
  { value: 'contrato', label: 'Por contrato' },
  { value: 'practicas', label: 'Prácticas' },
  { value: 'freelance', label: 'Freelance' },
]

export const NIVELES = [
  { value: 'basico', label: 'Básico' },
  { value: 'intermedio', label: 'Intermedio' },
  { value: 'avanzado', label: 'Avanzado' },
]

const selectClass =
  'flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'

/** Convierte una oferta del backend en el estado del formulario (para editar). */
export const ofertaAFormulario = (oferta) => ({
  titulo: oferta?.titulo || '',
  descripcion: oferta?.descripcion || '',
  requisitos: oferta?.requisitos || '',
  ubicacion: oferta?.direccion || '',
  modalidad: oferta?.modalidad || 'remoto',
  tipo_empleo: oferta?.tipo_empleo || 'tiempo_completo',
  pago: oferta?.pago ? String(Number(oferta.pago)) : '',
  fecha_cierre: oferta?.fecha_cierre ? oferta.fecha_cierre.slice(0, 10) : '',
  habilidades: (oferta?.habilidades_ofertas || []).map((h) => ({
    id_habilidades: h.habilidad?.id_habilidades,
    nombre: h.habilidad?.nombre,
    nivelRequerido: h.nivelRequerido || 'intermedio',
    obligatoria: !!h.obligatoria,
  })),
})

/**
 * Formulario de oferta (crear y editar). Envía al backend exactamente los campos que guarda:
 * modalidad y tipo de empleo con sus valores internos, pago numérico y habilidades del catálogo.
 */
export default function OfertaForm({ inicial, onSubmit, textoEnviar = 'Publicar oferta', cancelarHref = '/dashboardempresa/ofertas' }) {
  const [form, setForm] = useState(() => inicial || ofertaAFormulario(null))
  const [catalogo, setCatalogo] = useState([])
  const [seleccion, setSeleccion] = useState({ id: '', nivel: 'intermedio', obligatoria: false })
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    habilidadService.getAll().then((d) => setCatalogo(d || [])).catch(() => setCatalogo([]))
  }, [])

  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }))
  const disponibles = catalogo.filter((h) => !form.habilidades.some((s) => s.id_habilidades === h.id_habilidades))

  const agregarHabilidad = () => {
    const h = catalogo.find((x) => String(x.id_habilidades) === String(seleccion.id))
    if (!h) return
    setForm((f) => ({
      ...f,
      habilidades: [...f.habilidades, { id_habilidades: h.id_habilidades, nombre: h.nombre, nivelRequerido: seleccion.nivel, obligatoria: seleccion.obligatoria }],
    }))
    setSeleccion({ id: '', nivel: 'intermedio', obligatoria: false })
  }

  const quitarHabilidad = (id) =>
    setForm((f) => ({ ...f, habilidades: f.habilidades.filter((h) => h.id_habilidades !== id) }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.titulo.trim() || !form.descripcion.trim()) {
      setError('El título y la descripción son obligatorios')
      return
    }
    if (form.pago && !(Number(form.pago) > 0)) {
      setError('El salario debe ser un número positivo')
      return
    }
    setEnviando(true)
    setError(null)
    try {
      await onSubmit({
        titulo: form.titulo.trim(),
        descripcion: form.descripcion.trim(),
        requisitos: form.requisitos,
        ubicacion: form.ubicacion,
        modalidad: form.modalidad,
        tipo_empleo: form.tipo_empleo,
        pago: form.pago ? Number(form.pago) : null,
        ...(form.fecha_cierre && { fecha_cierre: form.fecha_cierre }),
        habilidades: form.habilidades.map(({ id_habilidades, nivelRequerido, obligatoria }) => ({ id_habilidades, nivelRequerido, obligatoria })),
      })
    } catch (err) {
      const msg = err.response?.data?.message || 'No se pudo guardar la oferta'
      const detalles = err.response?.data?.errors
      setError(detalles ? `${msg}: ${detalles.join(', ')}` : msg)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <p className="text-sm text-red-700">{error}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Información básica</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="titulo">Título del puesto *</Label>
            <Input id="titulo" placeholder="Ej: Desarrollador Frontend" maxLength={200} value={form.titulo} onChange={set('titulo')} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="descripcion">Descripción del puesto *</Label>
            <Textarea id="descripcion" rows={6} placeholder="Describe el rol y sus responsabilidades..." value={form.descripcion} onChange={set('descripcion')} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="requisitos">Requisitos</Label>
            <Textarea id="requisitos" rows={4} placeholder="Experiencia, formación, certificaciones..." value={form.requisitos} onChange={set('requisitos')} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Ubicación y empleo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="modalidad">Modalidad</Label>
              <select id="modalidad" className={selectClass} value={form.modalidad} onChange={set('modalidad')}>
                {MODALIDADES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="tipo_empleo">Tipo de empleo</Label>
              <select id="tipo_empleo" className={selectClass} value={form.tipo_empleo} onChange={set('tipo_empleo')}>
                {TIPOS_EMPLEO.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ubicacion">Ubicación</Label>
              <Input id="ubicacion" placeholder="Ej: Bogotá, Colombia" maxLength={150} value={form.ubicacion} onChange={set('ubicacion')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fecha_cierre">Fecha de cierre</Label>
              <Input id="fecha_cierre" type="date" value={form.fecha_cierre} onChange={set('fecha_cierre')} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="pago">Salario mensual (COP)</Label>
            <Input id="pago" type="number" min="0" step="1000" placeholder="Ej: 3500000" value={form.pago} onChange={set('pago')} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Habilidades requeridas</CardTitle>
          <p className="text-sm text-slate-500">Se usan para calcular la compatibilidad con cada candidato. Las obligatorias pesan el doble.</p>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
            <div className="sm:col-span-5 space-y-1">
              <Label htmlFor="habilidad">Habilidad</Label>
              <select id="habilidad" className={selectClass} value={seleccion.id} onChange={(e) => setSeleccion((s) => ({ ...s, id: e.target.value }))}>
                <option value="">Selecciona del catálogo...</option>
                {disponibles.map((h) => (
                  <option key={h.id_habilidades} value={h.id_habilidades}>{h.nombre}{h.categoria ? ` · ${h.categoria}` : ''}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-3 space-y-1">
              <Label htmlFor="nivel">Nivel requerido</Label>
              <select id="nivel" className={selectClass} value={seleccion.nivel} onChange={(e) => setSeleccion((s) => ({ ...s, nivel: e.target.value }))}>
                {NIVELES.map((n) => <option key={n.value} value={n.value}>{n.label}</option>)}
              </select>
            </div>
            <label className="sm:col-span-2 flex items-center gap-2 h-10 text-sm text-slate-700">
              <input type="checkbox" checked={seleccion.obligatoria} onChange={(e) => setSeleccion((s) => ({ ...s, obligatoria: e.target.checked }))} />
              Obligatoria
            </label>
            <Button type="button" variant="outline" className="sm:col-span-2" onClick={agregarHabilidad} disabled={!seleccion.id}>
              <Plus className="h-4 w-4 mr-1" /> Agregar
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {form.habilidades.map((h) => (
              <span key={h.id_habilidades} className="px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full flex items-center gap-2">
                {h.nombre} · {NIVELES.find((n) => n.value === h.nivelRequerido)?.label}{h.obligatoria ? ' · obligatoria' : ''}
                <button type="button" aria-label={`Quitar ${h.nombre}`} onClick={() => quitarHabilidad(h.id_habilidades)} className="hover:text-blue-900">
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            {form.habilidades.length === 0 && <p className="text-xs text-slate-400">Aún no agregas habilidades</p>}
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-3">
        <Link href={cancelarHref}>
          <Button type="button" variant="outline">Cancelar</Button>
        </Link>
        <Button type="submit" disabled={enviando}>{enviando ? 'Guardando...' : textoEnviar}</Button>
      </div>
    </form>
  )
}
