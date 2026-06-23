const express = require("express");
const Database = require("better-sqlite3");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// 1. Crear/conectar la base de datos (crea el archivo si no existe)
const db = new Database("tareas.db");

// 2. Crear la tabla si no existe
db.exec(`
  CREATE TABLE IF NOT EXISTS tareas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    completada INTEGER DEFAULT 0
  )
`);

// READ — traer todas las tareas
app.get("/tareas", function(req, res) {
  const tareas = db.prepare("SELECT * FROM tareas").all();
  res.json(tareas);
});

// READ — traer una tarea por id
app.get("/tareas/:id", function(req, res) {
  const tarea = db.prepare("SELECT * FROM tareas WHERE id = ?").get(req.params.id);
  if (!tarea) {
    return res.status(404).json({ error: "Tarea no encontrada" });
  }
  res.json(tarea);
});

// CREATE — agregar una tarea nueva
app.post("/tareas", function(req, res) {
  const resultado = db.prepare("INSERT INTO tareas (nombre) VALUES (?)").run(req.body.nombre);
  const nueva = db.prepare("SELECT * FROM tareas WHERE id = ?").get(resultado.lastInsertRowid);
  res.status(201).json(nueva);
});

// UPDATE — modificar una tarea
app.put("/tareas/:id", function(req, res) {
  const tarea = db.prepare("SELECT * FROM tareas WHERE id = ?").get(req.params.id);
  if (!tarea) {
    return res.status(404).json({ error: "Tarea no encontrada" });
  }
  const nombre = req.body.nombre ?? tarea.nombre;
  const completada = req.body.completada ?? tarea.completada;
  db.prepare("UPDATE tareas SET nombre = ?, completada = ? WHERE id = ?").run(nombre, completada, req.params.id);
  const actualizada = db.prepare("SELECT * FROM tareas WHERE id = ?").get(req.params.id);
  res.json(actualizada);
});

// DELETE — eliminar una tarea
app.delete("/tareas/:id", function(req, res) {
  db.prepare("DELETE FROM tareas WHERE id = ?").run(req.params.id);
  res.json({ mensaje: "Tarea eliminada" });
});

app.listen(3000, function() {
  console.log("Servidor corriendo en http://localhost:3000 🚀");
});