// Agentes por conta de API: o que roda onde HOJE (fato) e a PROPOSTA para a conta da HermesAI (não decidida).
// Espelho de `docs/integracoes/agentes-por-conta-de-api.md`: se um mudar, o outro muda junto. A decisão é do Gabriel.

export interface AgenteDeHoje {
  agente: string;
  onde: string;
  conta: string;
  modelo: string;
  custo: string;
}

export const AGENTES_DE_HOJE: AgenteDeHoje[] = [
  { agente: 'VEGA gerenciado', onde: 'Claude Platform', conta: 'Fernando', modelo: 'Haiku 5.5 médio, conselheiro Opus 5.5', custo: 'US$ 0,0035 a 0,05 por sessão de teste' },
  { agente: 'Edwin gerenciado', onde: 'Claude Platform', conta: 'Fernando', modelo: 'Haiku 5.5 médio', custo: '≈ US$ 0,003 a 0,005 por sessão de teste' },
  { agente: 'Spider gerenciado', onde: 'Claude Platform (acordado pela VPS)', conta: 'Fernando', modelo: 'Sonnet 5.5 baixo, conselheiro Opus 5.5', custo: '≈ US$ 0,05 a 0,09 por turno' },
  { agente: 'Distilla gerenciada', onde: 'Claude Platform', conta: 'Fernando', modelo: 'Sonnet 5.5 alto', custo: 'não medido' },
  { agente: 'Atlas', onde: 'Fly sintetica-atlas', conta: 'Fernando', modelo: 'Haiku 5.5 alto', custo: 'US$ 0,003 a 0,015 por pedido simples' },
  { agente: 'VEGA de produção', onde: 'VPS e Fly do painel', conta: 'Fernando', modelo: 'Haiku no mínimo; Opus só por consulta', custo: '≈ US$ 0,15 por conversa' },
  { agente: 'Distilla antiga', onde: 'agente do painel', conta: 'Gabriel', modelo: 'Sonnet alto', custo: 'única coisa da conta do Gabriel' },
];

export interface AgentePropostoNaHermes {
  nome: string;
  serve: string;
  modelo: string;
  porCausaDoCredito: string;
}

export const AGENTES_PROPOSTOS: AgentePropostoNaHermes[] = [
  { nome: 'Revisor', serve: 'Revisão profunda de cada push na main e de cada branch antes do merge: correção, regressão, segurança e as regras do método.', modelo: 'Opus 5.5 alto (Sonnet 5.5 médio no trivial)', porCausaDoCredito: 'Opus lendo o diff inteiro com o contexto do repositório' },
  { nome: 'Juiz', serve: 'A cada versão nova de VEGA, Edwin, Spider, Distilla ou Atlas, roda os testes de comportamento e dá nota por rubrica.', modelo: 'Opus 5.5 médio como juiz', porCausaDoCredito: 'muitas sessões de teste por versão, com juiz de nível alto' },
  { nome: 'Triagem', serve: 'Classifica em lote as conversas do WhatsApp e atualiza o que o CRM precisa saber (etapa, próximo passo, risco).', modelo: 'Haiku 5.5 médio, em lote', porCausaDoCredito: 'milhares de conversas por noite' },
  { nome: 'Arquiteto', serve: 'Recebe uma demanda grande e devolve o plano: branches e sessões em paralelo, MD de execução e ordem de testes.', modelo: 'Opus 5.5 alto, só sob demanda', porCausaDoCredito: 'planos longos com conselheiro, sem medo do custo' },
  { nome: 'Cofre-fiscal (opcional)', serve: 'Lê Contas e Créditos: crédito acabando, chave perto de vencer, conta em limite; abre notificação com os passos.', modelo: 'Haiku 5.5 baixo', porCausaDoCredito: 'quase nada; só se o Gabriel quiser leitura por modelo' },
];

export const NOTA_DA_PROPOSTA =
  'Proposta, ainda não decidida. Nenhum agente da HermesAI existe. Os cinco são novos (nenhuma cópia dos que rodam hoje) e os custos deles não foram medidos. Depois da decisão do Gabriel, o assistente cria cada um na conta.';
