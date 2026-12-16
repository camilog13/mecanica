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

Requiere Node.js 22.22 o superior.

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

## Agregar una guía nueva

1. Copia una guía de `data/guias/` y cambia `id`, `titulo`, `sistema`, `pieza` (debe coincidir con un nombre de pieza de `data/sistemas.json`) y los pasos.
2. Elige una escena existente en `escena` o crea una nueva en `src/escenas/` y regístrala en `src/escenas/index.ts`.
3. Deja `estado` en `"revision"` hasta que un mecánico del equipo la apruebe; entonces cámbialo a `"verificada"`.
4. Los torques genéricos llevan `"verificar": true`, que muestra el aviso de confirmar en el manual de servicio.

Reglas de redacción: español de Chile, frases cortas, sin guiones largos, explicando el porqué de cada paso.
