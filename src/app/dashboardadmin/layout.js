import RoleGuard from '@/components/auth/RoleGuard'

// Solo usuarios con rol "admin" ven este panel (proxy.js redirige antes; RoleGuard confirma con el backend)
export default function DashboardAdminLayout({ children }) {
  return <RoleGuard rol="admin">{children}</RoleGuard>
}
