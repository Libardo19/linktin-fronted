import RoleGuard from '@/components/auth/RoleGuard'

// Solo usuarios con rol "candidato" ven este panel (proxy.js redirige antes; RoleGuard confirma con el backend)
export default function DashboardCandidatoLayout({ children }) {
  return <RoleGuard rol="candidato">{children}</RoleGuard>
}
