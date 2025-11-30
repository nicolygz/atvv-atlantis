import express from "express";
import bodyParser from "body-parser";
import Telefone from "./models/telefone";
import Cliente from "./models/cliente";
import {
  getAllClientes,
  getClienteById,
  addCliente,
  updateCliente,
  removeCliente
} from "./db";

const app = express();
app.use(bodyParser.json());

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

app.post("/clientes", (req, res) => {
  const body = req.body;
  if (!body.nome) return res.status(400).json({ error: "nome required" });
  const id = genId();
  const cliente = new Cliente(id, body.nome);
  if (body.nomeSocial) cliente.nomeSocial = body.nomeSocial;
  if (body.dataNascimento) cliente.dataNascimento = body.dataNascimento;
  if (body.endereco) cliente.endereco = body.endereco;
  if (Array.isArray(body.documentos)) cliente.documentos = body.documentos;
  if (Array.isArray(body.telefones)) {
    cliente.telefones = body.telefones.map((t: any) => new Telefone(t.ddd, t.numero));
  }
  if (body.titularId) cliente.titularId = body.titularId;
  addCliente(cliente);
  if (body.titularId) {
    const titular = getClienteById(body.titularId);
    if (titular) {
      titular.dependentes = titular.dependentes || [];
      titular.dependentes.push(cliente.id);
      updateCliente(titular.id, titular);
    }
  }
  res.status(201).json(cliente);
});

app.get("/clientes", (req, res) => {
  res.json(getAllClientes());
});

app.get("/clientes/:id", (req, res) => {
  const c = getClienteById(req.params.id);
  if (!c) return res.status(404).json({ error: "not found" });
  res.json(c);
});

app.put("/clientes/:id", (req, res) => {
  const patch = req.body;
  if (patch.telefones && Array.isArray(patch.telefones)) {
    patch.telefones = patch.telefones.map((t: any) => new Telefone(t.ddd, t.numero));
  }
  const updated = updateCliente(req.params.id, patch);
  if (!updated) return res.status(404).json({ error: "not found" });
  res.json(updated);
});

app.delete("/clientes/:id", (req, res) => {
  const removed = removeCliente(req.params.id);
  if (!removed) return res.status(404).json({ error: "not found" });
  res.status(204).send();
});

app.post("/clientes/:id/dependentes", (req, res) => {
  const titular = getClienteById(req.params.id);
  if (!titular) return res.status(404).json({ error: "titular not found" });
  const body = req.body;
  if (!body.nome) return res.status(400).json({ error: "nome required" });
  const id = genId();
  const dep = new Cliente(id, body.nome);
  if (body.telefones && Array.isArray(body.telefones)) dep.telefones = body.telefones.map((t: any) => new Telefone(t.ddd, t.numero));
  dep.titularId = titular.id;
  addCliente(dep);
  titular.dependentes = titular.dependentes || [];
  titular.dependentes.push(dep.id);
  updateCliente(titular.id, titular);
  res.status(201).json(dep);
});

app.get("/clientes/:id/dependentes", (req, res) => {
  const titular = getClienteById(req.params.id);
  if (!titular) return res.status(404).json({ error: "titular not found" });
  const clientes = getAllClientes();
  const deps = clientes.filter((c: any) => c.titularId === titular.id);
  res.json(deps);
});

app.get("/dependentes/:id/titular", (req, res) => {
  const dep = getClienteById(req.params.id);
  if (!dep) return res.status(404).json({ error: "dependente not found" });
  if (!dep.titularId) return res.status(404).json({ error: "titular not set" });
  const titular = getClienteById(dep.titularId);
  if (!titular) return res.status(404).json({ error: "titular not found" });
  res.json(titular);
});

const rawPort = process.env.PORT;
const port = parseInt(rawPort || "3000", 10);
console.log("PORT env:", rawPort);
app.listen(port, () => {
  console.log("Server running on port", port);
});
