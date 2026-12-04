import RoleGuard from '@/components/auth/RoleGuard'

// Solo usuarios con rol "empresa" ven este panel (proxy.js redirige antes; RoleGuard confirma con el backend)
export default function DashboardEmpresaLayout({ children }) {
  return <RoleGuard rol="empresa">{children}</RoleGuard>
}
