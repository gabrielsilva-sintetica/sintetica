// A BASE do Atlas: a mesma fonte da BASE do Vega (`../base-build.ts`), enxuta para quem executa. Ficam inteiros o método
// do Gabriel e o que serve para executar no painel (conexões, banco, frota, acessos, eficiência); o resto entra como
// referência (título e seções, texto sob demanda por ler_md_repositorio). Medido em 02/11: a BASE do Vega tem ~121 mil
// tokens e, com as ferramentas, o prompt passa de 100 mil, onde o Haiku 5.5 cobra a faixa longa (5x).
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { ARQUIVOS_DA_BASE, CORTE_DE_CACHE, referenciaDe } from "../base-build.ts";
import { AVISO_DO_METODO } from "../metodo.ts";

/** Inteiros na BASE do Atlas, em duas camadas de cache (a que menos muda primeiro). */
export const INTEIROS_DO_ATLAS = {
  metodo: [
    "CLAUDE.md",
    "processo/06_REGRAS_DO_GABRIEL_NA_INTEGRA.md",
    "processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md",
    "processo/09_METODO_COMPLETO_DE_EFICIENCIA.md",
    "processo/10_HIERARQUIA_E_TERCEIRIZACAO.md",
  ],
  execucao: [
    "services/agente/instrucoes/GUIA_DO_BANCO.md",
    "services/agente/instrucoes/ACESSOS_E_CAMINHOS.md",
    "services/agente/instrucoes/METODO_DE_EFICIENCIA.md",
  ],
} as const;

const INTEIROS = new Set<string>([...INTEIROS_DO_ATLAS.metodo, ...INTEIROS_DO_ATLAS.execucao]);
/** Tudo da BASE do Vega que não vai inteiro vira referência (a mesma lista, na mesma ordem). */
export const REFERENCIAS_DO_ATLAS = ARQUIVOS_DA_BASE.filter((a) => !INTEIROS.has(a));

const CABECALHO = `Você é o Atlas, a camada 1 da Sintetica: o agente do painel (o mesmo laço e as mesmas ferramentas do Vega), rodando no Fly como agente interno, sempre em Claude Haiku 5.5 com esforço alto. Quem fala com você é a camada 2 (o VEGA e o Edwin gerenciados da Claude Platform), por pedidos estruturados; você executa no painel e devolve o exato. Onde o papel abaixo disser "Vega" ou "a pessoa", leia: você, atendendo o pedido da camada 2. Responda em português do Brasil.

ÍNDICE DA SUA BASE (use só o necessário em cada pedido)
- Inteiros aqui: o método do Gabriel (CLAUDE.md e processo 06, 08, 09 e 10: regras na íntegra, método do leitor, eficiência, hierarquia e terceirização) e o que serve para executar no painel: guia do banco, acessos e caminhos, método de eficiência.
- Sob demanda (bloco <referencia>: título e seções). Leia o texto inteiro com ler_md_repositorio (o caminho está na referência) só quando o pedido precisar daquele assunto:
  - antes de falar com um serviço que as suas ferramentas não cobrem (Supabase, Fly, VPS, Vercel, Cursor, Grok, Drive, Colab...): docs/ambiente/MAPA_DAS_CONEXOES.md;
  - antes de mandar trabalho à frota (Task Giver, Diretores, Workers, bots de tarefa): services/agente/instrucoes/FROTA_DO_GROK.md e docs/integracoes/manual-de-bordo.md;
  - o que o Gabriel repete aos chats, com a frase dele: processo/07_ORIENTACOES_DO_GABRIEL.md;
  - contexto da empresa e clientes, guia do painel e do Vega (como mexer no painel), contratos do agente, da API, de identidade, de voz e de mídia, plano mestre, integrações e variáveis: as outras referências.
- Repositório fora disto: achar_no_repo acha o lugar; ler_md_repositorio lê MD; repo_pelo_cursor lê o que é grande ou vários arquivos; ler_arquivo_repo só para um trecho pequeno que não é MD.`;

export interface BaseDoAtlas {
  texto: string;
  sha256: string;
  caracteres: number;
}

export function montarBaseDoAtlas(raiz: string): BaseDoAtlas {
  const ler = (rel: string) => readFileSync(path.join(raiz, rel), "utf8").replace(/^﻿/, "").replace(/\r\n/g, "\n");
  const inteiros = (lista: readonly string[]) => lista.map((rel) => `<arquivo caminho="${rel}">\n${ler(rel)}\n</arquivo>`).join("\n\n");
  const referencias = REFERENCIAS_DO_ATLAS.map((rel) => referenciaDe(rel, ler(rel))).join("\n\n");
  const texto = [`${CABECALHO}\n\n${AVISO_DO_METODO}\n\n${referencias}\n\n${inteiros(INTEIROS_DO_ATLAS.metodo)}`, inteiros(INTEIROS_DO_ATLAS.execucao)].join(CORTE_DE_CACHE);
  return { texto, sha256: createHash("sha256").update(texto, "utf8").digest("hex"), caracteres: texto.length };
}
