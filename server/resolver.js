// Adapta una guía general a un vehículo y motor concretos.
//
// Una guía puede declarar:
//  - requiere: { combustible: ['bencina'] }  -> la guía no aplica a otros motores
//  - excluye: ['vehiculo-id']                 -> no aplica a esos vehículos
//  - variantes: [{ si, nota, pasos }]          -> cambios para ciertos vehículos o motores
//      si:    { vehiculos?, motores?, combustible?, cilindros?, vehiculo? } (todas deben cumplirse)
//             vehiculo: { carroceria?, suspensionDelantera?, frenoTrasero?, traccion? } compara atributos del vehículo
//             caja: ['mecanica', 'automatica', 'cvt', 'doble-embrague', 'amt', 'hibrida', 'reductor'] tipo de caja elegida
//  - requiere.caja: [tipos] + requiere.motivosCaja: { tipo: texto } -> la guía solo aplica a esas cajas
//  - excluyeSi: [{ si, motivo }]                -> no aplica cuando se cumple la condición
//      pasos: { reemplazar?: { [indice]: Paso }, agregar?: [{ despuesDe, paso }], quitar?: [indice] }
//  - textos con marcadores {{ruta|texto alternativo}} que se completan con la ficha del motor,
//    por ejemplo {{cilindros}} o {{aceite.litrosConFiltro|la cantidad indicada en el manual}}.

const CAMPOS_MOTOR = ['combustible', 'cilindros', 'distribucion'];
const NOMBRE_COMBUSTIBLE = { bencina: 'bencina', diesel: 'diésel', hibrido: 'híbrido', electrico: 'eléctrico' };
const combustibles = (lista) => lista.map((c) => NOMBRE_COMBUSTIBLE[c] || c).join(' o ');
const NOMBRE_CAJA = {
  mecanica: 'mecánica', automatica: 'automática con convertidor de par', cvt: 'CVT', 'doble-embrague': 'de doble embrague',
  amt: 'mecánica automatizada', hibrida: 'híbrida', reductor: 'reductor de vehículo eléctrico',
};
const cajas = (lista) => lista.map((c) => NOMBRE_CAJA[c] || c).join(' o ');

function cumple(si, ctx) {
  if (!si) return true;
  if (si.vehiculos && !si.vehiculos.includes(ctx.vehiculo?.id)) return false;
  if (si.motores && !si.motores.includes(ctx.motor?.id)) return false;
  if (si.caja && !(Array.isArray(si.caja) ? si.caja : [si.caja]).includes(ctx.caja?.tipo)) return false;
  for (const [campo, esperado] of Object.entries(si.vehiculo || {})) {
    const valor = ctx.vehiculo?.[campo];
    if (valor === undefined) return false;
    if (!(Array.isArray(esperado) ? esperado : [esperado]).includes(valor)) return false;
  }
  for (const campo of CAMPOS_MOTOR) {
    if (si[campo] === undefined) continue;
    const valor = ctx.motor?.[campo];
    if (valor === undefined) return false;
    const esperado = Array.isArray(si[campo]) ? si[campo] : [si[campo]];
    if (!esperado.includes(valor)) return false;
  }
  return true;
}

/** Categoría del vehículo para elegir guías: auto (incluye camionetas) o la clase del camión. */
const categoria = (v) => (v?.tipo === 'camion' ? v.clase || 'pesado' : 'auto');
/** Para qué categorías sirve la guía. Por defecto, autos y camionetas. */
const paraDe = (g) => g.para || ['auto'];
/** true si la guía es de otro tipo de vehículo (por ejemplo, una guía de auto en un camión pesado). */
const esDeOtroTipo = (g, ctx) => !!ctx?.vehiculo && !paraDe(g).includes(categoria(ctx.vehiculo));

