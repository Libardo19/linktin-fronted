import Link from 'next/link'

/** Contenedor común para las páginas legales. */
export default function PaginaLegal({ titulo, actualizado, children }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="no-underline text-xl font-extrabold text-slate-900">
            Link<span className="text-blue-600">Tin</span>
          </Link>
          <Link href="/auth/register" className="text-sm text-blue-600">Crear cuenta</Link>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-slate-900">{titulo}</h1>
        <p className="text-sm text-slate-500 mt-1 mb-8">Última actualización: {actualizado}</p>
        <article className="space-y-6 text-slate-700 leading-relaxed [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-slate-900 [&_h2]:mb-2 [&_ul]:list-disc [&_ul]:pl-6 [&_li]:mb-1">
          {children}
        </article>
      </main>
    </div>
  )
}
