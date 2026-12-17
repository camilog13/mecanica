// Lógica de la API sin Express: la usa el servidor web y también la app nativa,
// que lleva los datos adentro y responde sin conexión.
// CommonJS y sin dependencias de Node para poder empaquetarla en el navegador.
const { resolverGuia, motivoNoAplica, cumple, fichaDe, esDeOtroTipo } = require('./resolver');

function crearNucleo(datos) {
  const motorPorId = (id) => datos.motores.find((m) => m.id === id);

  /** Cajas del vehículo que existen con ese motor (o todas si no hay motor elegido). */
  const cajasPara = (vehiculo, motor) => (vehiculo?.cajas || []).filter((c) => !motor || !c.motores || c.motores.includes(motor.id));

  /** Contexto de vehículo, motor y caja a partir de la consulta (?vehiculo=&motor=&caja=). */
  function contexto(vid, mid, cid) {
    const vehiculo = vid ? datos.vehiculos.find((v) => v.id === vid) : undefined;
    const motoresVehiculo = vehiculo ? vehiculo.motores.map(motorPorId) : [];
    let motor = mid ? motorPorId(mid) : undefined;
    if (motor && vehiculo && !vehiculo.motores.includes(motor.id)) motor = undefined;
    if (!motor && motoresVehiculo.length === 1) motor = motoresVehiculo[0];
    const cajasVehiculo = cajasPara(vehiculo, motor);
    let caja = cid ? cajasVehiculo.find((c) => c.id === cid) : undefined;
    if (!caja && cajasVehiculo.length === 1) caja = cajasVehiculo[0];
    return { vehiculo, motor, motoresVehiculo, caja, cajasVehiculo };
  }

  /** Si la guía no aplica, la primera guía alternativa que sí aplica a este vehículo y motor. */
  function alternativaDe(g, ctx) {
    if (!ctx || !motivoNoAplica(g, ctx)) return null;
    for (const id of g.alternativas || []) {
      const alt = datos.guias.find((x) => x.id === id);
      if (alt && !motivoNoAplica(alt, ctx)) return { id: alt.id, titulo: alt.titulo };
    }
    return null;
  }

  const resumenGuia = (g, ctx) => ({
    id: g.id, titulo: g.titulo, sistema: g.sistema, pieza: g.pieza, dificultad: g.dificultad, para: g.para || ['auto'],
    tiempoMin: g.tiempoMin, estado: g.estado, nPasos: g.pasos.length,
    noAplica: ctx ? motivoNoAplica(g, ctx) : null,
    alternativa: alternativaDe(g, ctx),
    adaptada: ctx ? [...(g.variantes || []), ...Object.keys(g.notasVehiculo || {}).map((vid) => ({ si: { vehiculos: [vid] } }))]
      .some((v) => cumple(v.si, ctx) && (v.si.vehiculos || v.si.vehiculo || v.si.caja || ctx.motor)) : false,
  });

  /** Responde una ruta de la API ("/guias/x", con su consulta) como { estado, cuerpo }. */
  function responder(ruta, q = {}) {
    const ok = (cuerpo) => ({ estado: 200, cuerpo });
    const no = (error) => ({ estado: 404, cuerpo: { error } });
    let m;
    if (ruta === '/salud') return ok({ ok: true });
    if (ruta === '/sistemas') return ok(datos.sistemas);
    if (ruta === '/motores') return ok(datos.motores);
    if (ruta === '/vehiculos') return ok(datos.vehiculos.map((v) => ({ ...v, motores: v.motores.map(motorPorId) })));
    if ((m = ruta.match(/^\/vehiculos\/([^/]+)$/))) {
      const ctx = contexto(decodeURIComponent(m[1]), q.motor, q.caja);
      if (!ctx.vehiculo) return no('Vehículo no encontrado');
      return ok({
        ...ctx.vehiculo,
        motores: ctx.motoresVehiculo,
        motorElegido: ctx.motor?.id ?? null,
        cajas: ctx.vehiculo.cajas || [],
        cajaElegida: ctx.caja?.id ?? null,
        fichaElegida: fichaDe(ctx),
        guias: datos.guias.filter((g) => !esDeOtroTipo(g, ctx)).map((g) => resumenGuia(g, ctx)),
      });
    }
    if (ruta === '/guias') return ok(datos.guias.map((g) => resumenGuia(g)));
    if ((m = ruta.match(/^\/guias\/([^/]+)$/))) {
      const g = datos.guias.find((x) => x.id === decodeURIComponent(m[1]));
      if (!g) return no('Guía no encontrada');
      const ctx = contexto(q.vehiculo, q.motor, q.caja);
      return ok({ ...resolverGuia(g, ctx), alternativa: q.vehiculo ? alternativaDe(g, ctx) : null });
    }
    return no('Ruta no encontrada');
  }

  return { contexto, alternativaDe, resumenGuia, responder, motorPorId };
}

/** Revisa que los motores y cajas de cada vehículo existan. */
function validarDatos(datos) {
  for (const v of datos.vehiculos) {
    for (const mid of v.motores) if (!datos.motores.some((m) => m.id === mid)) throw new Error(`Motor ${mid} de ${v.id} no existe en motores.json`);
    for (const c of v.cajas || []) for (const mid of c.motores || []) if (!v.motores.includes(mid)) throw new Error(`Caja ${c.id} de ${v.id} usa un motor ajeno: ${mid}`);
  }
  return datos;
}

module.exports = { crearNucleo, validarDatos, resolverGuia, motivoNoAplica };
