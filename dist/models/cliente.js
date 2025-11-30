"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class Cliente {
    constructor(id, nome) {
        this.telefones = [];
        this.documentos = [];
        this.dependentes = [];
        this.id = id;
        this.nome = nome;
        this.dataCadastro = new Date().toISOString();
    }
}
exports.default = Cliente;
