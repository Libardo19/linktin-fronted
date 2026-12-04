'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { GlobalNavigation } from '@/components/linktin/Navigation'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import OfertaForm, { ofertaAFormulario } from '@/components/empresa/OfertaForm'
import { empresaService } from '@/services/empresa.service'
import { ofertaService } from '@/services/oferta.service'

export default function EditarOfertaPage() {
  const { id_oferta } = useParams()
  const router = useRouter()
  const [oferta, setOferta] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    Promise.all([ofertaService.getById(id_oferta), empresaService.getMiPerfil()])
      .then(([detalle, empresa]) => {
        if (detalle.perfil_empresa?.id_empresas !== empresa.id_empresas) {
          setError('Esta oferta no pertenece a tu empresa.')
          return
        }
        setOferta(detalle)
      })
      .catch((err) => setError(err.response?.status === 404 ? 'La oferta no existe' : 'No se pudo cargar la oferta'))
  }, [id_oferta])

  const guardar = async (datos) => {
    // La fecha de cierre solo se envía si cambió (el backend exige que sea futura)
    const original = oferta.fecha_cierre ? oferta.fecha_cierre.slice(0, 10) : undefined
    if (datos.fecha_cierre === original) delete datos.fecha_cierre
    await ofertaService.update(id_oferta, datos)
    router.push('/dashboardempresa/ofertas')
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <GlobalNavigation activeTab="jobs" type="empresa" />
      <main className="max-w-[900px] mx-auto px-4 py-6 pt-20 space-y-6">
        <Link href={`/dashboardempresa/ofertas/${id_oferta}`} className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900">
          <ArrowLeft className="h-4 w-4" /> Volver a la oferta
        </Link>
        <h1 className="text-2xl font-bold text-slate-900">Editar oferta</h1>

        {error && (
          <Card>
            <CardContent className="p-8 text-center space-y-3">
              <p className="text-red-600">{error}</p>
              <Link href="/dashboardempresa/ofertas"><Button variant="outline">Ir a mis ofertas</Button></Link>
            </CardContent>
          </Card>
        )}
        {!oferta && !error && (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
          </div>
        )}
        {oferta && (
          <OfertaForm
            inicial={ofertaAFormulario(oferta)}
            onSubmit={guardar}
            textoEnviar="Guardar cambios"
            cancelarHref={`/dashboardempresa/ofertas/${id_oferta}`}
          />
        )}
      </main>
    </div>
  )
}
