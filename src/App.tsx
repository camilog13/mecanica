import { Link, NavLink, Route, Routes, useLocation } from 'react-router';
import { useEffect } from 'react';
import Inicio from './paginas/Inicio';
import PaginaVehiculo from './paginas/PaginaVehiculo';
import VisorGuia from './paginas/VisorGuia';
import Catalogo from './paginas/Catalogo';
import Marca from './componentes/Marca';
import { BotonInstalar } from './componentes/Instalar';

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className="app">
      <header className="barra">
        <Link to="/" className="logo" aria-label="Paso a Paso, inicio">
          <Marca />
          <span className="logo__texto">Paso a Paso</span>
        </Link>
        <nav className="barra__nav" aria-label="Principal">
          <NavLink to="/" end>Vehículos</NavLink>
          <NavLink to="/guias">Guías</NavLink>
          <BotonInstalar className="instalar--barra" />
        </nav>
      </header>
      <main className="contenido">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/guias" element={<Catalogo />} />
          <Route path="/v/:vid" element={<PaginaVehiculo />} />
          <Route path="/v/:vid/guia/:gid" element={<VisorGuia />} />
          <Route path="/guia/:gid" element={<VisorGuia />} />
          <Route path="*" element={<div className="vacio"><p>Esta página no existe.</p><Link className="boton" to="/">Elegir vehículo</Link></div>} />
        </Routes>
      </main>
    </div>
  );
}
