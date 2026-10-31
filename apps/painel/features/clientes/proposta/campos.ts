// Área Proposta do negócio (C4): tipos, mapa de campos por etapa da esteira e chamadas à painel-api.
// Os campos saem do método (docs/comercial/propostas-e-contratos.md). O cadastro da empresa (razão social, CNPJ),
// quem decide e o ticket de referência vêm do cliente e do negócio, não se repetem aqui.

import { apiRequest } from '../../../lib/http';
import type { Etapa, Resultado } from '../types';

export type TipoDeProposta = 'facilitada' | 'contrato';
export type Fase = 'briefing' | 'completa' | 'contrato' | 'encerrada';
export type TipoDeEntrada = 'text' | 'audio' | 'document';
export type EstadoDaVersao = 'generating' | 'drafted' | 'building' | 'ready' | 'error';

/** Execução principal do escopo: uma frente de trabalho que a Sintetica vai executar. */
export interface Execucao {
  nome: string;
  descricao: string;
  /** fase ou prazo (ex.: "Semana 1", "Mês 2", "Fase 1") */
  fase: string;
  /** valor separado, quando houver (ex.: "R$ 600/mês") */
  valor: string;
}

export interface Entrada {
  id: string;
  kind: TipoDeEntrada;
  text?: string;
  url?: string;
  nome?: string;
  tipo?: string;
  tamanho?: number;
  created_at: string;
}

export interface VersaoDaProposta {
  id: string;
  version: number;
  kind: TipoDeProposta;
  number: string;
  status: EstadoDaVersao;
  stage: string | null;
  director: string | null;
  via: 'frota' | 'vega';
  title: string | null;
  summary: string | null;
  gdoc_url: string | null;
  docx_url: string | null;
  thread_id: string | null;
  error: string | null;
  created_at: string;
  finished_at: string | null;
}

export interface PacoteDaProposta {
  proposal: { id: string | null; kind: TipoDeProposta; fields: Record<string, unknown>; inputs: Entrada[]; updated_at: string | null };
  versions: VersaoDaProposta[];
  deal: { stage: Etapa; outcome: Resultado; decision_maker: string | null; ticket_ref_min_cents: number | null; ticket_ref_max_cents: number | null; ticket_kind: string };
  client: { slug: string; name: string; legal_name: string | null; cnpj: string | null; drive_folder_id: string | null };
}

/** A fase da área muda com a etapa do negócio. */
export function faseDoNegocio(stage: Etapa, outcome: Resultado): Fase {
  if (outcome === 'lost') return 'encerrada';
  if (outcome === 'won' || stage === 'closed') return 'contrato';
  if (stage === 'inbound' || stage === 'contacted') return 'briefing';
  return 'completa';
}

export const DESCRICAO_DA_FASE: Record<Fase, string> = {
  briefing: 'Briefing: o básico do que o cliente quer. A geração abre no Follow-up.',
  completa: 'Proposta: campos completos, geração e versões.',
  contrato: 'Negócio ganho: os campos viram contrato de prestação de serviços.',
  encerrada: 'Negócio perdido: só o histórico das versões.',
};

export interface DefinicaoDeCampo {
  chave: string;
  rotulo: string;
  dica: string;
  fases: Fase[];
  longo?: boolean;
}

