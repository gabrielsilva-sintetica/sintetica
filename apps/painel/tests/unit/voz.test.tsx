// Voz do Vega: o markdown vira fala limpa em trechos curtos, a melhor voz pt-BR vem primeiro, o ditado do microfone
// preenche e envia pelo compositor do Chat, e a transcrição pelo Gemini cai no segundo modelo quando o primeiro falha.
import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { ordenarVozes, textoParaFala, trechosDaFala } from '../../lib/voz';
import { juntarTexto, mensagemDoErroDoMicrofone } from '../../lib/use-ditado';
import { MODELOS_DE_TRANSCRICAO, textoDaResposta, tipoDoAudio, transcreverAudio } from '../../lib/bff/transcrever';
import { ChatComposer } from '../../features/chat/components/ChatComposer';

describe('voz: o que o Vega lê em voz alta', () => {
  it('tira a marcação do markdown e troca código e link pelo aviso', () => {
    const md = '## Estado\n\n**Duas** execuções rodaram; uma falhou no `Colab`.\n\n- [Packet B7](https://x.y/z)\n\n```ts\nconst a = 1;\n```';
    expect(textoParaFala(md)).toBe('Estado. Duas execuções rodaram; uma falhou no Colab. Packet B7. Trecho de código na tela.');
  });

  it('corta falas longas em trechos de frase, sem perder texto', () => {
    const frase = 'Esta é uma frase de teste do Vega. ';
    const texto = frase.repeat(20).trim();
    const trechos = trechosDaFala(texto, 120);
    expect(trechos.length).toBeGreaterThan(1);
    expect(trechos.every((t) => t.length <= 120)).toBe(true);
    expect(trechos.join(' ')).toBe(texto);
  });

  it('pt-BR natural masculina primeiro; voz em inglês fica de fora', () => {
    const v = (name: string, lang: string) => ({ name, lang, voiceURI: name });
    const ordem = ordenarVozes([
      v('Microsoft Zira', 'en-US'),
      v('Microsoft Duarte Online (Natural) - Portuguese (Portugal)', 'pt-PT'),
      v('Google português do Brasil', 'pt-BR'),
      v('Microsoft Francisca Online (Natural) - Portuguese (Brazil)', 'pt-BR'),
      v('Microsoft Antonio Online (Natural) - Portuguese (Brazil)', 'pt-BR'),
    ]).map((x) => x.name);
    expect(ordem[0]).toMatch(/Antonio/);
    expect(ordem[1]).toMatch(/Francisca/);
    expect(ordem[2]).toMatch(/Google/);
    expect(ordem.at(-1)).toMatch(/Duarte/);
    expect(ordem.some((n) => /Zira/.test(n))).toBe(false);
  });
});

describe('voz: ditado', () => {
  it('junta o que estava escrito com o que foi dito', () => {
    expect(juntarTexto('Resuma ', ' as tarefas  de hoje ')).toBe('Resuma as tarefas de hoje');
    expect(juntarTexto('', 'oi')).toBe('oi');
  });

  it('erro de permissão explica onde liberar; abortar não mostra nada', () => {
    expect(mensagemDoErroDoMicrofone('not-allowed')).toMatch(/cadeado/);
    expect(mensagemDoErroDoMicrofone('NotAllowedError')).toMatch(/cadeado/);
    expect(mensagemDoErroDoMicrofone('aborted')).toBeNull();
  });
});

// Reconhecimento de fala falso, no formato do Chrome.
class ReconhecimentoFalso {
  static ultimo: ReconhecimentoFalso | null = null;
  lang = '';
  continuous = false;
  interimResults = false;
  maxAlternatives = 1;
  onresult: ((e: unknown) => void) | null = null;
  onerror: ((e: { error: string }) => void) | null = null;
  onend: (() => void) | null = null;
  onspeechstart: (() => void) | null = null;
  constructor() {
    ReconhecimentoFalso.ultimo = this;
  }
  start() {}
  stop() {
    this.onend?.();
  }
  abort() {}
  falar(texto: string, final: boolean) {
    this.onresult?.({ results: [{ isFinal: final, 0: { transcript: texto } }] });
  }
}

