import { NextResponse } from 'next/server'

const dashboards = new Map([
  ['candidato', '/dashboardcandidato'],
  ['empresa', '/dashboardempresa'],
  ['admin', '/dashboardadmin'],
])

export async function proxy(request) {
  const login = new URL('/auth/login', request.url)
  login.searchParams.set('next', request.nextUrl.pathname + request.nextUrl.search)
  const token = request.cookies.get('linktin_token')?.value
  if (!token) return NextResponse.redirect(login)

  try {
    const api = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
    const session = await fetch(new URL('/api/auth/me', api), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    })

    if (session.status === 401 || session.status === 403) {
      const response = NextResponse.redirect(login)
      response.cookies.delete('linktin_token')
      return response
    }
    if (!session.ok) throw new Error('No se pudo comprobar la sesión')

    const { data } = await session.json()
    const dashboard = dashboards.get(data?.tipo)
    if (!dashboard) return new NextResponse('Acceso denegado', { status: 403 })
    const panel = `/${request.nextUrl.pathname.split('/')[1]}`
    if (panel !== dashboard) return NextResponse.redirect(new URL(dashboard, request.url))

    return NextResponse.next({ headers: { 'Cache-Control': 'private, no-store' } })
  } catch {
    return new NextResponse('No se pudo comprobar la sesión. Intenta de nuevo en un momento.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
    })
  }
}

export const config = {
  matcher: ['/dashboardcandidato/:path*', '/dashboardempresa/:path*', '/dashboardadmin/:path*'],
}