// Campos de texto da proposta, na ordem da tela. As execuções têm editor próprio.
export const CAMPOS: DefinicaoDeCampo[] = [
  { chave: 'objetivo', rotulo: 'Objetivo', dica: 'O problema do cliente e o resultado que ele quer, em uma ou duas frases', fases: ['briefing', 'completa', 'contrato'], longo: true },
  { chave: 'prazo_desejado', rotulo: 'Quando quer começar', dica: 'Ex.: antes do Réveillon', fases: ['briefing'] },
  { chave: 'orcamento_indicado', rotulo: 'Orçamento que o cliente indicou', dica: 'Se ele falou um número', fases: ['briefing'] },
  { chave: 'titulo', rotulo: 'Título da proposta', dica: 'Nome da solução em uma linha', fases: ['completa', 'contrato'] },
  { chave: 'contato', rotulo: 'A/C (contato)', dica: 'Quem recebe a proposta', fases: ['completa'] },
  { chave: 'implantacao', rotulo: 'Implantação', dica: 'Pagamento único, se houver (ex.: R$ 4.000 ou ~~R$ 3 a 6 mil~~)', fases: ['completa', 'contrato'] },
  { chave: 'mensalidade', rotulo: 'Mensalidade', dica: 'Ex.: R$ 2.000,00/mês', fases: ['completa', 'contrato'] },
  { chave: 'variaveis', rotulo: 'Custos variáveis', dica: 'Tokens de IA, mídia, WhatsApp, APIs: cota ou faixa', fases: ['completa', 'contrato'] },
  { chave: 'vigencia', rotulo: 'Vigência', dica: 'Ex.: 3 meses renováveis; 12 meses; prazo indeterminado', fases: ['completa', 'contrato'] },
  { chave: 'minimo_meses', rotulo: 'Permanência mínima', dica: 'Ex.: 6 meses', fases: ['completa', 'contrato'] },
  { chave: 'pagamento', rotulo: 'Pagamento', dica: 'Ex.: Pix ou link de cartão, todo dia 10, com nota fiscal', fases: ['completa', 'contrato'] },
  { chave: 'inicio', rotulo: 'Início', dica: 'Ex.: até 5 dias úteis depois do aceite', fases: ['completa', 'contrato'] },
  { chave: 'validade', rotulo: 'Validade da proposta', dica: '15 dias (padrão) ou 30 para projeto', fases: ['completa'] },
  { chave: 'reajuste', rotulo: 'Reajuste', dica: 'Anual pelo IPCA (padrão do modelo)', fases: ['contrato'] },
  { chave: 'sede', rotulo: 'Sede do cliente', dica: 'Endereço completo, cidade/UF, CEP', fases: ['contrato'] },
  { chave: 'representante', rotulo: 'Representante que assina', dica: 'Nome, cargo e CPF', fases: ['contrato'] },
  { chave: 'data_assinatura', rotulo: 'Data da assinatura', dica: 'Se já combinada', fases: ['contrato'] },
  { chave: 'fora', rotulo: 'Fora do escopo', dica: 'Um item por linha', fases: ['completa', 'contrato'], longo: true },
  { chave: 'precisamos', rotulo: 'O que precisamos do cliente', dica: 'Acessos, materiais, quem aprova; um por linha', fases: ['completa'], longo: true },
  { chave: 'observacoes', rotulo: 'Observações para o Vega', dica: 'Tom, o que destacar, o que evitar', fases: ['briefing', 'completa', 'contrato'], longo: true },
];

export function camposDaFase(f: Fase): DefinicaoDeCampo[] {
  return CAMPOS.filter((c) => c.fases.includes(f));
}

/** Na fase de briefing a execução tem só nome e descrição; nas outras, também fase/prazo e valor. */
export const execucaoCompleta = (f: Fase) => f === 'completa' || f === 'contrato';

export const EXECUCAO_VAZIA: Execucao = { nome: '', descricao: '', fase: '', valor: '' };

export function lerExecucoes(campos: Record<string, unknown>): Execucao[] {
  const l = campos.execucoes;
  if (!Array.isArray(l)) return [];
  return l.map((e) => {
    const o = (e ?? {}) as Record<string, unknown>;
    const t = (k: string) => (typeof o[k] === 'string' ? (o[k] as string) : '');
    return { nome: t('nome'), descricao: t('descricao'), fase: t('fase'), valor: t('valor') };
  });
}

/** Campos para gravar: texto aparado, execuções sem linhas vazias, chaves vazias fora. */
export function camposParaGravar(textos: Record<string, string>, execucoes: Execucao[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(textos)) if (v.trim()) out[k] = v.trim();
  const ex = execucoes
    .map((e) => ({ nome: e.nome.trim(), descricao: e.descricao.trim(), fase: e.fase.trim(), valor: e.valor.trim() }))
    .filter((e) => e.nome || e.descricao)
    .map((e) => Object.fromEntries(Object.entries(e).filter(([, v]) => v)));
  if (ex.length) out.execucoes = ex;
  return out;
}

export function textosDosCampos(campos: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const c of CAMPOS) out[c.chave] = typeof campos[c.chave] === 'string' ? (campos[c.chave] as string) : '';
  return out;
}

export const NOME_DO_ESTADO: Record<EstadoDaVersao, string> = {
  generating: 'na frota',
  drafted: 'montando o documento',
  building: 'montando o documento',
  ready: 'pronta',
  error: 'com erro',
};

/** Ainda em andamento: com a frota (Grok e Workers gratuitos) ou na montagem do .docx pelo painel. */
export const emAndamento = (s: EstadoDaVersao) => s === 'generating' || s === 'drafted' || s === 'building';

// ---------------------------------------------------------------- painel-api
const rota = (dealId: string) => `crm/deals/${encodeURIComponent(dealId)}/proposal`;

export function buscarProposta(dealId: string, signal?: AbortSignal) {
  return apiRequest<PacoteDaProposta>(rota(dealId), { signal });
}

export function salvarProposta(dealId: string, corpo: { kind?: TipoDeProposta; fields?: Record<string, unknown>; add_input?: Omit<Entrada, 'id' | 'created_at'>; remove_input?: string }) {
  return apiRequest<PacoteDaProposta>(rota(dealId), { method: 'PATCH', json: corpo });
}

export function gerarProposta(dealId: string) {
  return apiRequest<{ version_id: string; number: string; version: number; kind: TipoDeProposta; thread_id: string; via: string; director: string | null; director_name: string | null }>(`${rota(dealId)}/generate`, { method: 'POST' });
}
