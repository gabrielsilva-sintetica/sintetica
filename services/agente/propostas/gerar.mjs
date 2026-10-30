// Ponto de entrada do gerador dos documentos comerciais da SINTETICA (método: docs/comercial/propostas-e-contratos.md).
// gerarDocx("proposta" | "contrato", dados) devolve o .docx pronto (marca d'água, capa, fontes embutidas).
// Sem dados, sai o modelo em branco com os [[campos]] a preencher.
import { paraBuffer } from "./lib.mjs";
import { contrato, proposta } from "./modelos.mjs";
import { embutirFontes } from "./fontes.mjs";

export async function gerarDocx(tipo, dados = {}) {
  const doc = tipo === "contrato" ? contrato(dados) : proposta(dados);
  return embutirFontes(await paraBuffer(doc));
}
