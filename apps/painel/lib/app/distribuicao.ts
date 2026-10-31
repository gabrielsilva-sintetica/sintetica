// Onde estão os programas do painel (Windows e o APK do Android). Fonte única: o botão de instalar e o
// /app-config.json (que os apps nativos leem) usam estas constantes. Contrato em docs/integracoes/app-desktop-e-mobile.md.

const PAINEL = 'https://sintetica-painel-olive.vercel.app';
const RELEASES_WINDOWS = 'https://github.com/gabrielsilva-sintetica/painel-a2a-desktop/releases';

export const DISTRIBUICAO = {
  windows: {
    /** Sempre o instalador mais novo: o nome do arquivo não leva versão. */
    instalador: `${RELEASES_WINDOWS}/latest/download/Painel-A2A-Setup.exe`,
    notas: `${RELEASES_WINDOWS}/latest`,
    /** O programa instalado abaixo desta versão se atualiza e mostra a tela de atualização. */
    versaoMinima: '0.1.0',
  },
  android: {
    /** APK que a VPS publica a cada mudança do casco (versão, build e sha256 em /painel/app/android.json). */
    instalador: `${PAINEL}/painel/app/sintetica-painel.apk` as string | null,
    notas: `${PAINEL}/painel/app/android.json` as string | null,
    /** O app instalado abaixo desta versão procura o APK novo na hora, sem esperar o intervalo. */
    versaoMinima: '1.0.0' as string | null,
  },
} as const;

export interface VersaoDoWindows {
  versao: string;
  /** Bytes do instalador (campo `size` do arquivo listado em `files`); 0 se o feed não trouxer. */
  tamanho: number;
}

export const FEED_WINDOWS = `${RELEASES_WINDOWS}/latest/download/latest.yml`;

/** Lê o `latest.yml` do electron-builder (versão e tamanho do .exe). Sem versão, devolve null. */
export function lerLatestYml(texto: string): VersaoDoWindows | null {
  const versao = /^version:\s*['"]?([\w.+-]+)['"]?\s*$/m.exec(texto)?.[1];
  if (!versao) return null;
  const alvo = /^path:\s*['"]?(.+?)['"]?\s*$/m.exec(texto)?.[1];
  const itens = texto.split(/^\s*-\s+url:/m).slice(1);
  const item = itens.find((i) => alvo && i.trim().startsWith(alvo)) ?? itens.find((i) => /\.exe/i.test(i.split('\n')[0])) ?? itens[0];
  const tamanho = Number(/^\s*size:\s*(\d+)/m.exec(item ?? '')?.[1] ?? 0);
  return { versao, tamanho };
}

/** Busca o feed no servidor, com cache de 5 min (o navegador nunca fala com o GitHub). */
export async function buscarVersaoDoWindows(buscar: typeof fetch = fetch): Promise<VersaoDoWindows | null> {
  try {
    const r = await buscar(FEED_WINDOWS, { next: { revalidate: 300 } } as RequestInit);
    return r.ok ? lerLatestYml(await r.text()) : null;
  } catch {
    return null;
  }
}
