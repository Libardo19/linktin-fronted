import { Suspense } from 'react'
import ChatPage from '@/components/chat/ChatPage'

// useSearchParams (apertura directa con ?userId=) requiere un límite de Suspense
export default function MensajesCandidatoPage() {
  return (
    <Suspense fallback={null}>
      <ChatPage tipo="candidato" />
    </Suspense>
  )
}
