// Cada tela de operação: carregando, dados, vazio (só quando a API respondeu vazio), erro com "Tentar de novo",
// API fora do ar sem dado de exemplo, e demonstração só com a chave ligada (sem chamar a API).
import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TaskManager } from '../../features/tarefas/TaskManager';
import { ProjectList } from '../../features/projetos/ProjectList';
import { AgentManager } from '../../features/agentes/AgentManager';
import { ExecutionManager } from '../../features/execucoes/ExecutionManager';
import { ColabDashboard } from '../../features/colab/ColabDashboard';
import { ContinuityDashboard } from '../../features/continuidade/ContinuityDashboard';
import { ConnectionsDashboard } from '../../features/conexoes/ConnectionsDashboard';
import { CostDashboard } from '../../features/custos/CostDashboard';
import CentroDeComandoPage from '../../app/(painel)/comando/page';
import { INITIAL_TASKS } from '../../features/tarefas/fixtures';
import { INITIAL_PROJECTS } from '../../features/projetos/fixtures';
import { INITIAL_AGENTS } from '../../features/agentes/fixtures';
import { INITIAL_EVENTS } from '../../features/execucoes/fixtures';
import { MOCK_COLAB_JOBS } from '../../features/colab/mock-colab';
import { MOCK_CONNECTIONS } from '../../features/conexoes/mock-conexoes';
import { MOCK_CONTINUITY_DOCS } from '../../features/continuidade/mock-continuidade';
import { MOCK_AGENTS } from '../../lib/mock-data';
import { FakeEventSource } from './helpers/fake-event-source';
import { type Rota, erroDaApi, instalarApiFalsa, lista, redeCaida } from './helpers/fake-api';
import {
  AGENTE,
  COMANDO_PENDENTE,
  COLAB_JOB,
  CONEXAO,
  CONTA,
  DEMANDA,
  DOC,
  DOC_ANTERIOR,
  EVENTO,
  PACKET,
  PROJETO,
  RUN,
  TAREFA,
  USO_POR_CAMADA,
  USO_POR_DIA,
  USO_POR_MODELO,
} from './helpers/dados';

interface Tela {
  nome: string;
  Componente: React.ComponentType;
  /** rotas com dados */
  comDados: Rota[];
  /** rotas que a tela chama, todas respondendo vazio */
  vazias: Rota[];
  textoDosDados: string;
  textoVazio: string;
  textoErro: string;
  /** textos de exemplo que nunca podem aparecer fora da demonstração */
  textosDeExemplo: string[];
  /** texto de exemplo que tem de aparecer na demonstração */
  textoDemo: string;
}

const usoVazio = { from: null, to: null, group: 'day', total: { cost_usd: 0, input_tokens: 0, output_tokens: 0, cache_write_tokens: 0, cache_read_tokens: 0, calls: 0 }, groups: [] };

