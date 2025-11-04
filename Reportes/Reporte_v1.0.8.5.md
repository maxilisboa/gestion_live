Reporte Técnico v1.0.8.5 — Cotizador 1.0
Fecha: 04-11-2025
Proyecto: Cotizador 1.0
Rama activa: develop
Versión: v1.0.8.5
1. Contexto general

Versión intermedia destinada a reactivar los indicadores financieros reales (UF y USD) en el Dashboard, conectados nuevamente al backend con cache de 12 horas y formateo numérico local (es-CL).
Se mantiene el diseño minimalista definido en la v1.0.8 y se garantiza que la información se actualice automáticamente desde la API oficial de mindicador.cl.

2. Avance técnico
Backend

Se verificó y confirmó operativo el endpoint /api/indicadores:

app.get("/api/indicadores", async (req, res) => { ... });


Fuente: https://mindicador.cl/api

Cache local con duración de 12 horas, almacenamiento en memoria y fallback a los últimos valores válidos.

Estructura de respuesta:

{ "uf": 39618.08, "usd": 940.53, "fecha": "2025-11-04T13:00:00.000Z", "fuente": "mindicador.cl (cache)" }


Sin cambios en rutas adicionales (/api/dashboard mantiene conteo de moras).

Frontend

Archivo: frontend/src/pages/Dashboard.jsx

Nuevas implementaciones:

Estados locales:

const [uf, setUf] = useState("—");
const [usd, setUsd] = useState("—");


Lógica de actualización automática:

useEffect(() => {
  fetch("/api/indicadores", { credentials: "include" })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      if (!d) return;
      const formato = new Intl.NumberFormat("es-CL", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      setUf(formato.format(d.uf));
      setUsd(formato.format(d.usd));
    })
    .catch(() => {
      setUf("—");
      setUsd("—");
    });
}, []);


Render dinámico en el header:

<div className="flex flex-wrap items-center gap-8">
  <Indicator label="UF" value={uf} />
  <Indicator label="USD" value={`$${usd}`} />
</div>


Resultado visual:

Los valores UF y USD ahora se actualizan automáticamente.

Se muestra sólo el valor formateado (sin fecha ni fuente).

Diseño consistente con el estilo corporativo Live Seguros.

3. Infraestructura y control de versiones
Rama	Propósito	Estado
develop	Desarrollo activo	✅ Actualizado
respaldo	Copia sincronizada	✅ Merge directo
qa	Validación interna	⏸️ Sin cambios
master	Estable (v1.0.8)	⏸️

Commit registrado:

v1.0.8.5 - Reactivación indicadores UF/USD reales + formato local + cache estable


Flujo ejecutado:

git add .
git commit -m "v1.0.8.5 - Reactivación indicadores UF/USD reales + formato local + cache estable"
git push origin develop
git checkout respaldo
git merge develop
git push origin respaldo
git checkout develop

4. Pruebas funcionales
Elemento	Estado	Observación
/api/indicadores	✅	Devuelve valores reales con cache
Formato es-CL	✅	Correcto en UF y USD
Carga de moras	✅	Sin modificaciones
Sesión persistente	✅	Login y cookies operativas
Diseño header	✅	Indicadores visibles y alineados


5. Próximos pasos

crear primero un cotizador, basado en excel de carga de liquidacion de comisiones.

Crear ProtectedRoute.jsx para validar sesión antes de Dashboard.

Incorporar middleware requireAuth en backend.

Añadir gráfico de tendencia de moras (Recharts).

Implementar roles (Administrador, Vendedor).

Preparar docker-compose.yml para entorno QA (backend + frontend + db).