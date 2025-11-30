import fs from "fs";
import path from "path";

const DATA_DIR = path.resolve(__dirname, "..", "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

function ensure() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify({ clientes: [] }, null, 2));
}

function read() {
  ensure();
  const raw = fs.readFileSync(DB_FILE, "utf8");
  return JSON.parse(raw);
}

function write(db: any) {
  ensure();
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

export function getAllClientes() {
  const db = read();
  return db.clientes;
}

export function getClienteById(id: string) {
  const db = read();
  return db.clientes.find((c: any) => c.id === id);
}

export function addCliente(cliente: any) {
  const db = read();
  db.clientes.push(cliente);
  write(db);
  return cliente;
}

export function updateCliente(id: string, patch: any) {
  const db = read();
  const idx = db.clientes.findIndex((c: any) => c.id === id);
  if (idx === -1) return null;
  db.clientes[idx] = { ...db.clientes[idx], ...patch };
  write(db);
  return db.clientes[idx];
}

export function removeCliente(id: string) {
  const db = read();
  const before = db.clientes.length;
  db.clientes = db.clientes.filter((c: any) => c.id !== id);
  write(db);
  return db.clientes.length < before;
}
