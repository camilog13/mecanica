# Mecánica Paso a Paso

Webapp interna para talleres en Chile. Explica, por marca, modelo, año y motor, cómo cambiar cada repuesto del vehículo con ilustraciones animadas paso a paso, herramientas, torques y advertencias de seguridad.

## Cómo funciona

- **Servidor:** Node.js + Express (`server/index.js`). Entrega la API (`/api/...`) y la interfaz compilada (`dist/`).
- **Interfaz:** React + Vite + TypeScript (`src/`). Las animaciones son SVG animados con la librería `motion`.
- **Contenido:** archivos JSON en `data/`.
  - `data/vehiculos.json`: marcas, modelos, generaciones, años y motores.
  - `data/sistemas.json`: sistemas del auto y la lista de piezas de cada uno.
  - `data/guias/*.json`: una guía por trabajo, con pasos, herramientas, repuestos, torques y notas por vehículo.
- **Escenas animadas:** `src/escenas/`. Cada guía indica en `escena` qué animación usa y cada paso de la guía corresponde a un estado de la escena (paso 1 = estado 0, etc.).

## Desarrollo local

Requiere Node.js 22 o superior.

```bash
npm install
npm run build      # compila la interfaz en dist/
npm start          # levanta la app en http://localhost:3000
```

Para trabajar en la interfaz con recarga en vivo, abre dos terminales: `npm run dev:api` y `npm run dev` (Vite en http://localhost:5173, con proxy a la API).

## Despliegue en Hostinger (Node.js desde GitHub)

En hPanel, al crear la aplicación Node.js e importar este repositorio:

| Ajuste | Valor |
| --- | --- |
| Framework | Otro (Express) |
| Versión de Node.js | 22.x (o 24.x) |
| Gestor de paquetes | npm |
| Comando de build | `npm run build` |
| Archivo de entrada | `server/index.js` |
| Directorio de salida | `dist` |
| Rama | `main` |

No requiere variables de entorno por ahora. Hostinger asigna el puerto en `PORT` y el servidor lo respeta. Con el despliegue automático activo, cada push a `main` vuelve a publicar la app.

Importante: Hostinger reemplaza los archivos en cada despliegue, así que el contenido se edita en el repositorio, no desde el administrador de archivos.

## Cómo se adapta una guía a cada marca, modelo y motor

- `data/motores.json`: cada motor es una ficha (combustible, cilindros, cilindrada, distribución y una `ficha` con capacidades y especificaciones, siempre con su `fuentes`). Un dato sin fuente no se carga: la app muestra "confirma en el manual".
- `data/vehiculos.json`: cada vehículo lista los `id` de sus motores.
- En cada guía:
  - Combustibles posibles en `data/motores.json`: `bencina`, `diesel`, `hibrido`, `electrico` (los eléctricos llevan `cilindros: 0`). En híbridos y eléctricos se agrega sola la advertencia de alto voltaje.
  - Atributos del vehículo en `data/vehiculos.json`: `carroceria` (hatchback, sedan, suv, pickup, van), `suspensionDelantera` (mcpherson, doble-horquilla, eje-rigido, multibrazo) y `frenoTrasero` (tambor, disco). Si no hay certeza, se deja sin el campo y la guía muestra la nota general.
  - `requiere`: por ejemplo `{ "combustible": ["bencina"] }`. La guía aparece como "No aplica" en motores que no cumplen (bujías en diésel).
  - `requiere.motivos`: texto propio por combustible, por ejemplo `{ "electrico": "Los eléctricos no tienen bujías." }`.
  - `excluyeSi`: lista de `{ si, motivo }`. Si se cumple `si`, la guía aparece como "No aplica" con ese motivo (amortiguadores McPherson en suspensión de doble horquilla, balatas en autos con disco atrás).
  - `variantes`: cambios para ciertos `vehiculos`, `motores`, `combustible`, `cilindros` o atributos del `vehiculo` (`carroceria`, `suspensionDelantera`, `frenoTrasero`, `traccion`). Pueden traer una `nota`, `torques` propios y cambios de pasos (`reemplazar`, `agregar`, `quitar`).
  - Marcadores en el texto que se completan con la ficha del motor: `{{cilindros}}`, `{{motor}}`, `{{aceite.litrosConFiltro|la cantidad indicada en el manual}}` (lo que va después de `|` se muestra si falta el dato).
- La lógica está en `server/resolver.js`. La API recibe `?vehiculo=` y `?motor=` y entrega la guía ya adaptada.

## Agregar una guía nueva

1. Copia una guía de `data/guias/` y cambia `id`, `titulo`, `sistema`, `pieza` (debe coincidir con un nombre de pieza de `data/sistemas.json`) y los pasos.
2. Elige una escena existente en `escena` o crea una nueva en `src/escenas/` y regístrala en `src/escenas/index.ts`.
3. Deja `estado` en `"revision"` hasta que un mecánico del equipo la apruebe; entonces cámbialo a `"verificada"`.
4. Los torques genéricos llevan `"verificar": true`, que muestra el aviso de confirmar en el manual de servicio.

Reglas de redacción: español de Chile, frases cortas, sin guiones largos, explicando el porqué de cada paso.
