import { NextResponse } from 'next/server'

// Panel al que pertenece cada tipo de usuario
const PANEL = {
  candidato: '/dashboardcandidato',
  empresa: '/dashboardempresa',
  admin: '/dashboardadmin',
}

/**
 * Lee el payload del JWT de la cookie sin verificar la firma: sirve solo para enrutar.
 * La autorización real la hace el backend en cada petición (firma, expiración, usuario activo y rol).
 */
function leerSesion(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(atob(base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')))
    if (!payload?.tipo || (payload.exp && payload.exp * 1000 < Date.now())) return null
    return payload
  } catch {
    return null
  }
}

export function proxy(request) {
  const { pathname, search } = request.nextUrl
  const token = request.cookies.get('linktin_token')?.value
  const sesion = token ? leerSesion(token) : null
  const panelPedido = Object.values(PANEL).find((p) => pathname === p || pathname.startsWith(`${p}/`))

  // Paneles: requieren sesión y el rol correspondiente
  if (panelPedido) {
    if (!sesion) {
      const login = new URL('/auth/login', request.url)
      login.searchParams.set('next', pathname + search)
      const res = NextResponse.redirect(login)
      if (token) res.cookies.delete('linktin_token')
      return res
    }
    const propio = PANEL[sesion.tipo]
    if (propio && panelPedido !== propio) return NextResponse.redirect(new URL(propio, request.url))
    return NextResponse.next()
  }

  // Login y registro: si ya hay sesión, ir directo al panel
  if (sesion && pathname.startsWith('/auth/') && PANEL[sesion.tipo]) {
    return NextResponse.redirect(new URL(PANEL[sesion.tipo], request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboardcandidato/:path*', '/dashboardempresa/:path*', '/dashboardadmin/:path*', '/auth/:path*'],
}
