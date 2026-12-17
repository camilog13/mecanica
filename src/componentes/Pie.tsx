import { Link } from 'react-router';
import Marca from './Marca';
import { MARCA } from '../marca';

/** Pie de página con la marca, la navegación y el aviso de uso responsable. */
export default function Pie() {
  return (
    <footer className="pie-sitio">
      <div className="pie-sitio__dentro">
        <div className="pie-sitio__marca">
          <Marca tam={36} />
          <div>
            <p className="pie-sitio__nombre">{MARCA.nombre}</p>
            <p className="pie-sitio__lema">{MARCA.lema}</p>
          </div>
        </div>
        <nav className="pie-sitio__nav" aria-label="Pie de página">
          <Link to="/">Vehículos</Link>
          <Link to="/?tipo=camion">Camiones</Link>
          <Link to="/guias">Todas las guías</Link>
          <Link to="/metodo">Cómo hacemos las guías</Link>
          <Link to="/privacidad">Privacidad</Link>
          <Link to="/terminos">Términos</Link>
        </nav>
        <p className="pie-sitio__aviso">
          Las guías son material de apoyo para el taller. Antes de apretar un perno o cargar un fluido, confirma el valor en el manual de servicio
          de tu modelo. Trabaja con el vehículo sobre caballetes y con el equipo de protección adecuado.
        </p>
        <p className="pie-sitio__legal">© {new Date().getFullYear()} {MARCA.nombre}. Hecho en Chile.</p>
      </div>
    </footer>
  );
}
