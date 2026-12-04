import PaginaLegal from '@/components/landing/PaginaLegal'

export const metadata = { title: 'Términos y condiciones · LinkTin' }

export default function TerminosPage() {
  return (
    <PaginaLegal titulo="Términos y condiciones" actualizado="29 de noviembre de 2026">
      <section>
        <h2>1. Objeto</h2>
        <p>
          LinkTin permite a candidatos mostrar su perfil profesional y postularse a ofertas, y a empresas publicar ofertas
          y contactar a los candidatos compatibles. Al crear una cuenta aceptas estos términos.
        </p>
      </section>
      <section>
        <h2>2. Cuentas</h2>
        <ul>
          <li>Debes registrar información veraz y mantener la confidencialidad de tu contraseña.</li>
          <li>Cada cuenta es de tipo candidato o empresa; las cuentas de administración las asigna el equipo de LinkTin.</li>
          <li>Podemos suspender cuentas que incumplan estos términos; la suspensión cierra la sesión de inmediato.</li>
        </ul>
      </section>
      <section>
        <h2>3. Ofertas y postulaciones</h2>
        <ul>
          <li>Las empresas son responsables del contenido y la veracidad de sus ofertas.</li>
          <li>El porcentaje de compatibilidad y las recomendaciones son orientativos; la decisión final es de cada parte.</li>
          <li>La plataforma puede limitar la cantidad de ofertas activas por empresa y de postulaciones diarias por candidato.</li>
        </ul>
      </section>
      <section>
        <h2>4. Conducta</h2>
        <p>
          No se permite publicar ofertas falsas, suplantar identidades, enviar spam ni contenido ofensivo o acosador.
          Cualquier usuario puede reportar estas conductas y el equipo de administración las revisará.
        </p>
      </section>
      <section>
        <h2>5. Reseñas</h2>
        <p>
          Solo se pueden dejar reseñas en matches aceptados por ambas partes, una por persona y match. Deben basarse en la
          experiencia real del proceso.
        </p>
      </section>
      <section>
        <h2>6. Datos personales</h2>
        <p>
          El tratamiento de tus datos se rige por la <a href="/privacidad" className="text-blue-600">política de privacidad</a>.
        </p>
      </section>
    </PaginaLegal>
  )
}
