// Os portais do Universo: derivados SÓ de dados que existem nos dois ambientes (nenhuma passagem decorativa).
//  - projeto: o planeta (ou estação) da galáxia e o cluster do projeto no mapa são o mesmo `projetos.slug`;
//  - agente: a lua/estação/diretor da galáxia e o nó da frota no mapa são o mesmo `agentes.slug` (o Spider incluído: a estação
//    dele na galáxia é o Spider no fim da teia do mapa).
// Conta pura, testada em tests/unit/universo.test.ts.
import { chaveDeAgente, chaveDeEmpresa, chaveDeProjeto, type Portal } from './tipos';

export interface DadoComNome {
  slug: string;
  nome: string;
}

/** O que a galáxia mostra (sai da frota e dos especialistas do Manual de Bordo). */
export interface DadosDaGalaxia {
  projetos: (DadoComNome & { estacao?: boolean })[];
  agentes: DadoComNome[];
}

/** O que o mapa do Spider mostra (sai do mundo montado: clusters de projeto e nós da teia). */
export interface DadosDoMapa {
  projetos: ReadonlySet<string>;
  agentes: ReadonlySet<string>;
}

/** Uma empresa que existe na carta comercial E tem planeta na galáxia (`projeto` é o slug do planeta dela na galáxia). */
export interface EmpresaDaCarta extends DadoComNome {
  projeto: string;
}

/**
 * Os portais da galáxia para a carta comercial (`empresa:<slug>`): o corpo de fora é o planeta do projeto do cliente, o de
 * dentro é a empresa na carta. Vêm antes dos demais para a aproximação do planeta de um cliente entrar na carta.
 */
export function montarPortaisDaCarta(galaxia: DadosDaGalaxia, empresas: readonly EmpresaDaCarta[]): Portal[] {
  const naGalaxia = new Map(galaxia.projetos.map((p) => [p.slug, p]));
  const vistos = new Set<string>();
  const portais: Portal[] = [];
  for (const e of empresas) {
    const planeta = naGalaxia.get(e.projeto);
    if (!planeta || vistos.has(e.slug)) continue;
    vistos.add(e.slug);
    portais.push({
      id: `empresa:${e.slug}`,
      dado: { tipo: 'empresa', slug: e.slug, nome: e.nome },
      a: { ambiente: 'galaxia', chave: chaveDeProjeto(e.projeto) },
      b: { ambiente: 'comercial', chave: chaveDeEmpresa(e.slug) },
      porque: `${e.nome} é a mesma empresa nos dois lugares: na galáxia é ${planeta.estacao ? 'a estação' : 'o planeta'} do cliente; na carta comercial é o negócio dela, com proposta, contrato, contatos e equipe.`,
    });
  }
  return portais;
}

export function montarPortais(galaxia: DadosDaGalaxia, mapa: DadosDoMapa, empresas: readonly EmpresaDaCarta[] = []): Portal[] {
  const portais: Portal[] = montarPortaisDaCarta(galaxia, empresas);
  const vistos = new Set<string>();
  for (const p of galaxia.projetos) {
    if (!mapa.projetos.has(p.slug) || vistos.has(`projeto:${p.slug}`)) continue;
    vistos.add(`projeto:${p.slug}`);
    portais.push({
      id: `projeto:${p.slug}`,
      dado: { tipo: 'projeto', slug: p.slug, nome: p.nome },
      a: { ambiente: 'galaxia', chave: chaveDeProjeto(p.slug) },
      b: { ambiente: 'spider', chave: chaveDeProjeto(p.slug) },
      porque: `${p.nome} é o mesmo projeto nos dois lugares: na galáxia é ${p.estacao ? 'a estação' : 'o planeta'} dele; no mapa do Spider é o cluster com todas as tarefas dele.`,
    });
  }
  for (const a of galaxia.agentes) {
    if (!mapa.agentes.has(a.slug) || vistos.has(`agente:${a.slug}`)) continue;
    vistos.add(`agente:${a.slug}`);
    portais.push({
      id: `agente:${a.slug}`,
      dado: { tipo: 'agente', slug: a.slug, nome: a.nome },
      a: { ambiente: 'galaxia', chave: chaveDeAgente(a.slug) },
      b: { ambiente: 'spider', chave: chaveDeAgente(a.slug) },
      porque:
        a.slug === 'spider'
          ? 'O Spider é o mesmo nos dois lugares: na galáxia é a estação dele no cinturão dos especialistas; no mapa é o Spider no fim da teia, de onde saem os fios até as empresas e a frota.'
          : `${a.nome} é o mesmo agente nos dois lugares: na galáxia é o corpo dele em órbita; no mapa é o nó dele na frota, com as tarefas e os logs.`,
    });
  }
  return portais;
}

/** Os portais que saem de um ambiente (o lado `a` ou `b` que está nele), já com o lado de cá e o de lá. */
export function portaisDoAmbiente(portais: Portal[], ambiente: Portal['a']['ambiente']) {
  return portais.flatMap((p) => {
    if (p.a.ambiente === ambiente) return [{ portal: p, de: p.a, para: p.b }];
    if (p.b.ambiente === ambiente) return [{ portal: p, de: p.b, para: p.a }];
    return [];
  });
}

/** O portal de um dado (`projeto:x` ou `agente:x`), para `?foco=` e para os botões "Ver no outro ambiente". */
export const portalDoDado = (portais: Portal[], chave: string) => portais.find((p) => p.id === chave) ?? null;
