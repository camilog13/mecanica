// Menú inferior de la app (estilo pestañas). Se ve en teléfonos y en la app de las tiendas.
import { NavLink, useLocation } from 'react-router';
import { useCuenta } from '../cuenta/contexto';

const I = {
  inicio: <path d="M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5" />,
  guias: <><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z" /><path d="M5 17a3 3 0 0 1 3-3h11M9 8h6" /></>,
  vehiculos: <><path d="M4 16v-3.5L6 7h12l2 5.5V16" /><path d="M3 16h18v2.5H3z" /><circle cx="7.5" cy="18.5" r="1.6" /><circle cx="16.5" cy="18.5" r="1.6" /></>,
  cuenta: <><circle cx="12" cy="8.5" r="3.8" /><path d="M4.5 20a7.5 7.5 0 0 1 15 0" /></>,
};
const Icono = ({ d }: { d: React.ReactNode }) => (
  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);

export default function MenuInferior() {
  const { pathname } = useLocation();
  const { usuario } = useCuenta();
  // Dentro de una guía la barra de pasos ocupa el borde inferior: el menú se esconde, como en un modo de trabajo.
  if (pathname.includes('/guia/')) return null;
  const activoInicio = pathname === '/' || pathname.startsWith('/v/');
  return (
    <nav className="menu-inferior" aria-label="Menú">
      <NavLink to="/" className={activoInicio ? 'active' : ''} end><Icono d={I.inicio} /><span>Inicio</span></NavLink>
      <NavLink to="/guias"><Icono d={I.guias} /><span>Guías</span></NavLink>
      <NavLink to="/mis-vehiculos"><Icono d={I.vehiculos} /><span>Mis vehículos</span></NavLink>
      <NavLink to="/cuenta" className={['/cuenta', '/ajustes', '/planes', '/entrar', '/registro'].some((r) => pathname.startsWith(r)) ? 'active' : ''}>
        <Icono d={I.cuenta} /><span>{usuario ? 'Cuenta' : 'Entrar'}</span>
      </NavLink>
    </nav>
  );
}
