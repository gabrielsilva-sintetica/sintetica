// Vega flutuante e sons da plataforma: a mensagem leva a tela e o card aberto; o Chat mostra só o pedido;
// cada elemento novo pede o som certo.
import { describe, expect, it } from 'vitest';
import { montarMensagemComContexto, textoVisivel } from '../../lib/foco-do-vega';
import { somDoElementoNovo } from '../../components/sons/SonsDaPlataforma';

describe('Vega flutuante: contexto da tela', () => {
  const tela = { rota: '/clientes/crm', tela: 'CRM', secao: 'Clientes' };

  it('sem card aberto: tela, seção, rota e o pedido', () => {
    const m = montarMensagemComContexto('  Resuma esta tela  ', tela, null);
    expect(m).toBe('[Contexto do painel] Tela: CRM (seção Clientes), rota /clientes/crm.\n\nResuma esta tela');
  });

  it('com card aberto: leva o tipo, o título e os ids para o Vega agir direto, sem campos vazios', () => {
    const m = montarMensagemComContexto('Atualize este card', tela, {
      tipo: 'Negócio',
      titulo: 'FAENOL: Gestão financeira',
      dados: { negocio_id: 'd-1', cliente: 'faenol', proximo_passo: null, etapa: 'proposal' },
    });
    expect(m).toContain('Aberto na tela: Negócio "FAENOL: Gestão financeira" (negocio_id=d-1, cliente=faenol, etapa=proposal).');
    expect(m).toContain('aja direto nele');
    expect(m.endsWith('\n\nAtualize este card')).toBe(true);
  });

  it('o Chat mostra só o pedido do Gabriel, sem o bloco de contexto', () => {
    const m = montarMensagemComContexto('Crie uma tarefa', tela, { tipo: 'Cliente', titulo: 'IOCUS', dados: { cliente: 'iocus' } });
    expect(textoVisivel(m)).toBe('Crie uma tarefa');
    expect(textoVisivel('mensagem normal')).toBe('mensagem normal');
  });
});

describe('sons da plataforma: o que entrou na página', () => {
  function el(html: string): Element {
    const d = document.createElement('div');
    d.innerHTML = html;
    return d.firstElementChild!;
  }
  it('aviso verde soa sucesso, vermelho soa erro, diálogo soa abrir, o resto não soa', () => {
    expect(somDoElementoNovo(el('<div class="s-toasts"><div class="s-toast" data-tom="ok"></div></div>'))).toBe('sucesso');
    expect(somDoElementoNovo(el('<div class="s-toast" data-tom="danger"></div>'))).toBe('erro');
    expect(somDoElementoNovo(el('<div class="s-toast" data-tom="accent"></div>'))).toBeNull();
    expect(somDoElementoNovo(el('<div><div role="dialog"></div></div>'))).toBe('abrir');
    expect(somDoElementoNovo(el('<p>texto</p>'))).toBeNull();
  });
});

describe('sons da plataforma: composição', () => {
  it('cada um dos 16 sons agenda notas sem erro (fliperama + espaço)', async () => {
    const { compor } = await import('../../lib/sons');
    let iniciados = 0;
    const param = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} });
    const no = (): Record<string, unknown> => ({ connect: (d: unknown) => d ?? no(), gain: param(), frequency: param(), Q: param(), delayTime: param(), type: '' });
    const ctx = {
      currentTime: 0,
      sampleRate: 8000,
      destination: no(),
      createOscillator: () => ({ ...no(), start: () => void iniciados++, stop() {} }),
      createBufferSource: () => ({ ...no(), buffer: null, start: () => void iniciados++ }),
      createBuffer: (_c: number, n: number) => ({ getChannelData: () => new Float32Array(n) }),
      createBiquadFilter: no,
      createGain: no,
      createDelay: no,
    } as unknown as AudioContext;
    for (const som of ['clique', 'dobra', 'abrir', 'fechar', 'enviar', 'resposta', 'sucesso', 'erro', 'encaixe', 'moeda', 'selecao', 'powerup', 'laser', 'agarrar', 'hiperespaco', 'sonar', 'acaoVega', 'radar', 'carimbo', 'edwinRec', 'edwinParar', 'edwinFita', 'edwinSelo', 'spiderTece', 'spiderConserta', 'spiderAlerta', 'spiderPairar', 'spiderZoomEntra', 'spiderZoomSai', 'spiderRadio', 'spiderRadioFim', 'spiderEscolher'] as const) {
      const antes = iniciados;
      compor(ctx, som);
      expect(iniciados).toBeGreaterThan(antes);
    }
  });
});

describe('esteira: anúncio de cada lance', () => {
  it('avançar é "You win!", voltar é "Round two", fechar ganho é "Perfect!", perdido é "K.O.", parado não anuncia', async () => {
    const { anuncioDoMovimento, ANUNCIOS } = await import('../../lib/sons');
    const etapas = ['inbound', 'contacted', 'follow_up', 'proposal', 'closed'];
    expect(anuncioDoMovimento(etapas, 'inbound', 'contacted', 'open')).toBe('avancou');
    expect(anuncioDoMovimento(etapas, 'proposal', 'contacted', 'open')).toBe('recuou');
    expect(anuncioDoMovimento(etapas, 'proposal', 'closed', 'won')).toBe('ganhou');
    expect(anuncioDoMovimento(etapas, 'follow_up', 'closed', 'lost')).toBe('perdeu');
    expect(anuncioDoMovimento(etapas, 'contacted', 'contacted', 'open')).toBeNull();
    expect(ANUNCIOS.avancou.fala).toBe('You win!');
    expect(ANUNCIOS.novo.fala).toBe('Here comes a new challenger!');
  });
});
