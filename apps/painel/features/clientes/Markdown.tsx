// Markdown do contexto, escopo e pesquisa que o Vega escreve: títulos (##, ###, ####), listas, parágrafos, **negrito**,
// *itálico*, `código` e [links](https://...). Gera elementos React (sem HTML cru), então nada do texto vira código.
import React from 'react';
import styles from './clientes.module.css';

function linkSeguro(url: string): boolean {
  return /^(https?:\/\/|\/)/i.test(url.trim());
}

function emLinha(texto: string, chave: string): React.ReactNode[] {
  const partes: React.ReactNode[] = [];
  const re = /(\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\))/g;
  let ultimo = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(texto)) !== null) {
    if (m.index > ultimo) partes.push(texto.slice(ultimo, m.index));
    const k = `${chave}-${i++}`;
    if (m[2]) partes.push(<strong key={k}>{m[2]}</strong>);
    else if (m[3]) partes.push(<em key={k}>{m[3]}</em>);
    else if (m[4]) partes.push(<code key={k}>{m[4]}</code>);
    else if (m[5] && m[6] && linkSeguro(m[6])) {
      partes.push(
        <a key={k} href={m[6]} target="_blank" rel="noreferrer noopener">
          {m[5]}
        </a>,
      );
    } else partes.push(m[0]);
    ultimo = m.index + m[0].length;
  }
  if (ultimo < texto.length) partes.push(texto.slice(ultimo));
  return partes;
}

export function Markdown({ texto }: { texto: string }) {
  const linhas = texto.replace(/\r\n/g, '\n').split('\n');
  const blocos: React.ReactNode[] = [];
  let lista: { ordenada: boolean; itens: string[] } | null = null;
  let paragrafo: string[] = [];

  const fecharParagrafo = () => {
    if (paragrafo.length) {
      blocos.push(<p key={`p-${blocos.length}`}>{emLinha(paragrafo.join(' '), `p${blocos.length}`)}</p>);
      paragrafo = [];
    }
  };
  const fecharLista = () => {
    if (lista) {
      const Tag = lista.ordenada ? 'ol' : 'ul';
      const n = blocos.length;
      blocos.push(
        <Tag key={`l-${n}`}>
          {lista.itens.map((item, i) => (
            <li key={i}>{emLinha(item, `l${n}-${i}`)}</li>
          ))}
        </Tag>,
      );
      lista = null;
    }
  };

  for (const bruta of linhas) {
    const linha = bruta.trimEnd();
    const titulo = /^(#{1,4})\s+(.*)$/.exec(linha.trim());
    const item = /^\s*[-*]\s+(.*)$/.exec(linha);
    const numerado = /^\s*\d+[.)]\s+(.*)$/.exec(linha);
    if (titulo) {
      fecharParagrafo();
      fecharLista();
      const nivel = Math.min(4, Math.max(2, titulo[1].length + 1));
      const Tag = `h${nivel}` as 'h2' | 'h3' | 'h4';
      blocos.push(<Tag key={`h-${blocos.length}`}>{emLinha(titulo[2], `h${blocos.length}`)}</Tag>);
    } else if (item || numerado) {
      fecharParagrafo();
      const ordenada = !!numerado;
      if (lista && lista.ordenada !== ordenada) fecharLista();
      if (!lista) lista = { ordenada, itens: [] };
      lista.itens.push((item ?? numerado)![1]);
    } else if (linha.trim() === '') {
      fecharParagrafo();
      fecharLista();
    } else {
      fecharLista();
      paragrafo.push(linha.trim());
    }
  }
  fecharParagrafo();
  fecharLista();
  return <div className={styles.markdown}>{blocos}</div>;
}
