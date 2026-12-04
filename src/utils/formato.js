// Etiquetas legibles para los valores internos que devuelve el backend

const MODALIDAD = { remoto: 'Remoto', presencial: 'Presencial', hibrido: 'Híbrido' }
const TIPO_EMPLEO = {
  tiempo_completo: 'Tiempo completo',
  medio_tiempo: 'Medio tiempo',
  contrato: 'Por contrato',
  practicas: 'Prácticas',
  freelance: 'Freelance',
}
const NIVEL = { basico: 'Básico', intermedio: 'Intermedio', avanzado: 'Avanzado' }
const ESTADO_OFERTA = { activa: 'Activa', pausada: 'Pausada', cerrada: 'Cerrada' }
const ESTADO_MATCH = { pendiente: 'Pendiente', aceptado: 'Aceptado', rechazado: 'Rechazado' }

export const modalidad = (v) => MODALIDAD[v] || v || '—'
export const tipoEmpleo = (v) => TIPO_EMPLEO[v] || v || '—'
export const nivel = (v) => NIVEL[v] || v || '—'
export const estadoOferta = (v) => ESTADO_OFERTA[v] || v || '—'
export const estadoMatch = (v) => ESTADO_MATCH[v] || v || '—'

export const pago = (v) =>
  v === null || v === undefined || v === ''
    ? 'A convenir'
    : new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(Number(v))

export const fecha = (v) =>
  v ? new Date(v).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'

export const nombreCandidato = (perfil) =>
  [perfil?.nombres, perfil?.apellidos].filter(Boolean).join(' ').trim() || 'Candidato sin nombre'

/** Estado del match visto por el candidato. */
export const estadoPostulacion = (m) => {
  if (m.estadoUsuario === 'rechazado') return { texto: 'Retirada', variante: 'secondary' }
  if (m.estadoEmpresa === 'aceptado') return { texto: 'Match confirmado', variante: 'success' }
  if (m.estadoEmpresa === 'rechazado') return { texto: 'No seleccionado', variante: 'destructive' }
  return { texto: 'En revisión', variante: 'warning' }
}
