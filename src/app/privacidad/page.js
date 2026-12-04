import PaginaLegal from '@/components/landing/PaginaLegal'

export const metadata = { title: 'Política de privacidad · LinkTin' }

export default function PrivacidadPage() {
  return (
    <PaginaLegal titulo="Política de privacidad" actualizado="29 de noviembre de 2026">
      <section>
        <h2>1. Responsable</h2>
        <p>
          LinkTin es una plataforma que conecta candidatos con empresas. Tratamos los datos personales conforme a la
          Ley 1581 de 2012 y el Decreto 1377 de 2013 de Colombia sobre protección de datos personales.
        </p>
      </section>
      <section>
        <h2>2. Datos que recopilamos</h2>
        <ul>
          <li>Cuenta: correo electrónico y contraseña (guardada cifrada, nunca en texto plano).</li>
          <li>Perfil de candidato: nombres, ubicación, biografía, habilidades, experiencia, educación, enlaces, foto y hoja de vida.</li>
          <li>Perfil de empresa: nombre, sector, ubicación, sitio web, descripción y logo.</li>
          <li>Actividad: postulaciones, ofertas descartadas, mensajes, reseñas, reportes y notificaciones.</li>
        </ul>
      </section>
      <section>
        <h2>3. Para qué los usamos</h2>
        <ul>
          <li>Calcular la compatibilidad entre candidatos y ofertas a partir de sus habilidades.</li>
          <li>Generar recomendaciones de ofertas: el perfil del candidato y las ofertas activas se envían a un proveedor de inteligencia artificial (OpenRouter) solo para producir la recomendación.</li>
          <li>Permitir la comunicación entre candidatos y empresas cuando ambos aceptaron el match.</li>
          <li>Moderar la plataforma y atender reportes.</li>
        </ul>
      </section>
      <section>
        <h2>4. Quién ve tus datos</h2>
        <p>
          Una empresa solo ve tu perfil completo y tu hoja de vida cuando te postulas a una de sus ofertas. Los mensajes
          solo los ven los participantes de la conversación. Los administradores pueden consultar la información para
          moderar la plataforma.
        </p>
      </section>
      <section>
        <h2>5. Tus derechos</h2>
        <p>
          Puedes conocer, actualizar y rectificar tus datos desde tu perfil, y solicitar su eliminación o revocar la
          autorización de tratamiento escribiendo al equipo de LinkTin a través de los canales de soporte de la plataforma.
        </p>
      </section>
      <section>
        <h2>6. Seguridad</h2>
        <p>
          Las contraseñas se almacenan con hash bcrypt, las sesiones usan tokens firmados con vencimiento y las hojas de
          vida se guardan en un almacenamiento privado al que solo se accede con enlaces temporales.
        </p>
      </section>
    </PaginaLegal>
  )
}
