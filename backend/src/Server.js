import express from "express";
import cors from "cors";
import session from "express-session";
import fetch from "node-fetch";
import { PrismaClient } from "../generated/prisma/index.js";
import authRouter from "./routes/auth.js";
import dashboardRouter from "./routes/dashboard.js";

const app = express();
const prisma = new PrismaClient();

// --- CORS ---
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "OPTIONS"],
  })
);

// Parseo JSON
app.use(express.json());

// Requerido para permitir cookies desde el proxy de Vite
app.set("trust proxy", 1);

// --- SESIÓN (compatible con Vite proxy) ---
app.use(
  session({
    name: "connect.sid",
    secret: "dev",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false,       // siempre false en dev
      sameSite: "lax",     // funciona con el proxy de Vite
      maxAge: 1000 * 60 * 60, // 1 hora
    },
  })
);

// --- Middleware global ---
export function requireAuth(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ error: "No autorizado" });
  }
  next();
}

// --- Rutas principales ---
app.use("/api", authRouter(prisma));
app.use("/api/dashboard", dashboardRouter(prisma));

// --- Indicadores UF/USD con cache de 12h ---
let cache = { uf: 0, usd: 0, fecha: null, ultimaActualizacion: 0 };

app.get("/api/indicadores", async (req, res) => {
  const ahora = Date.now();
  const doceHoras = 1000 * 60 * 60 * 12;

  if (ahora - cache.ultimaActualizacion < doceHoras && cache.uf && cache.usd) {
    return res.json({
      uf: cache.uf,
      usd: cache.usd,
      fecha: cache.fecha,
      fuente: "mindicador.cl (cache)",
    });
  }

  try {
    const respuesta = await fetch("https://mindicador.cl/api");
    const data = await respuesta.json();

    cache = {
      uf: data.uf?.valor || 0,
      usd: data.dolar?.valor || 0,
      fecha: data.fecha || new Date().toISOString(),
      ultimaActualizacion: ahora,
    };

    res.json({
      uf: cache.uf,
      usd: cache.usd,
      fecha: cache.fecha,
      fuente: "mindicador.cl",
    });
  } catch (err) {
    res.json({
      uf: cache.uf || 0,
      usd: cache.usd || 0,
      fecha: cache.fecha || new Date().toISOString(),
      fuente: "cache local (fallo API)",
    });
  }
});

// --- Servidor ---
const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`Backend listo en http://localhost:${PORT}`)
);
