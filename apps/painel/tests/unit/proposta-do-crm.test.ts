// C4: área Proposta do negócio. A fase muda com a etapa; os campos de cada fase; as execuções principais gravadas
// sem linhas vazias; e a leitura de volta do que está no banco.
import { describe, expect, it } from 'vitest';
import {
  CAMPOS,
  camposDaFase,
  camposParaGravar,
  execucaoCompleta,
  faseDoNegocio,
  lerExecucoes,
  textosDosCampos,
  emAndamento,
  NOME_DO_ESTADO,
} from '../../features/clientes/proposta/campos';

describe('área Proposta do CRM', () => {
  it('a fase segue a etapa e o resultado do negócio', () => {
    expect(faseDoNegocio('inbound', 'open')).toBe('briefing');
    expect(faseDoNegocio('contacted', 'open')).toBe('briefing');
    expect(faseDoNegocio('follow_up', 'open')).toBe('completa');
    expect(faseDoNegocio('proposal', 'open')).toBe('completa');
    expect(faseDoNegocio('closed', 'won')).toBe('contrato');
    expect(faseDoNegocio('proposal', 'won')).toBe('contrato');
    expect(faseDoNegocio('closed', 'lost')).toBe('encerrada');
  });

  it('cada fase mostra os seus campos; contrato pede sede e representante; encerrada não edita', () => {
    const chaves = (f: Parameters<typeof camposDaFase>[0]) => camposDaFase(f).map((c) => c.chave);
    expect(chaves('briefing')).toEqual(['objetivo', 'prazo_desejado', 'orcamento_indicado', 'observacoes']);
    expect(chaves('completa')).toContain('mensalidade');
    expect(chaves('completa')).toContain('validade');
    expect(chaves('completa')).not.toContain('sede');
    expect(chaves('contrato')).toEqual(expect.arrayContaining(['sede', 'representante', 'reajuste', 'minimo_meses']));
    expect(chaves('contrato')).not.toContain('validade');
    expect(chaves('encerrada')).toEqual([]);
    expect(execucaoCompleta('briefing')).toBe(false);
    expect(execucaoCompleta('contrato')).toBe(true);
    expect(new Set(CAMPOS.map((c) => c.chave)).size).toBe(CAMPOS.length);
  });

  it('grava texto aparado, sem vazios, e as execuções sem linhas em branco', () => {
    const textos = { ...textosDosCampos({}), objetivo: '  Atender todo lead  ', mensalidade: '' };
    const g = camposParaGravar(textos, [
      { nome: ' Agente ', descricao: 'responde 24 h', fase: 'Semana 1', valor: '' },
      { nome: '', descricao: '', fase: 'x', valor: '' },
    ]);
    expect(g).toEqual({ objetivo: 'Atender todo lead', execucoes: [{ nome: 'Agente', descricao: 'responde 24 h', fase: 'Semana 1' }] });
  });

  it('a versão fica em andamento com a frota e na montagem; pronta e erro encerram', () => {
    expect(['generating', 'drafted', 'building'].map((s) => emAndamento(s as never))).toEqual([true, true, true]);
    expect(emAndamento('ready')).toBe(false);
    expect(emAndamento('error')).toBe(false);
    expect(NOME_DO_ESTADO.generating).toBe('na frota');
    expect(NOME_DO_ESTADO.drafted).toBe('montando o documento');
  });

  it('lê de volta o que está no banco, tolerando formato solto', () => {
    expect(lerExecucoes({ execucoes: [{ nome: 'A', valor: 'R$ 600' }, null] })).toEqual([
      { nome: 'A', descricao: '', fase: '', valor: 'R$ 600' },
      { nome: '', descricao: '', fase: '', valor: '' },
    ]);
    expect(lerExecucoes({ execucoes: 'texto' })).toEqual([]);
    expect(textosDosCampos({ objetivo: 'x', titulo: 3 }).titulo).toBe('');
  });
});
