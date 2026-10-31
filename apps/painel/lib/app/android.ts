// O painel dentro do app Android (APK) e o download do APK. Regras puras, testadas em tests/unit/app-android.test.ts.
// O app injeta `window.__SINTETICA_APP__` e acrescenta " SinteticaApp/android/<versão>" ao user agent
// (contrato em docs/integracoes/app-android.md). Nada aqui toca `window` na importação.

export interface InfoDoApp {
  plataforma: string;
  versao: string;
  build: number;
}

/** Versão publicada do APK (public/painel/app/android.json, gerado por scripts/android/build-apk.sh). */
export interface VersaoDoApk {
  versao: string;
  build: number;
  url: string;
  tamanho: number;
  sha256: string;
}

export const ENDERECO_DA_VERSAO = '/painel/app/android.json';

/** Quem está lendo: o app (pela ponte ou pelo user agent) ou o navegador. */
export function infoDoApp(userAgent: string, injetado?: Partial<InfoDoApp> | null): InfoDoApp | null {
  if (injetado && typeof injetado.plataforma === 'string') {
    return { plataforma: injetado.plataforma, versao: String(injetado.versao ?? ''), build: Number(injetado.build ?? 0) };
  }
  const m = /SinteticaApp\/([a-z]+)\/([\d.]+)/i.exec(userAgent);
  return m ? { plataforma: m[1].toLowerCase(), versao: m[2], build: 0 } : null;
}

export function ehAndroid(userAgent: string): boolean {
  return /android/i.test(userAgent);
}

/** "0,3 MB" / "12 MB" (vírgula decimal, pt-BR). */
export function formatarTamanho(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  return `${mb < 10 ? mb.toFixed(1).replace('.', ',') : Math.round(mb)} MB`;
}

export function lerVersaoDoApk(d: unknown): VersaoDoApk | null {
  if (!d || typeof d !== 'object') return null;
  const o = d as Record<string, unknown>;
  if (typeof o.url !== 'string' || typeof o.versao !== 'string' || typeof o.build !== 'number') return null;
  return { versao: o.versao, build: o.build, url: o.url, tamanho: Number(o.tamanho ?? 0), sha256: String(o.sha256 ?? '') };
}

export async function buscarVersaoDoApk(): Promise<VersaoDoApk | null> {
  try {
    const r = await fetch(ENDERECO_DA_VERSAO, { cache: 'no-store' });
    return r.ok ? lerVersaoDoApk(await r.json()) : null;
  } catch {
    return null;
  }
}

export function dentroDoApp(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as Window & { __SINTETICA_APP__?: Partial<InfoDoApp> };
  return infoDoApp(navigator.userAgent, w.__SINTETICA_APP__) !== null;
}
