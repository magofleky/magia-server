import express from "express";
import http from "http";
import cors from "cors";
import { WebSocketServer } from "ws";

const PORT = process.env.PORT || 3000;
const app = express();

// ⚠️ Cambia esto por tu dominio de Netlify (ej: https://tu-nombre.netlify.app)
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "*";

app.use(cors({
  origin: ALLOWED_ORIGIN === "*" ? true : [ALLOWED_ORIGIN],
}));
app.use(express.json());

// Servidor HTTP + WebSocket en el mismo puerto
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

// Guardamos todos los clientes conectados (página del mago)
const magos = new Set();

wss.on("connection", (ws, req) => {
  // Opcional: solo tratamos como "mago" si viene ?mago=1
  const isMago = req.url && req.url.includes("mago=1");
  if (isMago) {
    magos.add(ws);
    console.log("Mago conectado. Total:", magos.size);
  }

  ws.on("close", () => {
    if (magos.has(ws)) {
      magos.delete(ws);
      console.log("Mago desconectado. Total:", magos.size);
    }
  });
});

// Endpoint de prueba/estado
app.get("/", (req, res) => {
  res.send("Servidor magia OK");
});

// Cuando un espectador carga la página falsa: vibra al mago
app.post("/nuevo-espectador", (req, res) => {
  for (const ws of magos) {
    if (ws.readyState === 1) {
      ws.send(JSON.stringify({ tipo: "vibrar" }));
    }
  }
  res.sendStatus(200);
});

// Cuando el espectador pulsa Buscar: manda el texto al mago
app.post("/enviar", (req, res) => {
  const { texto } = req.body || {};
  console.log("Busqueda recibida:", texto);

  for (const ws of magos) {
    if (ws.readyState === 1) {
      ws.send(JSON.stringify({ tipo: "busqueda", texto: texto || "" }));
    }
  }
  res.sendStatus(200);
});

server.listen(PORT, () => {
  console.log(`Servidor escuchando en puerto ${PORT}`);
});
