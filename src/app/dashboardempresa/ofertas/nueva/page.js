'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { GlobalNavigation } from '@/components/linktin/Navigation'
import { CompanySidebar } from '@/components/linktin/CompanySidebar'
import OfertaForm from '@/components/empresa/OfertaForm'
import { ofertaService } from '@/services/oferta.service'
import { empresaService } from '@/services/empresa.service'

export default function NuevaOfertaPage() {
  const router = useRouter()
  const [perfil, setPerfil] = useState(null)

  useEffect(() => {
    empresaService.getMiPerfil().then(setPerfil).catch(() => {})
  }, [])

  const crear = async (datos) => {
    const oferta = await ofertaService.create(datos)
    router.push(`/dashboardempresa/ofertas/${oferta.id_ofertas}`)
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <GlobalNavigation activeTab="jobs" type="empresa" />

      <main className="max-w-[1440px] mx-auto px-4 py-6 pt-20">
        <div className="grid grid-cols-12 gap-6">
          <aside className="hidden lg:block lg:col-span-3">
            <CompanySidebar
              companyName={perfil?.nombre || 'Mi Empresa'}
              sector={perfil?.sector?.nombre || 'Sin sector'}
              location={perfil?.ubicacion || 'Colombia'}
              activeJobPosts={0}
              totalCandidates={0}
              newMatches={0}
              profileCompletion={perfil?.descripcion ? 85 : 45}
            />
          </aside>

          <div className="col-span-12 lg:col-span-9 space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Publicar nueva oferta</h1>
              <p className="text-sm text-slate-500 mt-1">Crea una oferta de trabajo para atraer candidatos compatibles</p>
            </div>
            <OfertaForm onSubmit={crear} />
          </div>
        </div>
      </main>
    </div>
  )
}
