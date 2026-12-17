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
          {MARCA.nombre} es una herramienta de consulta para el taller. No te pide crear una cuenta y no guarda información personal tuya.
        </p>
      </header>

      <section>
        <h2>Qué datos usamos</h2>
        <p>
          La app trae adentro las guías, los vehículos y las fichas técnicas. El vehículo, motor y caja que eliges se usan solo en tu teléfono para mostrarte
          los pasos que corresponden, y no se envían a ningún servidor.
        </p>
        <p>
          En la versión web, el servidor que entrega las páginas registra datos técnicos habituales, como la dirección IP y la página visitada, para mantener
          el servicio funcionando y detectar fallas. No los usamos para publicidad ni los vendemos.
        </p>
      </section>

      <section>
        <h2>Qué no hacemos</h2>
        <ul>
          <li>No pedimos nombre, correo, teléfono ni ubicación.</li>
          <li>No usamos la cámara, el micrófono ni tus contactos.</li>
          <li>No mostramos publicidad ni compartimos datos con terceros para fines comerciales.</li>
          <li>No usamos herramientas de seguimiento entre apps o sitios.</li>
        </ul>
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