const TELAS: Tela[] = [
  {
    nome: 'Tarefas',
    Componente: TaskManager,
    comDados: [lista('tasks', [TAREFA]), lista('runs', [RUN]), lista('agents', [AGENTE]), lista('packets', [PACKET])],
    vazias: [lista('tasks', []), lista('runs', []), lista('agents', []), lista('packets', [])],
    textoDosDados: 'Tarefa da API falsa',
    textoVazio: 'Nenhuma tarefa cadastrada',
    textoErro: 'Erro ao carregar tarefas',
    textosDeExemplo: INITIAL_TASKS.map((t) => t.title),
    textoDemo: INITIAL_TASKS[0].title,
  },
  {
    nome: 'Projetos',
    Componente: ProjectList,
    comDados: [lista('projects', [PROJETO]), lista('demands', [DEMANDA]), lista('tasks', [TAREFA])],
    vazias: [lista('projects', []), lista('demands', []), lista('tasks', [])],
    textoDosDados: 'Painel A2A de Teste',
    textoVazio: 'Nenhum projeto cadastrado',
    textoErro: 'Erro ao carregar projetos',
    textosDeExemplo: INITIAL_PROJECTS.map((p) => p.name),
    textoDemo: INITIAL_PROJECTS[0].name,
  },
  {
    nome: 'Agentes',
    Componente: AgentManager,
    comDados: [lista('agents', [AGENTE]), lista('accounts', [CONTA]), lista('runs', [RUN]), lista('tasks', [TAREFA])],
    vazias: [lista('agents', []), lista('accounts', []), lista('runs', []), lista('tasks', [])],
    textoDosDados: 'Agente da API falsa',
    textoVazio: 'Nenhum agente registrado',
    textoErro: 'Erro ao obter agentes',
    textosDeExemplo: INITIAL_AGENTS.map((a) => a.display_name),
    textoDemo: INITIAL_AGENTS[0].display_name,
  },
  {
    nome: 'Execuções',
    Componente: ExecutionManager,
    comDados: [lista('events', [EVENTO]), lista('runs', [RUN]), lista('agents', [AGENTE]), lista('projects', [PROJETO]), lista('tasks', [TAREFA])],
    vazias: [lista('events', []), lista('runs', []), lista('agents', []), lista('projects', []), lista('tasks', [])],
    textoDosDados: 'Evento da API falsa na metade',
    textoVazio: 'Nenhum evento registrado',
    textoErro: 'Erro ao carregar execuções e eventos',
    textosDeExemplo: INITIAL_EVENTS.slice(0, 4).map((e) => e.summary),
    textoDemo: INITIAL_EVENTS[0].summary,
  },
  {
    nome: 'Colab',
    Componente: ColabDashboard,
    comDados: [lista('colab/jobs', [COLAB_JOB]), lista('projects', [PROJETO]), lista('tasks', [TAREFA])],
    vazias: [lista('colab/jobs', []), lista('projects', []), lista('tasks', [])],
    textoDosDados: 'sessao-colab-da-api-falsa',
    textoVazio: 'Nenhum job do Colab ainda',
    textoErro: 'Erro ao carregar os jobs do Colab',
    textosDeExemplo: MOCK_COLAB_JOBS.map((j) => j.session_name),
    textoDemo: MOCK_COLAB_JOBS[0].session_name,
  },
  {
    nome: 'Continuidade',
    Componente: ContinuityDashboard,
    comDados: [
      lista('continuity', [DOC, DOC_ANTERIOR]),
      lista('projects', [PROJETO]),
      { caminho: 'continuity/doc-2', resposta: { ...DOC, project_id: 'p-1', content_md: '# Texto completo da API falsa' } },
      { caminho: 'continuity/doc-1', resposta: { ...DOC_ANTERIOR, project_id: 'p-1', content_md: '# Texto antigo' } },
      lista('packets', []),
    ],
    vazias: [lista('continuity', []), lista('projects', []), lista('packets', [])],
    textoDosDados: 'Resumo do documento da API falsa',
    textoVazio: 'Nenhum documento de continuidade',
    textoErro: 'Erro ao carregar a continuidade',
    textosDeExemplo: MOCK_CONTINUITY_DOCS.map((d) => d.structured.summary),
    textoDemo: MOCK_CONTINUITY_DOCS[0].structured.summary,
  },
  {
    nome: 'Conexões',
    Componente: ConnectionsDashboard,
    comDados: [lista('connections', [CONEXAO])],
    vazias: [lista('connections', [])],
    textoDosDados: 'Conexão da API falsa',
    textoVazio: 'Nenhuma conexão cadastrada',
    textoErro: 'Erro ao carregar as conexões',
    textosDeExemplo: MOCK_CONNECTIONS.map((c) => c.name),
    textoDemo: MOCK_CONNECTIONS[0].name,
  },
  {
    nome: 'Custos',
    Componente: CostDashboard,
    comDados: [
      { caminho: /^usage\?.*group=day/, resposta: USO_POR_DIA },
      { caminho: /^usage\?.*group=layer/, resposta: USO_POR_CAMADA },
      { caminho: /^usage\?.*group=model/, resposta: USO_POR_MODELO },
    ],
    vazias: [
      { caminho: /^usage\?.*group=day/, resposta: usoVazio },
      { caminho: /^usage\?.*group=layer/, resposta: { ...usoVazio, group: 'layer' } },
      { caminho: /^usage\?.*group=model/, resposta: { ...usoVazio, group: 'model' } },
    ],
    textoDosDados: 'modelo-de-teste',
    textoVazio: 'Nenhum uso de LLM no período',
    textoErro: 'Erro ao carregar os custos',
    textosDeExemplo: ['modelo-exemplo-pequeno', 'modelo-exemplo-medio', 'modelo-exemplo-grande'],
    textoDemo: 'modelo-exemplo-medio',
  },
  {
    nome: 'Centro de comando',
    Componente: CentroDeComandoPage,
    comDados: [
      lista('agents', [AGENTE]),
      lista('runs', [RUN]),
      lista('commands', [COMANDO_PENDENTE]),
      lista('tasks', [TAREFA]),
      { caminho: /^usage\?/, resposta: USO_POR_DIA },
    ],
    vazias: [lista('agents', []), lista('runs', []), lista('commands', []), lista('tasks', []), { caminho: /^usage\?/, resposta: usoVazio }],
    textoDosDados: 'Agente da API falsa',
    textoVazio: 'A API respondeu e ainda não há agentes na rede.',
    textoErro: 'Erro ao carregar o centro de comando',
    textosDeExemplo: MOCK_AGENTS.map((a) => a.roleName),
    textoDemo: MOCK_AGENTS[0].roleName,
  },
];

