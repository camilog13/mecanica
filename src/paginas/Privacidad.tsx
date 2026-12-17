import { useTitulo } from '../titulo';
import { MARCA } from '../marca';

/** Política de privacidad: la piden App Store y Google Play, y sirve igual para la web. */
export default function Privacidad() {
  useTitulo('Política de privacidad', `Qué datos usa ${MARCA.nombre} y cuáles no.`);
  return (
    <article className="metodo">
      <header className="metodo__cabeza">
        <h1 className="titulo-pagina">Política de privacidad</h1>
        <p className="metodo__entrada">
          {MARCA.nombre} pide solo los datos necesarios para tu cuenta y tu plan. No mostramos publicidad ni vendemos datos.
        </p>
      </header>

      <section>
        <h2>Qué datos guardamos</h2>
        <ul>
          <li><b>Cuenta:</b> tu nombre, tu correo y tu contraseña cifrada, para que puedas iniciar sesión.</li>
          <li><b>Plan:</b> los vehículos que usaste cada mes en el plan gratis y si tienes una suscripción activa, con su fecha de renovación.</li>
          <li><b>En tu equipo:</b> tus ajustes y los vehículos vistos hace poco. Esto no sale de tu teléfono y lo puedes borrar desde la app.</li>
        </ul>
        <p>
          En la versión web, el servidor registra datos técnicos habituales, como la dirección IP y la página visitada, para mantener el servicio y detectar fallas.
        </p>
      </section>

      <section>
        <h2>Quién nos ayuda a tratarlos</h2>
        <ul>
          <li><b>Supabase</b> guarda las cuentas y el estado del plan.</li>
          <li><b>RevenueCat</b> recibe la confirmación de compra de la tienda y nos avisa si la suscripción está activa. No recibe datos de tu tarjeta.</li>
          <li><b>Apple y Google</b> procesan el pago de la suscripción con sus propias políticas.</li>
        </ul>
        <p>No usamos herramientas de seguimiento entre apps o sitios, ni compartimos datos con fines publicitarios. No usamos la cámara, el micrófono, los contactos ni tu ubicación.</p>
      </section>

      <section>
        <h2>Tus derechos</h2>
        <p>Puedes ver y corregir tus datos en Cuenta, y eliminar tu cuenta con todos sus datos desde la misma pantalla. El borrado es inmediato y definitivo.</p>
      </section>

      <section>
        <h2>Enlaces a otros sitios</h2>
        <p>
          Cada guía cita sus fuentes, como manuales de fabricantes. Si abres uno de esos enlaces, sales de {MARCA.nombre} y se aplica la política de ese sitio.
        </p>
      </section>

      <section>
        <h2>Cambios y contacto</h2>
        <p>
          Si esta política cambia, publicaremos la versión nueva en esta misma página con su fecha. Para consultas sobre privacidad, usa el correo de contacto
          que aparece en la ficha de {MARCA.nombre} en App Store o Google Play.
        </p>
        <p className="metodo__fecha">Vigente desde el 17 de diciembre de 2026.</p>
      </section>
    </article>
  );
}
