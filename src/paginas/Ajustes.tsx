// Ajustes de la app, guardados en el equipo.
import { cambiarAjuste, useAjustes, type Ajustes as TAjustes } from '../ajustes';
import { useTitulo } from '../titulo';

function Opciones<K extends keyof TAjustes>({ k, titulo, ayuda, opciones }: { k: K; titulo: string; ayuda?: string; opciones: [TAjustes[K], string][] }) {
  const a = useAjustes();
  return (
    <fieldset className="ajuste">
      <legend>{titulo}</legend>
      {ayuda && <p className="ajuste__ayuda">{ayuda}</p>}
      <div className="conmutador" role="radiogroup">
        {opciones.map(([valor, texto]) => (
          <button key={String(valor)} type="button" role="radio" aria-checked={a[k] === valor} className={a[k] === valor ? 'activo' : ''} onClick={() => cambiarAjuste(k, valor)}>{texto}</button>
        ))}
      </div>
    </fieldset>
  );
}

export default function Ajustes() {
  useTitulo('Ajustes');
  return (
    <div className="cuenta">
      <h1 className="titulo-pagina">Ajustes</h1>
      <Opciones k="torque" titulo="Unidades de torque" ayuda="Las guías usan N·m. Puedes ver también el equivalente en lb·pie, como marcan muchas llaves de torque."
        opciones={[['nm', 'Solo N·m'], ['ambos', 'N·m y lb·pie']]} />
      <Opciones k="segundosAuto" titulo="Velocidad del modo automático" ayuda="Tiempo de cada paso en pantalla: lenta 14 segundos, normal 9 y rápida 6."
        opciones={[[14, 'Lenta'], [9, 'Normal'], [6, 'Rápida']]} />
      <Opciones k="texto" titulo="Tamaño del texto" ayuda="El texto grande se lee mejor con el teléfono apoyado lejos, por ejemplo sobre el motor."
        opciones={[['normal', 'Normal'], ['grande', 'Grande']]} />
      <Opciones k="recordarVehiculo" titulo="Recordar mi último vehículo" ayuda="Muestra los vehículos que abriste hace poco en Inicio y en Mis vehículos. Se guardan solo en este equipo."
        opciones={[[true, 'Sí'], [false, 'No']]} />
    </div>
  );
}
