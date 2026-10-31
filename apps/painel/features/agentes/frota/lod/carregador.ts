// O carregador de ladrilhos: fila por prioridade (o centro da tela primeiro, 6 ao mesmo tempo, cancela o que saiu da vista),
// memória com orçamento e descarte do menos usado (LRU, nunca o que está na tela) e disco pela Cache API do navegador
// (o Storage do Supabase responde `no-cache`, então sem ela cada visita baixaria tudo de novo).

import { noProximoQuadro } from './piramide';

export const BYTES_POR_LADRILHO = 512 * 512 * 4;
export const ORCAMENTO_MB = { mesa: 192, toque: 96 } as const;
export const PEDIDOS_JUNTOS = 6;
const CACHE_DO_DISCO = 'galaxia-lod-v1';

/** Orçamento LRU puro: guarda chaves com custo, descarta as mais antigas que não estão em uso. */
export class OrcamentoLRU {
  private itens = new Map<string, number>();
  private total = 0;
  constructor(
    private limite: number,
    private aoDescartar: (chave: string) => void = () => undefined,
  ) {}
  get usado() {
    return this.total;
  }
  tem(chave: string) {
    return this.itens.has(chave);
  }
  /** Marca como recém-usada (vai para o fim da fila de descarte). */
  tocar(chave: string) {
    const c = this.itens.get(chave);
    if (c === undefined) return;
    this.itens.delete(chave);
    this.itens.set(chave, c);
  }
  guardar(chave: string, custo: number, emUso: (chave: string) => boolean) {
    if (this.itens.has(chave)) this.total -= this.itens.get(chave)!;
    this.itens.delete(chave);
    this.itens.set(chave, custo);
    this.total += custo;
    this.aparar(emUso);
  }
  aparar(emUso: (chave: string) => boolean) {
    if (this.total <= this.limite) return;
    for (const [chave, custo] of this.itens) {
      if (this.total <= this.limite) break;
      if (emUso(chave)) continue;
      this.itens.delete(chave);
      this.total -= custo;
      this.aoDescartar(chave);
    }
  }
}

interface Pedido {
  url: string;
  prioridade: number;
  donos: Set<string>;
}

type Ouvinte = () => void;

/** Um carregador por página (a galáxia). Os componentes pedem, marcam o que está na tela e ouvem quando algo chega. */
export class CarregadorDeLadrilhos {
  private prontos = new Map<string, string>();
  private fila = new Map<string, Pedido>();
  private andando = new Set<string>();
  private emUsoPorDono = new Map<string, Set<string>>();
  private ouvintes = new Set<Ouvinte>();
  private lru: OrcamentoLRU;
  private aviso = false;

  constructor(
    limiteBytes: number,
    private baixar: (url: string) => Promise<string> = baixarComDisco,
    private soltar: (objeto: string) => void = (o) => {
      if (o.startsWith('blob:')) URL.revokeObjectURL(o);
    },
  ) {
    this.lru = new OrcamentoLRU(limiteBytes, (url) => {
      const o = this.prontos.get(url);
      this.prontos.delete(url);
      if (o) this.soltar(o);
    });
  }

  /** O endereço local (blob:) do ladrilho, se já chegou. */
  pronto(url: string): string | undefined {
    const o = this.prontos.get(url);
    if (o) this.lru.tocar(url);
    return o;
  }

  /** O dono passa a querer só estes ladrilhos (já na ordem de prioridade); o que ele queria antes e ninguém mais quer sai da fila. */
  pedir(dono: string, urls: string[]) {
    for (const p of this.fila.values()) p.donos.delete(dono);
    urls.forEach((url, i) => {
      if (this.prontos.has(url) || this.andando.has(url)) return;
      const p = this.fila.get(url);
      if (p) {
        p.donos.add(dono);
        p.prioridade = Math.min(p.prioridade, i);
      } else this.fila.set(url, { url, prioridade: i, donos: new Set([dono]) });
    });
    for (const [url, p] of this.fila) if (p.donos.size === 0) this.fila.delete(url);
    this.andar();
  }

  /** O que o dono desenha agora: não pode ser descartado. */
  usar(dono: string, urls: string[]) {
    this.emUsoPorDono.set(dono, new Set(urls));
  }

  largar(dono: string) {
    this.emUsoPorDono.delete(dono);
    this.pedir(dono, []);
  }

  ouvir(f: Ouvinte) {
    this.ouvintes.add(f);
    return () => {
      this.ouvintes.delete(f);
    };
  }

  get estado() {
    return { prontos: this.prontos.size, fila: this.fila.size, andando: this.andando.size, bytes: this.lru.usado };
  }

  private emUso = (url: string) => {
    for (const s of this.emUsoPorDono.values()) if (s.has(url)) return true;
    return false;
  };

  private andar() {
    while (this.andando.size < PEDIDOS_JUNTOS && this.fila.size > 0) {
      let melhor: Pedido | undefined;
      for (const p of this.fila.values()) if (!melhor || p.prioridade < melhor.prioridade) melhor = p;
      if (!melhor) return;
      const { url } = melhor;
      this.fila.delete(url);
      this.andando.add(url);
      this.baixar(url)
        .then((objeto) => {
          this.prontos.set(url, objeto);
          this.lru.guardar(url, BYTES_POR_LADRILHO, this.emUso);
          this.avisar();
        })
        .catch(() => undefined)
        .finally(() => {
          this.andando.delete(url);
          this.andar();
        });
    }
  }

  /** Um aviso por quadro, por mais ladrilhos que cheguem juntos. */
  private avisar() {
    if (this.aviso) return;
    this.aviso = true;
    noProximoQuadro(() => {
      this.aviso = false;
      for (const f of this.ouvintes) f();
    });
  }
}

/** Disco primeiro (Cache API), rede depois; decodifica antes de entregar para o ladrilho não aparecer pela metade. */
export async function baixarComDisco(url: string): Promise<string> {
  let resposta: Response | undefined;
  let cache: Cache | undefined;
  try {
    cache = typeof caches !== 'undefined' ? await caches.open(CACHE_DO_DISCO) : undefined;
    resposta = await cache?.match(url);
  } catch {
    cache = undefined;
  }
  if (!resposta) {
    resposta = await fetch(url, { mode: 'cors' });
    if (!resposta.ok) throw new Error(`${resposta.status} ${url}`);
    if (cache) cache.put(url, resposta.clone()).catch(() => undefined);
  }
  const objeto = URL.createObjectURL(await resposta.blob());
  try {
    const img = new Image();
    img.src = objeto;
    // com prazo: em aba ou painel escondido o decode() só termina quando a página aparece, e os 6 pedidos ficavam
    // presos (a fila parava com os ladrilhos já no disco)
    await Promise.race([img.decode(), new Promise((ok) => setTimeout(ok, 250))]);
  } catch {
    // sem decode() (navegador antigo) ou imagem quebrada: a tela tenta desenhar mesmo assim
  }
  return objeto;
}

let unico: CarregadorDeLadrilhos | null = null;
export function carregador(): CarregadorDeLadrilhos {
  if (!unico) {
    const toque = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
    unico = new CarregadorDeLadrilhos((toque ? ORCAMENTO_MB.toque : ORCAMENTO_MB.mesa) * 1024 * 1024);
  }
  return unico;
}
