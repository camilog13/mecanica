import { Link } from 'react-router';
import { useApi } from '../api';
import { useTitulo } from '../titulo';
import { MARCA } from '../marca';
import type { ResumenGuia, Vehiculo } from '../tipos';

/** Cómo se investigan, adaptan y revisan las guías. */
export default function Metodo() {
  useTitulo('Cómo hacemos las guías', `De dónde salen los datos de ${MARCA.nombre}, cómo se adapta cada guía a su vehículo y cómo se revisa.`);
  const { datos: vehiculos = [] } = useApi<Vehiculo[]>('/vehiculos');
  const { datos: guias = [] } = useApi<ResumenGuia[]>('/guias');
  const marcas = new Set(vehiculos.map((v) => v.marca)).size;
  return (
    <article className="metodo">
      <header className="metodo__cabeza">
        <h1 className="titulo-pagina">Cómo hacemos las guías</h1>
        <p className="metodo__entrada">
          {MARCA.nombre} reúne {guias.length || 'decenas de'} trabajos de taller para {vehiculos.length || 'cientos de'} modelos de {marcas || 'muchas'} marcas,
          entre autos, camionetas y camiones. Cada guía parte de un procedimiento general y se ajusta al motor, la caja y la carrocería del vehículo que eliges.
        </p>
      </header>

      <section>
        <h2>Una guía, muchos vehículos</h2>
        <p>
          Cambiar la correa de distribución no es lo mismo en un motor con cadena, y un cambio de pastillas traseras no sirve si el auto lleva tambor atrás.
          Por eso cada guía declara a qué vehículos aplica y qué pasos cambian según el motor, la caja o la suspensión. Si un trabajo no corresponde a tu
          vehículo, te lo decimos y te llevamos a la guía que sí sirve.
        </p>
      </section>

      <section>
        <h2>De dónde salen los datos</h2>
        <ul className="lista">
          <li>Manuales de propietario y de servicio publicados por los fabricantes, como Toyota, Hyundai, Kia y Mazda.</li>
          <li>Boletines y guías técnicas de fabricantes de repuestos y equipos, como HELLA, Brembo, VARTA, Bendix, Haldex y Accuride.</li>
          <li>Normas y manuales oficiales, como el manual de frenos de aire del gobierno de Ontario y los criterios de la CVSA para la carrera de los frenos de aire.</li>
        </ul>
        <p>Cada guía muestra al final las fuentes que se consultaron para escribirla.</p>
      </section>

      <section>
        <h2>Cómo leer un torque</h2>
        <dl className="metodo__claves">
          <div><dt>Dato del manual de este vehículo</dt><dd>El valor viene del manual oficial del modelo que elegiste. La fuente aparece en la ficha técnica.</dd></div>
          <div><dt>Valor típico</dt><dd>Es el rango habitual para ese componente. Úsalo como referencia y confírmalo en el manual de servicio antes de apretar.</dd></div>
          <div><dt>Apriete de culata</dt><dd>Se muestra por etapas, con los N·m y los grados exactos de cada una, solo cuando tenemos el dato del manual de ese motor.</dd></div>
        </dl>
      </section>

      <section>
        <h2>Revisión técnica</h2>
        <p>
          Las guías se publican como <b>pendientes de revisión</b> y pasan a <b>verificadas</b> cuando un mecánico las prueba en el taller.
          Nunca publicamos un dato técnico sin fuente: si no lo tenemos confirmado, la guía lo dice y te indica dónde revisarlo.
        </p>
      </section>

      <section>
        <h2>Cuándo dejarlo al especialista</h2>
        <p>
          Los trabajos en sistemas de alto voltaje de híbridos y eléctricos, airbags y frenos de aire de camiones requieren capacitación y equipo
          específico. En esos casos la guía te avisa al inicio.
        </p>
      </section>

      <p><Link className="boton" to="/">Elegir un vehículo</Link></p>
    </article>
  );
}
