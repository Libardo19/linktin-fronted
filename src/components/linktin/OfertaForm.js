'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { GlobalNavigation } from '@/components/linktin/Navigation'
import { CompanySidebar } from '@/components/linktin/CompanySidebar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Label } from '@/components/ui/Label'
import { Plus, X, Rocket, Save } from 'lucide-react'
import Link from 'next/link'
import { ofertaService } from '@/services/oferta.service'
import { empresaService } from '@/services/empresa.service'
import { habilidadService } from '@/services/habilidades.service'

export default function OfertaForm({ ofertaId }) {
  const router = useRouter()
  const editando = ofertaId !== undefined
  const [perfil, setPerfil] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [cargandoOferta, setCargandoOferta] = useState(editando)
  const [ofertaCargada, setOfertaCargada] = useState(!editando)
  const [form, setForm] = useState({
    titulo: '',
    descripcion: '',
    requisitos: '',
    ubicacion: '',
    modalidad: 'remoto',
    tipo_empleo: 'tiempo_completo',
    salario_min: '',
    salario_max: '',
    skills: [],
  })
  const [skillInput, setSkillInput] = useState('')
  const [catalogo, setCatalogo] = useState(null)
  const [errorCatalogo, setErrorCatalogo] = useState(false)
  const [errorHabilidad, setErrorHabilidad] = useState('')

  useEffect(() => {
    const perfilEmpresa = empresaService.getMiPerfil()
    perfilEmpresa.then(setPerfil).catch(() => {})
    if (editando) {
      Promise.all([perfilEmpresa, ofertaService.getById(ofertaId)])
        .then(([empresa, oferta]) => {
          if (oferta.perfil_empresa?.id_empresas !== empresa.id_empresas) {
            setError('Esta oferta no pertenece a tu empresa.')
            return
          }
          setForm({
            titulo: oferta.titulo,
            descripcion: oferta.descripcion,
            requisitos: oferta.requisitos ?? '',
            ubicacion: oferta.direccion ?? '',
            modalidad: oferta.modalidad,
            tipo_empleo: oferta.tipo_empleo ?? '',
            salario_min: oferta.pago ?? '',
            salario_max: '',
            skills: oferta.habilidades_ofertas.map(({ habilidad, nivelRequerido, obligatoria }) => ({
              ...habilidad, nivelRequerido, obligatoria,
            })),
          })
          setOfertaCargada(true)
        })
        .catch(() => setError('No se pudo cargar la oferta para editarla.'))
        .finally(() => setCargandoOferta(false))
    }
    habilidadService.getAll()
      .then(setCatalogo)
      .catch(() => setErrorCatalogo(true))
  }, [editando, ofertaId])

  const addSkill = () => {
    const nombre = skillInput.trim().toLowerCase()
    if (!nombre) return
    const skill = catalogo?.find((item) => item.nombre.toLowerCase() === nombre)
    if (!skill) {
      setErrorHabilidad('Elige una habilidad del catálogo.')
      return
    }
    if (!form.skills.some((item) => item.id_habilidades === skill.id_habilidades)) {
      setForm((actual) => ({ ...actual, skills: [...actual.skills, { ...skill, nivelRequerido: 'intermedio', obligatoria: true }] }))
    }
    setSkillInput('')
    setErrorHabilidad('')
  }

  const removeSkill = (id) => {
    setForm((actual) => ({ ...actual, skills: actual.skills.filter((skill) => skill.id_habilidades !== id) }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!ofertaCargada || submitting) return
    if (!form.titulo || !form.descripcion) {
      setError('Por favor completa los campos requeridos')
      return
    }
    if (skillInput.trim()) {
      setErrorHabilidad('Agrega la habilidad con el botón + o borra el texto para continuar.')
      document.getElementById('oferta-habilidad')?.focus()
      return
    }

    setSubmitting(true)
    setError(null)

    try {
      const data = {
        titulo: form.titulo,
        descripcion: form.descripcion,
        requisitos: form.requisitos,
        ubicacion: form.ubicacion,
        modalidad: form.modalidad,
        tipo_empleo: form.tipo_empleo,
        habilidades: form.skills.map(({ id_habilidades, nivelRequerido, obligatoria }) => ({
          id_habilidades, nivelRequerido, obligatoria,
        })),
        pago: form.salario_min === '' && form.salario_max === ''
          ? null
          : Number(form.salario_min === '' ? form.salario_max : form.salario_min),
      }
      if (editando) await ofertaService.update(ofertaId, data)
      else await ofertaService.create(data)
      router.push('/dashboardempresa/ofertas')
    } catch (err) {
      const msg = err.response?.data?.message || 'No se pudo guardar la oferta'
      const detalles = err.response?.data?.errors
      setError(detalles ? `${msg}: ${detalles.join(', ')}` : msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <GlobalNavigation activeTab="jobs" type="empresa" />
      
      <main className="max-w-[1440px] mx-auto px-4 py-6 pt-20">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Sidebar */}
          <aside className="hidden lg:col-span-3 lg:block">
            <CompanySidebar
              companyName={perfil?.nombre || 'Mi Empresa'}
              sector={perfil?.sector?.nombre || perfil?.industria || 'Tecnología'}
              location={perfil?.ubicacion || 'Colombia'}
              activeJobPosts={perfil?.ofertas?.length || 0}
              totalCandidates={0}
              newMatches={0}
              profileCompletion={perfil?.biografia ? 85 : 45}
            />
          </aside>

          {/* Main Content */}
          <div className="min-w-0 space-y-6 lg:col-span-9">
            {/* Header */}
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{editando ? 'Editar oferta' : 'Publicar Nueva Oferta'}</h1>
            </div>

            {error && (
              <Card className="border-red-200 bg-red-50">
                <CardContent className="p-4">
                  <p className="text-sm text-red-700">{error}</p>
                </CardContent>
              </Card>
            )}

            {cargandoOferta && <p role="status">Cargando oferta…</p>}
            {!cargandoOferta && !ofertaCargada && <Link href="/dashboardempresa/ofertas">Volver a mis ofertas</Link>}
            {ofertaCargada && <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Información Básica</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Título del Puesto *</Label>
                    <Input
                      id="title"
                      placeholder="Ej: Desarrollador Frontend"
                      value={form.titulo}
                      onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Descripción del Puesto *</Label>
                    <Textarea
                      id="description"
                      placeholder="Describe el rol, responsabilidades y requisitos..."
                      rows={6}
                      value={form.descripcion}
                      onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="requirements">Requisitos</Label>
                    <Textarea
                      id="requirements"
                      placeholder="Enumera las habilidades y cualificaciones requeridas..."
                      rows={4}
                      value={form.requisitos}
                      onChange={(e) => setForm({ ...form, requisitos: e.target.value })}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Location & Type */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Ubicación y Empleo</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Tipo de Ubicación</Label>
                      <select
                        className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={form.modalidad}
                        onChange={(e) => setForm({ ...form, modalidad: e.target.value })}
                      >
                        <option value="remoto">Remoto</option>
                        <option value="presencial">Presencial</option>
                        <option value="hibrido">Híbrido</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label>Tipo de Empleo</Label>
                      <select
                        className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={form.tipo_empleo}
                        onChange={(e) => setForm({ ...form, tipo_empleo: e.target.value })}
                      >
                        <option value="">Sin especificar</option>
                        <option value="tiempo_completo">Tiempo completo</option>
                        <option value="medio_tiempo">Medio tiempo</option>
                        <option value="contrato">Contrato</option>
                        <option value="practicas">Prácticas</option>
                        <option value="freelance">Freelance</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Ubicación</Label>
                    <Input
                      placeholder="Ej: Bogotá, Colombia"
                      value={form.ubicacion}
                      onChange={(e) => setForm({ ...form, ubicacion: e.target.value })}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Salary */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Rango Salarial</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Salario Mínimo</Label>
                      <Input
                        type="number"
                        min="0.01"
                        step="0.01"
                        placeholder="$0"
                        value={form.salario_min}
                        onChange={(e) => setForm({ ...form, salario_min: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Salario Máximo</Label>
                      <Input
                        type="number"
                        min="0.01"
                        step="0.01"
                        placeholder="$0"
                        value={form.salario_max}
                        onChange={(e) => setForm({ ...form, salario_max: e.target.value })}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Skills */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Habilidades Requeridas</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <Input
                        id="oferta-habilidad"
                        placeholder="Agregar habilidad..."
                        aria-label="Buscar una habilidad del catálogo"
                        aria-invalid={Boolean(errorHabilidad)}
                        list="catalogo-habilidades"
                        disabled={!catalogo}
                        value={skillInput}
                        onChange={(e) => {
                          setSkillInput(e.target.value)
                          setErrorHabilidad('')
                        }}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                      />
                      <Button type="button" variant="outline" onClick={addSkill} disabled={!catalogo} aria-label="Agregar habilidad">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <datalist id="catalogo-habilidades">
                      {catalogo?.map((skill) => <option key={skill.id_habilidades} value={skill.nombre} />)}
                    </datalist>
                    {errorCatalogo && <p role="alert" className="text-sm text-red-700">No se pudo cargar el catálogo. Recarga la página para intentarlo de nuevo.</p>}
                    {errorHabilidad && <p role="alert" className="text-sm text-red-700">{errorHabilidad}</p>}
                    <div className="flex flex-wrap gap-2 mt-3">
                      {form.skills.map((skill) => (
                        <span
                          key={skill.id_habilidades}
                          className="px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full flex items-center gap-2"
                        >
                          {skill.nombre}
                          <button type="button" onClick={() => removeSkill(skill.id_habilidades)} aria-label={`Quitar ${skill.nombre}`} className="hover:text-blue-900">
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                      {form.skills.length === 0 && (
                        <p className="text-xs text-slate-400">Aún no hay habilidades</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3">
                <Link href="/dashboardempresa/ofertas">
                  <Button type="button" variant="outline">Cancelar</Button>
                </Link>
                <Button type="submit" disabled={submitting}>
                  {submitting ? (
                    'Creando...'
                  ) : (
                    <>
                      {editando ? <Save className="h-4 w-4 mr-2" /> : <Rocket className="h-4 w-4 mr-2" />}
                      {editando ? 'Guardar cambios' : 'Publicar Oferta'}
                    </>
                  )}
                </Button>
              </div>
            </form>}
          </div>
        </div>
      </main>
    </div>
  )
}
