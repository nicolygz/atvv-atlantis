import Telefone from "./telefone";

export default class Cliente {
  public id: string;
  public nome: string;
  public nomeSocial?: string;
  public dataNascimento?: string;
  public dataCadastro: string;
  public telefones: Telefone[] = [];
  public endereco?: string;
  public documentos: string[] = [];
  public dependentes: string[] = [];
  public titularId?: string;

  constructor(id: string, nome: string) {
    this.id = id;
    this.nome = nome;
    this.dataCadastro = new Date().toISOString();
  }
}
