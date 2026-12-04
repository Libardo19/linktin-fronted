'use client'

import { useState, useEffect } from 'react'
import { GlobalNavigation } from '@/components/linktin/Navigation'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Save, RefreshCw, Settings } from 'lucide-react'
import { adminService } from '@/services/admin.service'

const DESCRIPCION_SECCION = {
  Plataforma: 'Configuración general del sitio',
  'Límites del sistema': 'Restricciones que el backend aplica a empresas y candidatos',
}

export default function ConfigPage() {
  const [campos, setCampos] = useState([])
  const [valores, setValores] = useState({})
  const [guardados, setGuardados] = useState({})
  const [cargando, setCargando] = useState(true)
  const [ocupado, setOcupado] = useState(false)
  const [aviso, setAviso] = useState(null)

  const aplicar = (data) => {
    setCampos(data.campos)
    setValores(data.valores)
    setGuardados(data.valores)
  }

  useEffect(() => {
    adminService.getConfig()
      .then(aplicar)
      .catch((err) => setAviso({ tipo: 'error', texto: err.response?.data?.message || 'No se pudo cargar la configuración' }))
      .finally(() => setCargando(false))
  }, [])

  const cambios = Object.fromEntries(Object.entries(valores).filter(([k, v]) => v !== guardados[k]))
  const hayCambios = Object.keys(cambios).length > 0

  const guardar = async () => {
    setOcupado(true)
    setAviso(null)
    try {
      aplicar(await adminService.guardarConfig(cambios))
      setAviso({ tipo: 'ok', texto: 'Configuración guardada' })
    } catch (err) {
      setAviso({ tipo: 'error', texto: err.response?.data?.message || 'No se pudo guardar' })
    } finally {
      setOcupado(false)
    }
  }

  const restaurar = async () => {
    if (!window.confirm('¿Restaurar todos los valores por defecto?')) return
    setOcupado(true)
    setAviso(null)
    try {
      aplicar(await adminService.restaurarConfig())
      setAviso({ tipo: 'ok', texto: 'Valores por defecto restaurados' })
    } catch (err) {
      setAviso({ tipo: 'error', texto: err.response?.data?.message || 'No se pudo restaurar' })
    } finally {
      setOcupado(false)
    }
  }

  const secciones = campos.reduce((acc, c) => ({ ...acc, [c.seccion]: [...(acc[c.seccion] || []), c] }), {})

  const control = (c) => {
    if (c.tipo === 'booleano') {
      return (
        <select
          id={c.clave}
          value={String(valores[c.clave])}
          onChange={(e) => setValores((v) => ({ ...v, [c.clave]: e.target.value === 'true' }))}
          className="mt-1 flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="false">Desactivado</option>
          <option value="true">Activado</option>
        </select>
      )
    }
    if (c.tipo === 'numero') {
      return (
        <Input
          id={c.clave}
          type="number"
          min="1"
          className="mt-1"
          value={valores[c.clave] ?? ''}
          onChange={(e) => setValores((v) => ({ ...v, [c.clave]: e.target.value === '' ? '' : Number(e.target.value) }))}
        />
      )
    }
    return (
      <Input id={c.clave} className="mt-1" maxLength={60} value={valores[c.clave] ?? ''} onChange={(e) => setValores((v) => ({ ...v, [c.clave]: e.target.value }))} />
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <GlobalNavigation activeTab="config" type="admin" />

      <main className="max-w-[800px] mx-auto px-4 py-6 pt-20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Configuración</h1>
            <p className="text-sm text-slate-500">Valores guardados en la base de datos y aplicados por el backend</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={restaurar} disabled={ocupado || cargando}>
              <RefreshCw className="h-4 w-4 mr-1" />
              Restaurar
            </Button>
            <Button size="sm" onClick={guardar} disabled={ocupado || !hayCambios}>
              <Save className="h-4 w-4 mr-1" />
              {ocupado ? 'Guardando...' : 'Guardar'}
            </Button>
          </div>
        </div>

        {aviso && (
          <div className={`mb-4 p-3 rounded-lg text-sm border ${aviso.tipo === 'ok' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
            {aviso.texto}
          </div>
        )}

        {cargando ? (
          <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
        ) : (
          <div className="space-y-6">
            {Object.entries(secciones).map(([titulo, lista]) => (
              <Card key={titulo}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Settings className="h-5 w-5 text-slate-400" />
                    {titulo}
                  </CardTitle>
                  <CardDescription>{DESCRIPCION_SECCION[titulo]}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {lista.map((c) => (
                    <div key={c.clave}>
                      <Label htmlFor={c.clave} className="text-sm font-medium text-slate-700">{c.etiqueta}</Label>
                      {control(c)}
                      <p className="text-xs text-slate-400 mt-1">
                        {c.ayuda ? `${c.ayuda} ` : ''}Por defecto: {String(c.defecto === true ? 'Activado' : c.defecto === false ? 'Desactivado' : c.defecto)}
                      </p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
