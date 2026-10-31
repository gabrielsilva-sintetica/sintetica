// Onde estão os programas do painel (Windows hoje; o APK do Android entra aqui). Fonte única: o botão de instalar e o
// /app-config.json (que os apps nativos leem) usam estas constantes. Contrato em docs/integracoes/app-desktop-e-mobile.md.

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
    /** APK publicado pela VPS na própria Vercel; versão, build e sha256 em /painel/app/android.json (lib/app/android.ts). */
    instalador: 'https://sintetica-painel-olive.vercel.app/painel/app/sintetica-painel.apk' as string | null,
    notas: 'https://sintetica-painel-olive.vercel.app/painel/app/android.json' as string | null,
    versaoMinima: null as string | null,
  },
} as const;
