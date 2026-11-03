// Anexos e opções da mensagem ao Vega (pedido do Gabriel, 2026-10-30: "no chat do VEGA não consigo enviar anexos,
// preciso de todas as opções possíveis da API do Claude").
// O arquivo não passa pela Vercel (corpo limitado a ~4,5 MB) nem pela API: a painel-api devolve uma URL assinada do
// Storage (`POST /chat/anexos`) e o navegador sobe direto, com progresso. A mensagem leva só o endereço público; o
// agente transforma cada anexo no bloco que o Claude entende (imagem, PDF, texto ou arquivo no contêiner de código).
import { apiRequest, ApiError } from '@/lib/http';

/** Limite de arquivo do Storage no plano gratuito do Supabase. */
export const MAX_ANEXO_BYTES = 50 * 1024 * 1024;
export const MAX_ANEXOS = 20;

export interface AnexoEnviado {
  url: string;
  nome: string;
  tipo: string;
  tamanho: number;
}

export type Esforco = 'auto' | 'low' | 'medium' | 'high' | 'xhigh' | 'max';

export interface OpcoesDoVega {
  /** pesquisa e leitura na web */
  web: boolean;
  /** execução de código (planilhas, gráficos, conversões) */
  codigo: boolean;
  /** `auto` = o Vega decide (conversa medium, plano high) */
  esforco: Esforco;
  /** Quem responde: o Vega de sempre ou um agente gerenciado da Claude Platform (02/11). */
  agente: AgenteDoChat;
}

export type AgenteDoChat = 'vega' | 'vega-gerenciado' | 'edwin-gerenciado' | 'spider-gerenciado' | 'distilla-gerenciada';

export const NOME_DO_AGENTE: Record<AgenteDoChat, string> = {
  vega: 'Vega',
  'vega-gerenciado': 'VEGA gerenciado',
  'edwin-gerenciado': 'Edwin gerenciado',
  'spider-gerenciado': 'Spider gerenciado',
  'distilla-gerenciada': 'Distilla gerenciada',
};

export const DETALHE_DO_AGENTE: Record<AgenteDoChat, string> = {
  vega: 'o de sempre, com todas as ferramentas',
  'vega-gerenciado': 'Claude Platform, teste barato; executa pelo Atlas',
  'edwin-gerenciado': 'Claude Platform: gravações, CRM e tarefas pelo Atlas',
  'spider-gerenciado': 'Claude Platform: contas, fila, custo e falhas pelo Atlas',
  'distilla-gerenciada': 'Claude Platform: front-end no repositório, publica e confere pela VPS',
};

export const OPCOES_PADRAO: OpcoesDoVega = { web: false, codigo: false, esforco: 'auto', agente: 'vega' };

export interface ExtrasDaMensagem {
  anexos?: AnexoEnviado[];
  opcoes?: OpcoesDoVega;
}

export const NOME_DO_ESFORCO: Record<Esforco, string> = {
  auto: 'Automático',
  low: 'Rápido',
  medium: 'Normal',
  high: 'Profundo',
  xhigh: 'Muito profundo',
  max: 'Máximo',
};

const CHAVE_DAS_OPCOES = 'sintetica:vega:opcoes';

export function lerOpcoes(): OpcoesDoVega {
  try {
    const o = JSON.parse(localStorage.getItem(CHAVE_DAS_OPCOES) ?? 'null') as Partial<OpcoesDoVega> | null;
    if (!o) return OPCOES_PADRAO;
    return {
      web: !!o.web,
      codigo: !!o.codigo,
      esforco: o.esforco && o.esforco in NOME_DO_ESFORCO ? o.esforco : 'auto',
      agente: o.agente && o.agente in NOME_DO_AGENTE ? o.agente : 'vega',
    };
  } catch {
    return OPCOES_PADRAO;
  }
}

export function gravarOpcoes(o: OpcoesDoVega): void {
  try {
    localStorage.setItem(CHAVE_DAS_OPCOES, JSON.stringify(o));
  } catch {
    // sem armazenamento: vale só nesta aba
  }
}