beforeEach(() => {
  FakeEventSource.instalar();
});

describe.each(TELAS)('tela $nome', (t) => {
  it('mostra carregando enquanto a API não responde (sem dado, sem erro, sem exemplo)', async () => {
    instalarApiFalsa();
    const vaiParaSempre = vi.fn(() => new Promise<Response>(() => {}));
    vi.stubGlobal('fetch', vaiParaSempre);
    const { container } = render(<t.Componente />);
    expect(vaiParaSempre).toHaveBeenCalled();
    expect(container.textContent).not.toContain(t.textoDosDados);
    expect(container.textContent).not.toContain(t.textoErro);
    for (const exemplo of t.textosDeExemplo) expect(container.textContent).not.toContain(exemplo);
  });

  it('mostra os dados que a API devolveu', async () => {
    const api = instalarApiFalsa(t.comDados);
    render(<t.Componente />);
    expect((await screen.findAllByText(t.textoDosDados, { exact: false })).length).toBeGreaterThan(0);
    expect(api.chamadas.length).toBeGreaterThan(0);
    expect(screen.queryByText(t.textoErro)).toBeNull();
  });

  it('mostra vazio só porque a API respondeu vazio', async () => {
    instalarApiFalsa(t.vazias);
    render(<t.Componente />);
    expect(await screen.findByText(t.textoVazio)).toBeTruthy();
    expect(screen.queryByText(t.textoErro)).toBeNull();
  });

  it('mostra erro com "Tentar de novo" e refaz a busca ao clicar', async () => {
    const api = instalarApiFalsa([{ caminho: /.*/, ...erroDaApi(502, 'upstream_failed', 'Falha de comunicação com o serviço de retaguarda.') }]);
    render(<t.Componente />);
    expect(await screen.findByText(t.textoErro)).toBeTruthy();
    expect(screen.getByText(/retaguarda/)).toBeTruthy();
    const antes = api.chamadas.length;

    api.definir(...t.comDados);
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect((await screen.findAllByText(t.textoDosDados, { exact: false })).length).toBeGreaterThan(0);
    expect(api.chamadas.length).toBeGreaterThan(antes);
    expect(screen.queryByText(t.textoErro)).toBeNull();
  });

  it('API fora do ar: erro na tela e nenhum dado de exemplo', async () => {
    redeCaida();
    const { container } = render(<t.Componente />);
    expect(await screen.findByText(t.textoErro)).toBeTruthy();
    for (const exemplo of t.textosDeExemplo) expect(container.textContent).not.toContain(exemplo);
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeTruthy();
  });

  it('demonstração: só com a chave ligada, mostra o exemplo e não chama a API nem abre o fluxo', async () => {
    vi.stubEnv('NEXT_PUBLIC_PAINEL_DEMO', '1');
    const api = instalarApiFalsa(t.comDados);
    render(<t.Componente />);
    expect((await screen.findAllByText(t.textoDemo, { exact: false })).length).toBeGreaterThan(0);
    expect(api.chamadas).toHaveLength(0);
    expect(FakeEventSource.instancias).toHaveLength(0);
    expect(screen.queryByText(t.textoErro)).toBeNull();
  });

  it('sem a chave a API falsa é usada e o exemplo não aparece', async () => {
    vi.stubEnv('NEXT_PUBLIC_PAINEL_DEMO', '');
    instalarApiFalsa(t.comDados);
    const { container } = render(<t.Componente />);
    await screen.findAllByText(t.textoDosDados, { exact: false });
    for (const exemplo of t.textosDeExemplo) expect(container.textContent).not.toContain(exemplo);
  });
});
