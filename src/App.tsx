import { Link, NavLink, Route, Routes, useLocation } from 'react-router';
import { useEffect } from 'react';
import Inicio from './paginas/Inicio';
import PaginaVehiculo from './paginas/PaginaVehiculo';
import VisorGuia from './paginas/VisorGuia';
import Catalogo from './paginas/Catalogo';
import Marca from './componentes/Marca';
import { BotonInstalar } from './componentes/Instalar';
import Pie from './componentes/Pie';
import MenuInferior from './componentes/MenuInferior';
import Metodo from './paginas/Metodo';
import Privacidad from './paginas/Privacidad';
import Terminos from './paginas/Terminos';
import Entrar, { NuevaClave } from './paginas/Entrar';
import Cuenta from './paginas/Cuenta';
import Ajustes from './paginas/Ajustes';
import Planes from './paginas/Planes';
import MisVehiculos from './paginas/MisVehiculos';
import { useCuenta } from './cuenta/contexto';
import { MARCA } from './marca';

const NATIVA = !!import.meta.env.VITE_NATIVA;

export default function App() {
  const { pathname } = useLocation();
  const { usuario } = useCuenta();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className={`app ${NATIVA ? 'app--nativa' : ''}`}>
      <header className="barra">
        <Link to="/" className="logo" aria-label={`${MARCA.nombre}, inicio`}>
          <Marca />
          <span className="logo__texto">{MARCA.nombre}</span>
          <span className="logo__descriptor">{MARCA.descriptor}</span>
        </Link>
        <nav className="barra__nav" aria-label="Principal">
          <NavLink to="/" end>Vehículos</NavLink>
          <NavLink to="/guias">Guías</NavLink>
          <NavLink to="/mis-vehiculos">Mis vehículos</NavLink>
          <NavLink to="/cuenta" className="barra__cuenta">{usuario ? usuario.nombre.split(' ')[0] : 'Entrar'}</NavLink>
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
          <Route path="/mis-vehiculos" element={<MisVehiculos />} />
          <Route path="/cuenta" element={<Cuenta />} />
          <Route path="/ajustes" element={<Ajustes />} />
          <Route path="/planes" element={<Planes />} />
          <Route path="/entrar" element={<Entrar modo="entrar" />} />
          <Route path="/registro" element={<Entrar modo="registro" />} />
          <Route path="/recuperar" element={<Entrar modo="recuperar" />} />
          <Route path="/nueva-clave" element={<NuevaClave />} />
          <Route path="/metodo" element={<Metodo />} />
          <Route path="/privacidad" element={<Privacidad />} />
          <Route path="/terminos" element={<Terminos />} />
          <Route path="*" element={<div className="vacio"><p>Esta página no existe.</p><Link className="boton" to="/">Elegir vehículo</Link></div>} />
        </Routes>
      </main>
      {!NATIVA && <Pie />}
      <MenuInferior />
    </div>
  );
}
