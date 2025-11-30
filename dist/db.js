"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllClientes = getAllClientes;
exports.getClienteById = getClienteById;
exports.addCliente = addCliente;
exports.updateCliente = updateCliente;
exports.removeCliente = removeCliente;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const DATA_DIR = path_1.default.resolve(__dirname, "..", "data");
const DB_FILE = path_1.default.join(DATA_DIR, "db.json");
function ensure() {
    if (!fs_1.default.existsSync(DATA_DIR))
        fs_1.default.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs_1.default.existsSync(DB_FILE))
        fs_1.default.writeFileSync(DB_FILE, JSON.stringify({ clientes: [] }, null, 2));
}
function read() {
    ensure();
    const raw = fs_1.default.readFileSync(DB_FILE, "utf8");
    return JSON.parse(raw);
}
function write(db) {
    ensure();
    fs_1.default.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}
function getAllClientes() {
    const db = read();
    return db.clientes;
}
function getClienteById(id) {
    const db = read();
    return db.clientes.find((c) => c.id === id);
}
function addCliente(cliente) {
    const db = read();
    db.clientes.push(cliente);
    write(db);
    return cliente;
}
function updateCliente(id, patch) {
    const db = read();
    const idx = db.clientes.findIndex((c) => c.id === id);
    if (idx === -1)
        return null;
    db.clientes[idx] = { ...db.clientes[idx], ...patch };
    write(db);
    return db.clientes[idx];
}
function removeCliente(id) {
    const db = read();
    const before = db.clientes.length;
    db.clientes = db.clientes.filter((c) => c.id !== id);
    write(db);
    return db.clientes.length < before;
}