/** Por qué la guía no aplica (o null si aplica). */
function motivoNoAplica(g, ctx) {
  const vid = ctx.vehiculo?.id;
  if (esDeOtroTipo(g, ctx)) {
    return ctx.vehiculo.tipo === 'camion'
      ? 'Esta guía es para autos y camionetas. Los camiones tienen su propio procedimiento: revisa las guías de camión de este vehículo.'
      : 'Esta guía es para camiones. Busca la guía equivalente para autos y camionetas.';
  }
  if (vid && (g.excluye || []).includes(vid)) return g.excluyeMotivo || 'Esta guía no aplica a este vehículo.';
  for (const regla of g.excluyeSi || []) {
    if (cumple(regla.si, ctx)) return regla.motivo;
  }
  if (vid && Array.isArray(g.aplicaA) && !g.aplicaA.includes(vid)) return 'Esta guía no aplica a este vehículo.';
  if (g.requiere?.combustible && ctx.motor && !g.requiere.combustible.includes(ctx.motor.combustible)) {
    if (g.requiere.motivos?.[ctx.motor.combustible]) return g.requiere.motivos[ctx.motor.combustible];
    return `Esta guía es para motores a ${combustibles(g.requiere.combustible)}. El motor ${ctx.motor.nombre} es ${combustibles([ctx.motor.combustible])}.`;
  }
  if (g.requiere?.combustible && !ctx.motor && ctx.motoresVehiculo?.length) {
    const algunoSirve = ctx.motoresVehiculo.some((m) => g.requiere.combustible.includes(m.combustible));
    if (!algunoSirve) return `Ningún motor de este vehículo es a ${combustibles(g.requiere.combustible)}.`;
  }
  const pide = g.requiere?.caja;
  if (pide && ctx.caja && !pide.includes(ctx.caja.tipo)) {
    return g.requiere.motivosCaja?.[ctx.caja.tipo] || `Esta guía es para cajas ${cajas(pide)}. Este vehículo tiene caja ${cajas([ctx.caja.tipo])}.`;
  }
  if (pide && !ctx.caja && ctx.cajasVehiculo?.length && !ctx.cajasVehiculo.some((c) => pide.includes(c.tipo))) {
    const tipos = [...new Set(ctx.cajasVehiculo.map((c) => c.tipo))];
    return (tipos.length === 1 && g.requiere.motivosCaja?.[tipos[0]]) || `Este vehículo no tiene caja ${cajas(pide)}.`;
  }
  return null;
}

/**
 * Ficha técnica combinada para el contexto: motor, vehículo, motor dentro de ese vehículo y caja.
 * Las capas posteriores pisan a las anteriores dentro de cada grupo (aceite, ruedas, transmision...).
 */
function fichaDe(ctx) {
  const ficha = {};
  const fuentes = [];
  const capas = [
    [ctx.motor?.ficha, ctx.motor?.fuentes],
    [ctx.vehiculo?.ficha, ctx.vehiculo?.fuentes],
    [ctx.motor ? ctx.vehiculo?.fichaMotor?.[ctx.motor.id] : undefined, null],
    [ctx.caja?.ficha, null],
  ];
  for (const [f, fu] of capas) {
    for (const [grupo, valores] of Object.entries(f || {})) ficha[grupo] = { ...(ficha[grupo] || {}), ...valores };
    for (const x of fu || []) if (!fuentes.some((y) => y.titulo === x.titulo)) fuentes.push(x);
  }
  return { ficha, fuentes };
}

/** Si el torque apunta a un dato de la ficha y existe, usa el valor exacto del vehículo. */
function torqueConDato(t, datos) {
  if (!t || !t.dato) return t;
  const v = leerRuta(datos, t.dato);
  if (v === undefined || v === null || v === '') return t;
  return { ...t, valor: String(v), verificar: false, delVehiculo: true };
}

function leerRuta(obj, ruta) {
  return ruta.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

function completar(texto, datos) {
  if (typeof texto !== 'string') return texto;
  return texto.replace(/\{\{([^}|]+)(?:\|([^}]*))?\}\}/g, (_, ruta, alternativo) => {
    const v = leerRuta(datos, ruta.trim());
    if (v !== undefined && v !== null && v !== '') return String(v);
    return alternativo !== undefined ? alternativo : 'el valor del manual';
  });
}

function completarProfundo(valor, datos) {
  if (typeof valor === 'string') return completar(valor, datos);
  if (Array.isArray(valor)) return valor.map((v) => completarProfundo(v, datos));
  if (valor && typeof valor === 'object') {
    const r = {};
    for (const [k, v] of Object.entries(valor)) r[k] = completarProfundo(v, datos);
    return r;
  }
  return valor;
}

