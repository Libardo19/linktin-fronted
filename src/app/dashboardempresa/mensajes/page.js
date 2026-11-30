import { Suspense } from 'react'
import ChatPage from '@/components/chat/ChatPage'

// useSearchParams (apertura directa con ?userId=) requiere un límite de Suspense
export default function MensajesEmpresaPage() {
  return (
    <Suspense fallback={null}>
      <ChatPage tipo="empresa" />
    </Suspense>
  )
}
