import { DISTRIBUICAO, buscarVersaoDoWindows } from '../../lib/app/distribuicao';

// Configuração pública para os apps nativos (Windows, Android): onde o painel está, versão mínima de cada app e onde baixar.
// Sem sessão (liberado no middleware): o app lê antes do login. Contrato: docs/integracoes/app-desktop-e-mobile.md.
export async function GET(request: Request) {
  const origem = new URL(request.url).origin;
  const versaoWindows = await buscarVersaoDoWindows();
  return Response.json(
    {
      contrato: 1,
      painel: { url: origem, entrada: '/' },
      apps: {
        windows: { versaoMinima: DISTRIBUICAO.windows.versaoMinima, instalador: DISTRIBUICAO.windows.instalador, notas: DISTRIBUICAO.windows.notas, versao: versaoWindows?.versao ?? null, tamanho: versaoWindows?.tamanho ?? null },
        android: { versaoMinima: DISTRIBUICAO.android.versaoMinima, instalador: DISTRIBUICAO.android.instalador, notas: DISTRIBUICAO.android.notas },
      },
      cabecalhos: { app: 'X-Sintetica-App', formato: '<plataforma>/<versao>' },
    },
    { headers: { 'Cache-Control': 'public, max-age=300' } },
  );
}
