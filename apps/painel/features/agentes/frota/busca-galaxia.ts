// Busca na galáxia (a mesma ideia da busca do mapa do Spider): cada corpo vira uma linha com o lugar dele no mundo, e a
// câmera voa até ali. Agentes orbitam, então a câmera vai ao corpo que eles orbitam (o planeta, a sede, o diretor).
import { posicaoDosServicos, todosOsCorpos, type Lua, type Sistema } from './galaxia';
import { NOME_DO_PAPEL, NOME_DO_TIPO } from './frota-api';
import type { EstadoDoServico } from './useConexoesDosServicos';

export interface Achado {
  id: string;
  titulo: string;
  sub: string;
  /** onde a câmera vai (o centro do corpo, ou do corpo que ele orbita) */
  x: number;
  y: number;
  /** meia largura do mundo que deve caber na tela ao chegar */
  raio: number;
  /** projeto a focar (abre o painel do projeto), quando o corpo é um projeto ou mora em um */
  foco: string | null;
  /** slug para o link "Ver no mapa do Spider" */
  slug: string | null;
  tipo: 'sol' | 'diretor' | 'planeta' | 'estacao' | 'sede' | 'especialista' | 'agente' | 'servico' | 'rele' | 'secao';
  /** quando o corpo é uma seção de projeto (estrutura no chão do planeta): a câmera voa até a base dela */
  secao?: { corpo: string; projeto: string };
}

const normalizar = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

const ROTULO_DO_ESTADO: Record<EstadoDoServico['status'], string> = { ok: 'ok', degraded: 'degradado', down: 'caído', unknown: 'sem verificação' };

/** O estado da conexão como texto do resultado da busca ("ok · 39 ms"); sem a conexão carregada, fica sem estado. */
const textoDoEstado = (e: EstadoDoServico | undefined): string | null => (e ? `${ROTULO_DO_ESTADO[e.status]}${e.latenciaMs != null ? ` · ${Math.round(e.latenciaMs)} ms` : ''}` : null);

const NOME_DO_TIPO_DE_SECAO: Record<string, string> = { admin: 'Admin', app: 'App', site: 'Site', api: 'API', portal: 'Portal', module: 'Módulo', agent: 'Agente', package: 'Pacote', infra: 'Infraestrutura' };
const NOME_DA_ESCALA = { regiao: 'região', cidade: 'cidade', complexo: 'complexo', obra: 'obra' } as const;