describe('voz: microfone no compositor do Chat', () => {
  it('ouve em pt-BR, mostra o texto enquanto fala e envia ao parar', async () => {
    vi.stubGlobal('webkitSpeechRecognition', ReconhecimentoFalso);
    const enviar = vi.fn();
    render(<ChatComposer onSendMessage={enviar} isStreaming={false} />);
    const microfone = await screen.findByTestId('botao-microfone');

    await act(async () => {
      fireEvent.pointerDown(microfone, { button: 0 });
      fireEvent.pointerUp(microfone, { button: 0 });
    });
    const rec = ReconhecimentoFalso.ultimo!;
    expect(rec.lang).toBe('pt-BR');
    expect(microfone.getAttribute('data-estado')).toBe('ouvindo');

    act(() => rec.falar('quais tarefas estão abertas', false));
    expect((screen.getByTestId('chat-composer-textarea') as HTMLTextAreaElement).value).toBe('quais tarefas estão abertas');

    act(() => rec.falar('quais tarefas estão abertas hoje', true));
    await act(async () => {
      fireEvent.pointerDown(microfone, { button: 0 });
      fireEvent.pointerUp(microfone, { button: 0 });
    });
    expect(enviar).toHaveBeenCalledWith('quais tarefas estão abertas hoje');
    expect(microfone.getAttribute('data-estado')).toBe('parado');
    expect((screen.getByTestId('chat-composer-textarea') as HTMLTextAreaElement).value).toBe('');
  });

  it('com "fica no campo", o ditado espera a revisão', async () => {
    vi.stubGlobal('webkitSpeechRecognition', ReconhecimentoFalso);
    localStorage.setItem('sintetica:voz:enviar-ao-parar', 'off');
    const enviar = vi.fn();
    render(<ChatComposer onSendMessage={enviar} isStreaming={false} />);
    const microfone = await screen.findByTestId('botao-microfone');
    await act(async () => {
      fireEvent.pointerDown(microfone, { button: 0 });
      fireEvent.pointerUp(microfone, { button: 0 });
    });
    act(() => ReconhecimentoFalso.ultimo!.falar('crie uma tarefa', true));
    await act(async () => {
      fireEvent.pointerDown(microfone, { button: 0 });
      fireEvent.pointerUp(microfone, { button: 0 });
    });
    expect(enviar).not.toHaveBeenCalled();
    expect((screen.getByTestId('chat-composer-textarea') as HTMLTextAreaElement).value).toBe('crie uma tarefa');
    localStorage.removeItem('sintetica:voz:enviar-ao-parar');
  });

  it('sem reconhecimento nem gravação, o microfone não aparece', () => {
    render(<ChatComposer onSendMessage={() => undefined} isStreaming={false} />);
    expect(screen.queryByTestId('botao-microfone')).toBeNull();
  });
});

describe('voz: transcrição pelo Gemini (fallback do ditado)', () => {
  const audio = new Uint8Array([1, 2, 3, 4]).buffer;
  const ok = (texto: string) => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: texto }] } }] }), { status: 200 });

  it('aceita os tipos de áudio dos navegadores', () => {
    expect(tipoDoAudio('audio/webm;codecs=opus')).toBe('audio/webm');
    expect(tipoDoAudio('audio/mp4')).toBe('audio/mp4');
    expect(tipoDoAudio('video/webm')).toBe('audio/webm');
    expect(tipoDoAudio('application/json')).toBeNull();
  });

  it('ignora o pensamento e junta o texto', () => {
    expect(textoDaResposta({ candidates: [{ content: { parts: [{ text: 'x', thought: true }, { text: ' Bom dia ' }] } }] })).toBe('Bom dia');
    expect(textoDaResposta(null)).toBe('');
  });

  it('áudio sem fala volta vazio, nunca uma frase inventada', () => {
    const resposta = (text: string) => ({ candidates: [{ content: { parts: [{ text }] } }] });
    expect(textoDaResposta(resposta('[sem fala]'))).toBe('');
    expect(textoDaResposta(resposta(' [Sem fala]. '))).toBe('');
    expect(textoDaResposta(resposta('Sem falar nada, abra o painel.'))).toBe('Sem falar nada, abra o painel.');
  });

  it('modelo leve cheio: cai no segundo modelo, manda a chave só no cabeçalho', async () => {
    const buscar = vi.fn(async (url: string, init?: RequestInit) => {
      void init;
      return url.includes(MODELOS_DE_TRANSCRICAO[0])
        ? new Response(JSON.stringify({ error: { message: 'high demand' } }), { status: 503 })
        : ok('Quais tarefas estão abertas hoje?');
    });
    const r = await transcreverAudio(audio, 'audio/webm', { chave: 'k', fetch: buscar as unknown as typeof fetch });
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ texto: 'Quais tarefas estão abertas hoje?', modelo: MODELOS_DE_TRANSCRICAO[1] });
    expect(buscar).toHaveBeenCalledTimes(2);
    const [url, init] = buscar.mock.calls[0]!;
    expect(url).not.toContain('k');
    expect((init!.headers as Record<string, string>)['x-goog-api-key']).toBe('k');
    expect(JSON.parse(init!.body as string).contents[0].parts[1].inline_data.mime_type).toBe('audio/webm');
  });

  it('sem chave: 503 no envelope do contrato 06; sem áudio: 400', async () => {
    const semChave = await transcreverAudio(audio, 'audio/webm', { chave: undefined });
    expect(semChave.status).toBe(503);
    expect((await semChave.json()).error.message).toMatch(/GEMINI_API_KEY/);
    const naoAudio = await transcreverAudio(audio, 'text/plain', { chave: 'k' });
    expect(naoAudio.status).toBe(400);
  });

  it('os dois modelos falham: 502 com o motivo', async () => {
    const buscar = vi.fn(async () => new Response(JSON.stringify({ error: { message: 'quota' } }), { status: 429 }));
    const r = await transcreverAudio(audio, 'audio/mp4', { chave: 'k', fetch: buscar as unknown as typeof fetch });
    expect(r.status).toBe(502);
    expect((await r.json()).error.message).toMatch(/quota/);
  });
});
