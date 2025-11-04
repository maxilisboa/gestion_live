Reporte Técnico v1.0.8 — Cotizador 1.0
📅 Fecha

04-11-2025

🧠 Contexto

Versión centrada en el ajuste visual y funcional del Dashboard, restaurando la carga dinámica de moras desde el backend y reubicando los indicadores UF y USD dentro del encabezado.
Se mantiene la coherencia visual del Design System de Live Seguros y la arquitectura modular del proyecto.

⚙️ Cambios principales
1. Frontend
📁 frontend/src/pages/Dashboard.jsx

Se realizaron los siguientes ajustes:

Carga dinámica de moras desde backend

const [moras, setMoras] = useState("—");

useEffect(() => {
  fetch("/api/dashboard", { credentials: "include" })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      if (d && typeof d.moras !== "undefined") setMoras(d.moras);
    })
    .catch(() => setMoras("—"));
}, []);


Endpoint consumido: /api/dashboard.

Persistencia de sesión con credentials: "include".

Valor predeterminado "—" en caso de error o nulo.

Reintegración de indicadores financieros UF/USD

Ahora dentro del encabezado, bajo el título Dashboard.

Eliminadas las fechas y la fuente.

Diseño minimalista:

<div className="flex flex-wrap items-center gap-8">
  <Indicator label="UF" value="39.612,97" />
  <Indicator label="USD" value="$943,69" />
</div>


Nuevo componente simplificado:

function Indicator({ label, value }) {
  return (
    <div className="flex items-baseline gap-2">
      <span className="text-[11px] text-gray-500">{label}:</span>
      <span className="text-base font-semibold text-gray-800 leading-tight">
        {value}
      </span>
    </div>
  );
}


Actualización de card de moras

<Card title="Moras" value={moras} />


Estructura general del layout

Sidebar sin cambios.

Header con indicadores integrados.

Cards siempre visibles.

Rutas anidadas (/dashboard/comisiones) integradas con <Outlet />.

2. Backend

Se mantiene el endpoint existente:

app.get("/api/dashboard", async (req, res) => {
  const moras = await prisma.mora.count();
  res.json({ moras });
});


No se modificaron modelos Prisma ni rutas adicionales.

Conexión validada con base PostgreSQL local.

3. Infraestructura

Ramas Git:

Rama	Propósito	Estado
develop	Activa con v1.0.8	✅
respaldo	Sincronizada post merge	✅
qa	Sin cambios	⏸️
master	Estable (v1.0.7)	⏸️

Comandos ejecutados:

git add .
git commit -m "v1.0.8 - Dashboard con indicadores UF/USD ajustados y carga dinámica de moras"
git push origin develop
git checkout respaldo
git merge develop
git push origin respaldo
git checkout develop

✅ Verificación funcional
Elemento	Resultado	Detalle
Login / Sesión	✅	Persistente
Indicadores UF/USD	✅	Correctamente posicionados bajo el título
Carga de moras	✅	Valor dinámico desde DB
Rutas anidadas	✅	/dashboard/comisiones operativa
Responsive	✅	Test en Edge/Chrome
🧩 Dependencias mantenidas

React 18.3

React Router DOM 7.9.5

TailwindCSS v4 con PostCSS

Lucide Icons

Backend: Express 4.19.2 + Prisma 6.18.0

⚠️ Incidencias y resoluciones
Tipo	Descripción	Solución
Visual	Indicadores grandes y con fuente redundante	Rediseño y realineación horizontal
Funcional	Card de moras sin valor tras refactor de router	Reimplementación de fetch("/api/dashboard")
Integración	Rutas hijas reemplazaban contenido	Control condicional en <Outlet />
🚀 Próximos pasos

Conectar /api/indicadores real para UF/USD con cache 12h.

Añadir gráfico de moras en dashboard (trend line semanal).

Definir roles y permisos (Administrador, Vendedor).

Preparar docker-compose.yml para QA.