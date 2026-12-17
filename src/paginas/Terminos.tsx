import { Link } from 'react-router';
import { useTitulo } from '../titulo';
import { MARCA } from '../marca';
import { PLAN } from '../cuenta/config';

/** Términos de uso: los pide Apple para apps con suscripción. */
export default function Terminos() {
  useTitulo('Términos de uso', `Condiciones para usar ${MARCA.nombre} y sus suscripciones.`);
  return (
    <article className="metodo">
      <header className="metodo__cabeza">
        <h1 className="titulo-pagina">Términos de uso</h1>
        <p className="metodo__entrada">Al usar {MARCA.nombre} aceptas estas condiciones. Están escritas para que se entiendan sin abogado.</p>
      </header>
      <section>
        <h2>Qué es {MARCA.nombre}</h2>
        <p>Es material de apoyo para trabajos de mecánica. Las guías se basan en fuentes publicadas y se revisan, pero no reemplazan el manual de servicio
          del fabricante ni el criterio de un mecánico. Antes de apretar un perno o cargar un fluido, confirma el valor del modelo exacto. Tú decides cómo y
          cuándo hacer cada trabajo y respondes por él.</p>
      </section>
      <section>
        <h2>Cuenta</h2>
        <p>Necesitas una cuenta para abrir las guías completas. Mantén tu contraseña en reserva. Puedes eliminar tu cuenta cuando quieras desde
          Cuenta, en la app.</p>
      </section>
      <section>
        <h2>Plan gratis y {PLAN.nombrePro}</h2>
        <ul>
          <li>El plan gratis permite abrir las guías de {PLAN.limiteGratis} vehículos distintos por mes calendario. Los cupos se renuevan el día 1.</li>
          <li>{PLAN.nombrePro} da acceso a todas las guías mientras la suscripción esté activa.</li>
          <li>La suscripción se cobra a tu cuenta de App Store o Google Play y se renueva sola, salvo que la canceles al menos 24 horas antes del fin del
            período. Se administra y se cancela desde los ajustes de tu tienda.</li>
          <li>Los reembolsos los gestiona la tienda donde compraste, según sus reglas.</li>
        </ul>
      </section>
      <section>
        <h2>Uso permitido</h2>
        <p>Las guías, animaciones y textos son de {MARCA.nombre}. Puedes usarlos en tu trabajo, pero no copiarlos para publicarlos ni venderlos.</p>
      </section>
      <section>
        <h2>Cambios</h2>
        <p>Podemos actualizar estos términos. Si el cambio es importante, lo avisaremos en la app. Revisa también la <Link to="/privacidad">política de privacidad</Link>.</p>
        <p className="metodo__fecha">Vigentes desde el 17 de diciembre de 2026.</p>
      </section>
    </article>
  );
}
