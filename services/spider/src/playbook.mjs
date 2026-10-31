// O playbook do Spider em código: sintoma (padrão no texto do log) → causa provável → checagem → conserto. É o espelho de
// `agentes/spider/TREINAMENTO.md` (fato técnico, nunca proibição: R13). Cresce a cada incidente: acrescente a linha aqui
// e no TREINAMENTO. Usado para anexar a dica certa ao achado antes de gastar IA.

export const PLAYBOOK = [
  { nome: 'cache-frio', padrao: /cache[_ ]?(read|frio)|cache_write|chamada fria|BASE/i, causa: 'algo antes do system mudou (ferramentas, modelo, BASE) ou o TTL de 1 h passou', checagem: 'llm_usage da 1ª chamada; lista de ferramentas; cache-do-vega.json', conserto: 'restaurar a lista fixa de ferramentas; mudar a BASE só em lote; juntar pedidos' },
  { nome: 'comando-roubado', padrao: /pull_commands|comando (sumiu|roubado)|delivered/i, causa: 'quem só observa usou pull_commands (marca delivered) e roubou o comando', checagem: 'status do comando; quem chamou', conserto: 'observar com peek_commands e reenfileirar' },
  { nome: 'fly-unauthorized', padrao: /unauthorized|FLY_API_TOKEN/i, causa: 'FLY_API_TOKEN exportado (token de app não lista apps)', checagem: 'env | grep FLY', conserto: 'unset FLY_API_TOKEN e usar o login do flyctl' },
  { nome: 'deploy-arvore-velha', padrao: /404.*(manual|rota)|rota .* sumiu|deploy.*velh/i, causa: 'deploy a partir de árvore velha', checagem: 'git log origin/main..HEAD; versão no Fly', conserto: 'git fetch origin e git merge origin/main imediatamente antes do deploy' },
  { nome: 'producao-negada', padrao: /Production (Deploy|Reads)|permission .* denied by .* classifier/i, causa: 'o modo automático negou escrita ou leitura em produção', checagem: 'mensagem da negativa', conserto: 'avisar o Gabriel na hora com o comando pronto (R7)' },
  { nome: 'limite-de-conta', padrao: /limit[_ ]reached|rate.?limit|429|cota|quota|limite (da|de) conta/i, causa: 'a conta bateu o limite de uso da ferramenta', checagem: 'estado limit_reached nas execuções; conta usada', conserto: 'toda conta aceita muitas sessões: abrir chat novo, worktree e branch por frente; passar para a conta vizinha' },
  { nome: 'timeout', padrao: /timeout|timed out|ETIMEDOUT|demorou/i, causa: 'canal assíncrono lento ou serviço sobrecarregado', checagem: 'latência p95 do destino; sondas', conserto: 'paralelizar em vez de esperar em fila; conferir a sonda do serviço' },
  { nome: 'maquina-viva', padrao: /m[aá]quina viva|maquina-viva|galaxia-lod|final-alfa|pir[aâ]mide/i, causa: 'a máquina viva da galáxia não fechou um corpo: fila da VPS sem resposta, fábrica (fabrica.py) ou pirâmide (piramide.py) falhando, ou ciclo parado', checagem: 'node services/maquina-viva/bin/maquina-viva.mjs status; journalctl --user -u maquina-viva -n 80; painel.galaxia_pecas com estado erro', conserto: 'rodar `maquina-viva teste-sem-modelo` (L7) para separar a linha do gerador; `ciclo --so <corpo>` refaz um corpo' },
  { nome: 'permissao-banco', padrao: /42501|permission denied for (table|schema)/i, causa: 'service_role sem SELECT direto: as tabelas só se leem por função', checagem: 'função painel.* equivalente', conserto: 'usar a RPC (ou criar a função por migration)' },
  { nome: 'rotina-travada', padrao: /rotina .*running|running para sempre/i, causa: 'reinício da máquina durante o turno', checagem: 'last_run_at > 2 h', conserto: 'varredura com --consertar (destravar)' },
  { nome: 'maquina-sem-folga', padrao: /capacidade_delegar|sem folga|maquina_carga|maquina_memoria|estour(o|ar) (a )?(vps|m[aá]quina)/i, causa: 'tarefa pesada (build de app, teste longo, mídia) rodando na máquina que já está no limite', checagem: 'spider sondas; list_compute (VMs do Colab livres)', conserto: 'delegar: spider construir-app escolhe a VPS ou a VM do Colab livre; a máquina local do Gabriel nunca constrói' },
  { nome: 'replace-com-cifrao', padrao: /Too big|message\.text|20\.?000 characters/i, causa: 'String.replace com o dado no segundo argumento interpreta $& e $\' do JSON como padrão de troca e infla o texto', checagem: 'tamanho do pedido montado', conserto: 'trocar com função (.replace(x, () => dado)) e cortar o pedido em 19.900' },
  { nome: 'node-test-pasta', padrao: /Cannot find module .*[\\/]test\b/i, causa: 'node --test com a pasta como argumento falha no Node 24', checagem: 'versão do Node', conserto: 'node --test sem argumento, ou o padrão "test/**/*.test.ts"' },
  { nome: 'prompt-numeracao', padrao: /numeração quebrada|prompt_numeracao/i, causa: 'item acrescentado ou movido num prompt sem renumerar a lista', checagem: 'spider prompts', conserto: 'renumerar e atualizar as referências a "item N"; mudar o system esfria o cache uma vez: aplicar em lote' },
  { nome: 'agente-preso', padrao: /agente_preso|busy sem sinal|sem sinal h[aá]/i, causa: 'sessão importada como retrato ou bot que parou', checagem: 'saude_varredura (agente_preso)', conserto: 'marcar offline (--consertar)' },
];

/** A linha do playbook que casa com o texto (ou null). */
export function dicaDoPlaybook(texto) {
  const t = String(texto ?? '');
  return PLAYBOOK.find((p) => p.padrao.test(t)) ?? null;
}

export function dicaEmTexto(p) {
  return p ? `Causa provável: ${p.causa}. Checar: ${p.checagem}. Conserto: ${p.conserto}.` : '';
}
