"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const body_parser_1 = __importDefault(require("body-parser"));
const telefone_1 = __importDefault(require("./models/telefone"));
const cliente_1 = __importDefault(require("./models/cliente"));
const db_1 = require("./db");
const app = (0, express_1.default)();
app.use(body_parser_1.default.json());
function genId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
app.post("/clientes", (req, res) => {
    const body = req.body;
    if (!body.nome)
        return res.status(400).json({ error: "nome required" });
    const id = genId();
    const cliente = new cliente_1.default(id, body.nome);
    if (body.nomeSocial)
        cliente.nomeSocial = body.nomeSocial;
    if (body.dataNascimento)
        cliente.dataNascimento = body.dataNascimento;
    if (body.endereco)
        cliente.endereco = body.endereco;
    if (Array.isArray(body.documentos))
        cliente.documentos = body.documentos;
    if (Array.isArray(body.telefones)) {
        cliente.telefones = body.telefones.map((t) => new telefone_1.default(t.ddd, t.numero));
    }
    if (body.titularId)
        cliente.titularId = body.titularId;
    (0, db_1.addCliente)(cliente);
    if (body.titularId) {
        const titular = (0, db_1.getClienteById)(body.titularId);
        if (titular) {
            titular.dependentes = titular.dependentes || [];
            titular.dependentes.push(cliente.id);
            (0, db_1.updateCliente)(titular.id, titular);
        }
    }
    res.status(201).json(cliente);
});
app.get("/clientes", (req, res) => {
    res.json((0, db_1.getAllClientes)());
});
app.get("/clientes/:id", (req, res) => {
    const c = (0, db_1.getClienteById)(req.params.id);
    if (!c)
        return res.status(404).json({ error: "not found" });
    res.json(c);
});
app.put("/clientes/:id", (req, res) => {
    const patch = req.body;
    if (patch.telefones && Array.isArray(patch.telefones)) {
        patch.telefones = patch.telefones.map((t) => new telefone_1.default(t.ddd, t.numero));
    }
    const updated = (0, db_1.updateCliente)(req.params.id, patch);
    if (!updated)
        return res.status(404).json({ error: "not found" });
    res.json(updated);
});
app.delete("/clientes/:id", (req, res) => {
    const removed = (0, db_1.removeCliente)(req.params.id);
    if (!removed)
        return res.status(404).json({ error: "not found" });
    res.status(204).send();
});
app.post("/clientes/:id/dependentes", (req, res) => {
    const titular = (0, db_1.getClienteById)(req.params.id);
    if (!titular)
        return res.status(404).json({ error: "titular not found" });
    const body = req.body;
    if (!body.nome)
        return res.status(400).json({ error: "nome required" });
    const id = genId();
    const dep = new cliente_1.default(id, body.nome);
    if (body.telefones && Array.isArray(body.telefones))
        dep.telefones = body.telefones.map((t) => new telefone_1.default(t.ddd, t.numero));
    dep.titularId = titular.id;
    (0, db_1.addCliente)(dep);
    titular.dependentes = titular.dependentes || [];
    titular.dependentes.push(dep.id);
    (0, db_1.updateCliente)(titular.id, titular);
    res.status(201).json(dep);
});
app.get("/clientes/:id/dependentes", (req, res) => {
    const titular = (0, db_1.getClienteById)(req.params.id);
    if (!titular)
        return res.status(404).json({ error: "titular not found" });
    const clientes = (0, db_1.getAllClientes)();
    const deps = clientes.filter((c) => c.titularId === titular.id);
    res.json(deps);
});
app.get("/dependentes/:id/titular", (req, res) => {
    const dep = (0, db_1.getClienteById)(req.params.id);
    if (!dep)
        return res.status(404).json({ error: "dependente not found" });
    if (!dep.titularId)
        return res.status(404).json({ error: "titular not set" });
    const titular = (0, db_1.getClienteById)(dep.titularId);
    if (!titular)
        return res.status(404).json({ error: "titular not found" });
    res.json(titular);
});
const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log("Server running on port", port);
});
