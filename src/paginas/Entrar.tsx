// Inicio de sesión, registro y recuperación de contraseña.
import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useCuenta } from '../cuenta/contexto';
import { PLAN } from '../cuenta/config';
import { useTitulo } from '../titulo';
import Marca from '../componentes/Marca';

type Modo = 'entrar' | 'registro' | 'recuperar';
const TITULOS: Record<Modo, string> = { entrar: 'Inicia sesión', registro: 'Crea tu cuenta gratis', recuperar: 'Recupera tu contraseña' };

export default function Entrar({ modo }: { modo: Modo }) {
  useTitulo(TITULOS[modo]);
  const { proveedor } = useCuenta();
  const [q] = useSearchParams();
  const volver = q.get('volver') || '/';
  const ir = useNavigate();
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const conVolver = (ruta: string) => (q.get('volver') ? `${ruta}?volver=${encodeURIComponent(volver)}` : ruta);

  const enviar = async (e: FormEvent) => {
    e.preventDefault(); setError(''); setAviso(''); setOcupado(true);
    try {
      if (modo === 'entrar') { await proveedor.entrar(email, clave); ir(volver, { replace: true }); }
      if (modo === 'registro') {
        if (clave.length < 8) throw new Error('La contraseña debe tener al menos 8 caracteres.');
        const { confirmar } = await proveedor.registrar(nombre, email, clave);
        if (confirmar) setAviso(`Te enviamos un correo a ${email}. Abre el enlace para confirmar tu cuenta y luego inicia sesión.`);
        else ir(volver, { replace: true });
      }
      if (modo === 'recuperar') {
        await proveedor.recuperar(email);
        setAviso(proveedor.modo === 'prueba'
          ? 'En el modo de prueba no se envían correos. Cuando la app esté conectada, aquí llegará el enlace para crear una contraseña nueva.'
          : `Si existe una cuenta con ${email}, te llegará un correo con un enlace para crear una contraseña nueva.`);
      }
    } catch (err) { setError((err as Error).message); } finally { setOcupado(false); }
  };

  return (
    <div className="ingreso">
      <div className="ingreso__marca"><Marca tam={44} /></div>
      <h1 className="ingreso__titulo">{TITULOS[modo]}</h1>
      {modo === 'registro' && <p className="ingreso__bajada">Gratis para {PLAN.limiteGratis} vehículos al mes, sin tarjeta.</p>}
      {modo === 'recuperar' && <p className="ingreso__bajada">Escribe el correo de tu cuenta y te enviamos un enlace.</p>}
      <form className="formulario" onSubmit={enviar}>
        {modo === 'registro' && (
          <label className="entrada"><span>Nombre</span>
            <input value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="name" required maxLength={60} />
          </label>
        )}
        <label className="entrada"><span>Correo</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" required />
        </label>
        {modo !== 'recuperar' && (
          <label className="entrada"><span>Contraseña</span>
            <input type="password" value={clave} onChange={(e) => setClave(e.target.value)} autoComplete={modo === 'registro' ? 'new-password' : 'current-password'} required minLength={modo === 'registro' ? 8 : undefined} />
            {modo === 'registro' && <small>Al menos 8 caracteres.</small>}
          </label>
        )}
        {error && <p className="alerta" role="alert">{error}</p>}
        {aviso && <p className="nota nota--consejo" role="status">{aviso}</p>}
        <button className="boton boton--grande" disabled={ocupado}>
          {ocupado ? 'Un momento…' : modo === 'entrar' ? 'Entrar' : modo === 'registro' ? 'Crear cuenta' : 'Enviar enlace'}
        </button>
      </form>
      <div className="ingreso__enlaces">
        {modo === 'entrar' && <><Link to={conVolver('/recuperar')}>Olvidé mi contraseña</Link><p>¿No tienes cuenta? <Link to={conVolver('/registro')}>Créala gratis</Link></p></>}
        {modo === 'registro' && <p>¿Ya tienes cuenta? <Link to={conVolver('/entrar')}>Inicia sesión</Link></p>}
        {modo === 'recuperar' && <Link to={conVolver('/entrar')}>Volver a iniciar sesión</Link>}
      </div>
      {modo === 'registro' && <p className="ingreso__legal">Al crear tu cuenta aceptas los <Link to="/terminos">términos de uso</Link> y la <Link to="/privacidad">política de privacidad</Link>.</p>}
      {proveedor.modo === 'prueba' && <p className="ingreso__legal">Modo de prueba: la cuenta se guarda solo en este equipo.</p>}
    </div>
  );
}

/** Pantalla a la que llega el enlace del correo de recuperación. */
export function NuevaClave() {
  useTitulo('Crea una contraseña nueva');
  const { proveedor, usuario } = useCuenta();
  const [clave, setClave] = useState('');
  const [estado, setEstado] = useState<'' | 'ok' | string>('');
  const ir = useNavigate();
  return (
    <div className="ingreso">
      <h1 className="ingreso__titulo">Crea una contraseña nueva</h1>
      {!usuario ? <p className="alerta">El enlace venció o ya se usó. <Link to="/recuperar">Pide uno nuevo</Link>.</p> : (
        <form className="formulario" onSubmit={async (e) => {
          e.preventDefault();
          if (clave.length < 8) { setEstado('La contraseña debe tener al menos 8 caracteres.'); return; }
          try { await proveedor.nuevaClave(clave); setEstado('ok'); setTimeout(() => ir('/cuenta'), 1200); } catch (err) { setEstado((err as Error).message); }
        }}>
          <label className="entrada"><span>Contraseña nueva</span>
            <input type="password" value={clave} onChange={(e) => setClave(e.target.value)} autoComplete="new-password" required minLength={8} />
          </label>
          {estado === 'ok' ? <p className="nota nota--consejo">Listo, tu contraseña quedó cambiada.</p> : estado && <p className="alerta">{estado}</p>}
          <button className="boton boton--grande">Guardar contraseña</button>
        </form>
      )}
    </div>
  );
}
