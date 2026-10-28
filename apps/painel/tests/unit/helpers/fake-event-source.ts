// EventSource falso: o teste decide quando abrir, emitir eventos e cair.
import { vi } from 'vitest';

type Ouvinte = (ev: { data: string; lastEventId?: string }) => void;

export class FakeEventSource {
  static instancias: FakeEventSource[] = [];

  url: string;
  onopen: ((ev: unknown) => void) | null = null;
  onerror: ((ev: unknown) => void) | null = null;
  onmessage: Ouvinte | null = null;
  fechado = false;
  private ouvintes = new Map<string, Ouvinte[]>();

  constructor(url: string) {
    this.url = url;
    FakeEventSource.instancias.push(this);
  }

  addEventListener(tipo: string, ouvinte: Ouvinte): void {
    const l = this.ouvintes.get(tipo) ?? [];
    l.push(ouvinte);
    this.ouvintes.set(tipo, l);
  }

  close(): void {
    this.fechado = true;
  }

  // ---- controle do teste
  abrir(): void {
    this.onopen?.({});
  }

  emitir(tipo: string, dados: unknown, id?: number | string): void {
    const ev = { data: JSON.stringify(dados), lastEventId: id === undefined ? '' : String(id) };
    (this.ouvintes.get(tipo) ?? []).forEach((l) => l(ev));
  }

  falhar(): void {
    this.onerror?.({});
  }

  static ultima(): FakeEventSource {
    const u = FakeEventSource.instancias[FakeEventSource.instancias.length - 1];
    if (!u) throw new Error('Nenhum EventSource foi aberto.');
    return u;
  }

  static ativas(): FakeEventSource[] {
    return FakeEventSource.instancias.filter((i) => !i.fechado);
  }

  static instalar(): void {
    FakeEventSource.instancias = [];
    vi.stubGlobal('EventSource', FakeEventSource);
  }
}