/** Todos os corpos do sistema que dá para achar, em ordem estável. `conexoes` (GET connections, por slug) põe o estado das estações de serviço no `sub`. */
export function corposDoSistema(s: Sistema, conexoes?: Map<string, EstadoDoServico>): Achado[] {
  const lista: Achado[] = [{ id: 'sol', titulo: 'Vega', sub: 'O sol: o cérebro do painel', x: s.geo.cx, y: s.geo.cy, raio: 190, foco: null, slug: null, tipo: 'sol' }];
  const agentesDe = (dono: Pick<Achado, 'x' | 'y' | 'foco' | 'titulo'>, luas: Lua[], raio: number) => {
    for (const l of todosOsCorpos(luas)) {
      const camada = l.tipo === 'estacao' ? 'Bot de tarefa' : l.tipo === 'worker' ? 'Worker' : l.tipo === 'fabrica' ? 'Indústria' : l.tipo === 'cruzador' ? 'Gerente' : 'Agente';
      lista.push({
        id: `agente:${l.a.slug}`,
        titulo: l.a.nome,
        sub: `${camada} · ${l.a.papel && l.a.papel !== 'hosted' ? NOME_DO_PAPEL[l.a.papel] : NOME_DO_TIPO[l.a.tipo]} · em ${dono.titulo}`,
        x: dono.x,
        y: dono.y,
        raio,
        foco: dono.foco,
        slug: l.a.slug,
        tipo: 'agente',
      });
    }
  };
  for (const k of s.comandos) {
    const base = { id: `diretor:${k.a.slug}`, titulo: k.a.nome, sub: 'Diretor central · estação de batalha', x: k.x, y: k.y, raio: 150, foco: null, slug: k.a.slug, tipo: 'diretor' as const };
    lista.push(base);
    agentesDe(base, k.luas, 150);
  }
  for (const p of s.planetas) {
    const base = {
      id: `projeto:${p.chave}`,
      titulo: p.nome,
      sub: p.forma === 'estacao' ? 'Projeto da Sintetica · estação' : p.vazio ? 'Cliente · planeta sem agente' : 'Cliente · planeta',
      x: p.x,
      y: p.y,
      raio: Math.max(120, p.tamanho * 1.8),
      foco: p.chave,
      slug: p.chave,
      tipo: (p.forma === 'estacao' ? 'estacao' : 'planeta') as Achado['tipo'],
    };
    lista.push(base);
    agentesDe(base, p.luas, base.raio);
    // as seções reais do projeto (Admin, App e WebApp, Site...): x e y são os do centro do planeta mais o da base no chão
    // (sem a rotação do chão; a câmera corrige na chegada, GalaxiaDaFrota.irAteSecao)
    for (const b of p.secoes ?? []) {
      lista.push({
        id: `secao:${b.corpo}`,
        titulo: b.s.nome,
        sub: `Seção · ${NOME_DO_TIPO_DE_SECAO[b.s.tipo] ?? b.s.tipo} · ${NOME_DA_ESCALA[b.escala]} · em ${p.nome}`,
        x: p.x + b.x,
        y: p.y + b.y,
        raio: Math.max(b.tamanho * 0.9, 12),
        foco: p.chave,
        slug: p.chave,
        tipo: 'secao',
        secao: { corpo: b.corpo, projeto: p.chave },
      });
    }
  }
  if (s.sede) {
    const base = { id: 'sede', titulo: s.sede.nome, sub: 'Sede da Sintetica · o próprio painel', x: s.sede.x, y: s.sede.y, raio: 160, foco: s.sede.chave, slug: s.sede.chave, tipo: 'sede' as const };
    lista.push(base);
    agentesDe(base, s.sede.luas, 160);
    for (const { servico: sv, x, y } of posicaoDosServicos(s.sede)) lista.push({ id: `servico:${sv.id}`, titulo: sv.nome, sub: ['Estação da sede', textoDoEstado(conexoes?.get(sv.conexao)), sv.papel].filter(Boolean).join(' · '), x, y, raio: 40, foco: s.sede.chave, slug: null, tipo: 'servico' });
  }
  for (const e of s.especialistas) {
    const base = { id: `especialista:${e.slug}`, titulo: e.nome, sub: e.narrativa ?? 'Especialista', x: e.x, y: e.y, raio: 130, foco: e.projeto, slug: e.slug, tipo: 'especialista' as const };
    lista.push(base);
    agentesDe(base, e.luas, 130);
  }
  s.estacoes.forEach((e, i) => lista.push({ id: e.id, titulo: `Estação do Vega ${i + 1}`, sub: 'Relé de comando: daqui saem as naves', x: e.x, y: e.y, raio: 140, foco: null, slug: null, tipo: 'rele' }));
  return lista;
}

/** Até `max` achados para o texto: começa-com primeiro, depois contém no nome, depois no resto. Texto curto demais não acha nada. */
export function buscarNaGalaxia(corpos: Achado[], texto: string, max = 8): Achado[] {
  const q = normalizar(texto);
  if (q.length < 2) return [];
  const pontos = (c: Achado) => {
    const t = normalizar(c.titulo);
    if (t === q) return 0;
    if (t.startsWith(q)) return 1;
    if (t.split(/[\s·\-_/]+/).some((p) => p.startsWith(q))) return 2;
    if (t.includes(q)) return 3;
    if (normalizar(c.sub).includes(q)) return 4;
    return 9;
  };
  return corpos
    .map((c) => ({ c, p: pontos(c) }))
    .filter((x) => x.p < 9)
    .sort((a, b) => a.p - b.p || (a.c.tipo === 'agente' ? 1 : 0) - (b.c.tipo === 'agente' ? 1 : 0) || a.c.titulo.localeCompare(b.c.titulo, 'pt-BR'))
    .slice(0, max)
    .map((x) => x.c);
}
