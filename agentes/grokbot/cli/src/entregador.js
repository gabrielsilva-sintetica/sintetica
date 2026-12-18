// Entregador do ouvinte (pedido do Gabriel, 03/11/2026: "se o programa ouvinte escuta, ele também pode enviar").
// O bot só solta o dado na pasta de saída (~/.a2a/outbox, `a2a ... --so-local` ou um arquivo no formato do envelope) e o
// programa leva ao Supabase, sem o modelo gastar passo com a rede. Sem relógio nem rede próprios (testável):
// `varrer()` faz uma passada; rede fora do ar espaça as tentativas (5 s, 10 s, 20 s... até 2 min) e nada se perde, porque
// o arquivo só some depois que o banco aceitou. Reenvio idempotente (ver outbox.js).
export const PADRAO_ENTREGA = { envio_s: 5, espera_max_s: 120 };

export class Entregador {
  constructor({ outbox, client, cfg = {}, agora = () => Date.now(), log = () => {} }) {
    this.outbox = outbox;
    this.client = client;
    this.cfg = { ...PADRAO_ENTREGA, ...cfg };
    this.agora = agora;
    this.log = log;
    this.falhas = 0; // passadas seguidas com a rede fora do ar
    this.proxima = 0;
    this.avisados = new Set(); // arquivo+erro já logado: o log não repete a mesma recusa a cada 5 s
    this.totais = { entregues: 0, passadas_com_erro: 0, ultima_entrega: null, ultimo_erro: null };
  }

  /** Uma passada: devolve {estado: 'vazia'|'adiada'|'ok'|'erros'|'offline', ...}. */
  async varrer() {
    const t = this.agora();
    if (t < this.proxima) return { estado: 'adiada' };
    this.proxima = t + this.cfg.envio_s * 1000;
    let pendentes;
    try {
      pendentes = this.outbox.list().filter((i) => i.type !== 'corrupted').length;
    } catch (e) {
      this.log(`pasta de saída ilegível: ${e.message}`);
      return { estado: 'erros' };
    }
    if (pendentes === 0) {
      this.falhas = 0;
      return { estado: 'vazia' };
    }
    const r = await this.outbox.flush(this.client);
    if (r.flushed > 0) {
      this.totais.entregues += r.flushed;
      this.totais.ultima_entrega = new Date(t).toISOString();
      this.log(`entregou ${r.flushed} envelope(s) ao Supabase; restam ${r.remaining}`);
    }
    if (r.offline) {
      this.falhas++;
      const espera = Math.min(this.cfg.envio_s * 2 ** this.falhas, this.cfg.espera_max_s);
      this.proxima = t + espera * 1000;
      this.totais.passadas_com_erro++;
      this.totais.ultimo_erro = r.errors[0]?.error ?? 'rede fora do ar';
      this.log(`Supabase fora do ar (${r.remaining} envelope(s) guardados); nova tentativa em ${espera}s`);
      return { estado: 'offline', ...r, espera_s: espera };
    }
    this.falhas = 0;
    for (const e of r.errors) {
      const chave = `${e.file}|${e.error}`;
      if (this.avisados.has(chave)) continue;
      this.avisados.add(chave);
      this.totais.passadas_com_erro++;
      this.totais.ultimo_erro = e.error;
      this.log(`recusado ${e.file}: ${e.error}`);
    }
    return { estado: r.errors.length ? 'erros' : 'ok', ...r };
  }

  resumo() {
    let itens = [];
    try {
      itens = this.outbox.list();
    } catch {
      // pasta sumiu: nada guardado
    }
    return {
      guardados: itens.length,
      corrompidos: itens.filter((i) => i.type === 'corrupted').length,
      mais_antigo: itens.map((i) => i.saved_at).filter(Boolean).sort()[0] ?? null,
      ...this.totais,
    };
  }
}
