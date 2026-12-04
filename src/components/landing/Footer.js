    import Link from 'next/link'

    // Solo enlaces con destino real
    const links = {
    PRODUCTO: [
        { label: 'Cómo funciona', href: '/#como-funciona' },
        { label: 'La plataforma', href: '/#plataforma' },
    ],
    CUENTA: [
        { label: 'Para candidatos', href: '/auth/register?tipo=candidato' },
        { label: 'Para empresas', href: '/auth/register?tipo=empresa' },
        { label: 'Iniciar sesión', href: '/auth/login' },
    ],
    LEGAL: [
        { label: 'Privacidad', href: '/privacidad' },
        { label: 'Términos', href: '/terminos' },
    ],
    }

    export default function Footer() {
    return (
        <footer className="bg-[#060D18] border-t border-white/[0.06] px-12 py-16">
        <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-12 mb-14">
            <div>
                <h1 className="text-2xl font-bold text-white font-sora mb-3">
                Link<span className="text-blue-500">Tin</span>
                </h1>
                <p className="text-sm text-slate-500 leading-relaxed max-w-60 mb-5">
                Redefiniendo la forma en que el talento preparado y las empresas encuentran excelencia.
                </p>
            </div>

            {Object.entries(links).map(([section, items]) => (
                <div key={section}>
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider font-sans mb-4">
                    {section}
                </h3>
                {items.map((item) => (
                    <Link key={item.label} href={item.href} className="block text-sm text-slate-500 no-underline mb-2.5 hover:text-slate-400 transition">
                    {item.label}
                    </Link>
                ))}
                </div>
            ))}
            </div>

            <div className="flex items-center justify-between pt-6 border-t border-white/[0.05]">
            <span className="text-xs text-slate-600">© {new Date().getFullYear()} LinkTin. Todos los derechos reservados.</span>
            <div className="flex gap-5">
                <Link href="/privacidad" className="text-xs text-slate-600 no-underline hover:text-slate-400 transition">Política de privacidad</Link>
                <Link href="/terminos" className="text-xs text-slate-600 no-underline hover:text-slate-400 transition">Términos y condiciones</Link>
            </div>
            </div>
        </div>
        </footer>
    )
    }