export const opcoesSaoPadrao = (o: OpcoesDoVega) => !o.web && !o.codigo && o.esforco === 'auto' && o.agente === 'vega';

/** O que vai no corpo da mensagem para a painel-api (`options`), ou nada quando é tudo padrão. */
export function opcoesParaAApi(o: OpcoesDoVega | undefined): Record<string, unknown> | undefined {
  if (!o || opcoesSaoPadrao(o)) return undefined;
  return {
    ...(o.web ? { web: true } : {}),
    ...(o.codigo ? { codigo: true } : {}),
    ...(o.esforco !== 'auto' ? { esforco: o.esforco } : {}),
    ...(o.agente !== 'vega' ? { agente: o.agente } : {}),
  };
}

export function tamanhoLegivel(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0)} MB`;
}

export const ehImagem = (tipo: string) => /^image\/(jpeg|png|gif|webp)$/i.test(tipo);

/** Tipo do arquivo pelo navegador, ou pela extensão quando ele não sabe (markdown, código...). */
function tipoDoArquivo(arquivo: File): string {
  if (arquivo.type) return arquivo.type;
  const ext = arquivo.name.toLowerCase().split('.').pop() ?? '';
  if (ext === 'md' || ext === 'markdown') return 'text/markdown';
  if (ext === 'pdf') return 'application/pdf';
  return '';
}

/**
 * Sobe um arquivo: pede a URL assinada à painel-api e envia direto ao Storage. `aoProgresso` recebe 0..1.
 * Erro de tamanho, de rede ou do Storage vira ApiError com a mensagem para a tela.
 */
export async function subirAnexo(arquivo: File, aoProgresso: (p: number) => void, sinal?: AbortSignal): Promise<AnexoEnviado> {
  if (arquivo.size > MAX_ANEXO_BYTES) {
    throw new ApiError(`${arquivo.name} tem ${tamanhoLegivel(arquivo.size)}; cada anexo pode ter até 50 MB.`, { status: 0, code: 'too_large' });
  }
  if (arquivo.size === 0) throw new ApiError(`${arquivo.name} está vazio.`, { status: 0, code: 'empty' });
  const tipo = tipoDoArquivo(arquivo);
  const assinada = await apiRequest<{ upload_url: string; url: string; nome: string }>('chat/anexos', {
    method: 'POST',
    json: { nome: arquivo.name, tipo, tamanho: arquivo.size },
    signal: sinal,
  });
  await new Promise<void>((resolver, rejeitar) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', assinada.upload_url);
    if (tipo) xhr.setRequestHeader('Content-Type', tipo);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) aoProgresso(e.loaded / e.total);
    };
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolver()
        : rejeitar(new ApiError(`O Storage recusou ${arquivo.name} (HTTP ${xhr.status}).`, { status: xhr.status, code: 'upload_failed' }));
    xhr.onerror = () => rejeitar(new ApiError(`Sem conexão para subir ${arquivo.name}.`, { status: 0, code: 'network' }));
    xhr.onabort = () => rejeitar(new DOMException('cancelado', 'AbortError'));
    sinal?.addEventListener('abort', () => xhr.abort(), { once: true });
    xhr.send(arquivo);
  });
  aoProgresso(1);
  return { url: assinada.url, nome: assinada.nome || arquivo.name, tipo, tamanho: arquivo.size };
}

/** Anexos gravados na mensagem (`{type:'attachment'}` no `content` da painel-api). */
export function anexosDoConteudo(conteudo: unknown): AnexoEnviado[] {
  if (!Array.isArray(conteudo)) return [];
  return conteudo.flatMap((b): AnexoEnviado[] => {
    if (typeof b !== 'object' || b === null) return [];
    const o = b as Record<string, unknown>;
    if (o.type !== 'attachment' || typeof o.url !== 'string') return [];
    return [
      {
        url: o.url,
        nome: typeof o.nome === 'string' ? o.nome : 'anexo',
        tipo: typeof o.tipo === 'string' ? o.tipo : '',
        tamanho: typeof o.tamanho === 'number' ? o.tamanho : 0,
      },
    ];
  });
}