/** Advertencia que acompaña a cualquier guía en vehículos con sistema de alto voltaje. */
function notasAltaTension(ctx) {
  const lista = ctx.motor ? [ctx.motor] : ctx.motoresVehiculo || [];
  if (!lista.length || !lista.every((m) => m.combustible === 'electrico' || m.combustible === 'hibrido')) return [];
  return ['Vehículo con sistema de alto voltaje: no toques cables ni conectores naranjos. Ante cualquier duda, el trabajo eléctrico de alto voltaje se hace solo con capacitación y equipo de protección para vehículos eléctricos.'];
}

/**
 * Avisos cuando falta un dato que cambia el trabajo (por ejemplo, si el motor usa correa o cadena).
 * avisoSiFalta: [{ motor: 'distribucion', nota }] o [{ vehiculo: 'frenoTrasero', nota }]
 */
function avisosPorFalta(g, ctx) {
  return (g.avisoSiFalta || []).filter((a) => {
    if (a.motor) return !!ctx.motor && (ctx.motor[a.motor] === undefined || ctx.motor[a.motor] === null);
    if (a.vehiculo) return !!ctx.vehiculo && (ctx.vehiculo[a.vehiculo] === undefined || ctx.vehiculo[a.vehiculo] === null);
    return false;
  }).map((a) => a.nota);
}

function resolverGuia(g, ctx) {
  const variantes = [...(g.variantes || [])];
  // Compatibilidad: las notas simples por vehículo se tratan como variantes sin cambios de pasos.
  for (const [vid, nota] of Object.entries(g.notasVehiculo || {})) variantes.push({ si: { vehiculos: [vid] }, nota });

  const aplicadas = variantes.filter((v) => cumple(v.si, ctx) && (ctx.vehiculo || ctx.motor));

  // Cada paso recuerda qué estado de la animación le corresponde.
  let pasos = g.pasos.map((p, i) => ({ ...p, estadoEscena: p.estadoEscena ?? i, origen: i }));
  for (const v of aplicadas) {
    const cambios = v.pasos;
    if (!cambios) continue;
    if (cambios.reemplazar) {
      pasos = pasos.map((p) => (cambios.reemplazar[p.origen] ? { ...p, ...cambios.reemplazar[p.origen], variante: true } : p));
    }
    if (cambios.quitar) pasos = pasos.filter((p) => !cambios.quitar.includes(p.origen));
    for (const { despuesDe, paso } of cambios.agregar || []) {
      const idx = pasos.findIndex((p) => p.origen === despuesDe);
      const base = idx >= 0 ? pasos[idx] : pasos[pasos.length - 1];
      pasos.splice(idx >= 0 ? idx + 1 : pasos.length, 0, { ...paso, estadoEscena: paso.estadoEscena ?? base.estadoEscena, origen: -1, variante: true });
    }
  }
  const torques = aplicadas.reduce((t, v) => (v.torques ? v.torques : t), g.torques);

  const { ficha, fuentes: fuentesFicha } = fichaDe(ctx);
  const datos = { ...ficha, motor: ctx.motor?.nombre, cilindros: ctx.motor?.cilindros, combustible: ctx.motor?.combustible, caja: ctx.caja?.nombre };

  const { variantes: _v, notasVehiculo: _n, avisoSiFalta: _a, ...resto } = g;
  return completarProfundo(
    {
      ...resto,
      pasos: pasos.map(({ origen: _o, ...p }) => (p.torque ? { ...p, torque: torqueConDato(p.torque, datos) } : p)),
      torques: (torques || []).map((x) => torqueConDato(x, datos)),
      ficha: Object.keys(ficha).length ? ficha : null,
      fuentesFicha,
      notas: [...notasAltaTension(ctx), ...avisosPorFalta(g, ctx), ...aplicadas.filter((v) => v.nota).map((v) => v.nota)],
      noAplica: motivoNoAplica(g, ctx),
      necesitaMotor: !ctx.motor && (ctx.motoresVehiculo?.length ?? 0) > 1,
      motor: ctx.motor ? { ...ctx.motor } : null,
      caja: ctx.caja ? { ...ctx.caja } : null,
      necesitaCaja: !ctx.caja && new Set((ctx.cajasVehiculo || []).map((c) => c.tipo)).size > 1
        && (!!g.requiere?.caja || (g.variantes || []).some((v) => v.si?.caja)),
    },
    datos,
  );
}

module.exports = { resolverGuia, motivoNoAplica, cumple, fichaDe, esDeOtroTipo, categoria };
