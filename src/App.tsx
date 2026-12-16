import { Link, Route, Routes } from 'react-router';
import Inicio from './paginas/Inicio';
import PaginaVehiculo from './paginas/PaginaVehiculo';
import VisorGuia from './paginas/VisorGuia';
import Catalogo from './paginas/Catalogo';

export default function App() {
  return (
    <div className="app">
      <header className="barra">
        <Link to="/" className="marca">
          <span className="marca__logo" aria-hidden="true" />
          <span>Mecánica <b>Paso a Paso</b></span>
        </Link>
        <nav className="barra__nav">
          <Link to="/">Vehículo</Link>
          <Link to="/guias">Guías</Link>
        </nav>
      </header>
      <main className="contenido">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/guias" element={<Catalogo />} />
          <Route path="/v/:vid" element={<PaginaVehiculo />} />
          <Route path="/v/:vid/guia/:gid" element={<VisorGuia />} />
          <Route path="/guia/:gid" element={<VisorGuia />} />
          <Route path="*" element={<p className="vacio">Página no encontrada. <Link to="/">Volver al inicio</Link></p>} />
        </Routes>
      </main>
    </div>
  );
}
