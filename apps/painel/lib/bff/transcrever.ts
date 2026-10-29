// Transcrição da voz do Gabriel (fallback do ditado do Vega, ver lib/voz.ts): o áudio gravado no navegador vai ao
// Gemini (camada gratuita, GEMINI_API_KEY só no ambiente) e volta como texto em pt-BR. A API do Claude não recebe
// áudio. Primeiro o modelo leve (responde em ~2 s); se ele estiver cheio ou fora, o flash, mais lento.
// Sem dependência do Next (testável com fetch falso). Usado por app/api/voz/transcrever/route.ts.

import { envelopeDeErro } from './proxy';

export const MODELOS_DE_TRANSCRICAO = ['gemini-flash-lite-latest', 'gemini-flash-latest'] as const;
export const LIMITE_DO_AUDIO_BYTES = 4 * 1024 * 1024; // a Vercel aceita até 4,5 MB no corpo
const PRAZO_POR_MODELO_MS = 25_000;
const URL_DO_GEMINI = 'https://generativelanguage.googleapis.com/v1beta/models';

// Sem lista de palavras nem contexto de quem fala: com elas, o modelo leve inventava uma frase inteira num áudio
// sem voz (visto no ar em 2026-10-29 com um tom puro). Sem fala, ele responde a marca e a rota devolve vazio.
export const MARCA_SEM_FALA = '[sem fala]';
export const PEDIDO_DE_TRANSCRICAO =
  'Transcreva fielmente, em português do Brasil, a fala humana deste áudio. Responda só com as palavras ditas, com ' +
  'pontuação, sem comentários nem aspas. Não invente nem complete nada: se não houver fala humana clara (silêncio, ' +
  `ruído, tom, música), responda exatamente ${MARCA_SEM_FALA}.`;

/** Tipo do áudio que o Gemini entende, a partir do Content-Type do navegador (exportado para teste). */
export function tipoDoAudio(contentType: string | null): string | null {
  const t = (contentType ?? '').split(';')[0]!.trim().toLowerCase();
  if (!t.startsWith('audio/') && t !== 'video/webm' && t !== 'video/mp4') return null;
  if (t === 'video/webm') return 'audio/webm';
  if (t === 'video/mp4' || t === 'audio/x-m4a' || t === 'audio/m4a') return 'audio/mp4';
  return t;
}

/** Texto da resposta do generateContent (exportado para teste). */
export function textoDaResposta(corpo: unknown): string {
  const partes = (corpo as { candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[] })?.candidates?.[0]?.content?.parts ?? [];
  const texto = partes
    .filter((p) => !p.thought && typeof p.text === 'string')
    .map((p) => p.text)
    .join('')
    .trim();
  const so = (t: string) => t.replace(/[.\s]/g, '').toLowerCase();
  return so(texto) === so(MARCA_SEM_FALA) ? '' : texto;
}

interface Opcoes {
  chave: string | undefined;
  fetch?: typeof fetch;
}

export async function transcreverAudio(audio: ArrayBuffer, contentType: string | null, { chave, fetch: buscar = fetch }: Opcoes): Promise<Response> {
  if (!chave) return envelopeDeErro('upstream_failed', 'A transcrição não está configurada neste servidor (GEMINI_API_KEY).', 503);
  const tipo = tipoDoAudio(contentType);
  if (!tipo) return envelopeDeErro('validation_failed', 'Mande o áudio com um Content-Type de áudio (audio/webm, audio/mp4…).', 400);
  if (audio.byteLength === 0) return envelopeDeErro('validation_failed', 'O áudio chegou vazio.', 400);
  if (audio.byteLength > LIMITE_DO_AUDIO_BYTES) return envelopeDeErro('validation_failed', 'O áudio passou de 4 MB. Fale em trechos menores.', 413);

  const corpo = JSON.stringify({
    contents: [{ role: 'user', parts: [{ text: PEDIDO_DE_TRANSCRICAO }, { inline_data: { mime_type: tipo, data: Buffer.from(audio).toString('base64') } }] }],
    generationConfig: { temperature: 0 },
  });

  let ultimoErro = 'O Gemini não respondeu.';
  for (const modelo of MODELOS_DE_TRANSCRICAO) {
    try {
      const r = await buscar(`${URL_DO_GEMINI}/${modelo}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave },
        body: corpo,
        signal: AbortSignal.timeout(PRAZO_POR_MODELO_MS),
      });
      const json = (await r.json().catch(() => null)) as { error?: { message?: string } } | null;
      if (r.ok) return Response.json({ texto: textoDaResposta(json), modelo });
      ultimoErro = json?.error?.message ?? `HTTP ${r.status}`;
      // pedido ruim (áudio que o Gemini não aceita) não melhora em outro modelo
      if (r.status === 400) break;
    } catch (e) {
      ultimoErro = e instanceof Error && e.name === 'TimeoutError' ? 'O Gemini demorou demais.' : 'Não consegui falar com o Gemini.';
    }
  }
  return envelopeDeErro('upstream_failed', `A transcrição falhou: ${ultimoErro}`, 502);
}
